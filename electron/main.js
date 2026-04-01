const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const { google } = require('googleapis');
const { OAuth2Client } = require('google-auth-library');

// Google API credentials (bundled with the app)
let oauth2Client = null;
let drive = null;

// Handle both development and packaged app paths
const isDev = process.env.VITE_DEV_SERVER_URL;
const RESOURCES_PATH = isDev 
  ? path.join(__dirname, '..') 
  : process.resourcesPath;
const CREDENTIALS_PATH = path.join(RESOURCES_PATH, 'credentials.json');
const TOKEN_PATH = path.join(app.getPath('userData'), 'token.json');
const UPLOADED_FILES_PATH = path.join(app.getPath('userData'), 'uploaded-files.json');

let mainWindow = null;
let isAppReady = false;
let pendingFile = null;
let isHandlingFile = false;
let lastFileOpenRequestAt = 0;
let suppressInitialWindowUntil = Date.now() + 10000;

// Track uploaded files to prevent duplicates
let uploadedFiles = new Map(); // filePath -> { id, webViewLink, uploadedAt }

function loadUploadedFiles() {
  try {
    if (fs.existsSync(UPLOADED_FILES_PATH)) {
      const data = JSON.parse(fs.readFileSync(UPLOADED_FILES_PATH, 'utf8'));
      uploadedFiles = new Map(Object.entries(data));
      return true;
    }
  } catch (err) {
    console.error('Error loading uploaded files:', err);
  }
  return false;
}

function saveUploadedFiles() {
  try {
    const data = Object.fromEntries(uploadedFiles);
    fs.writeFileSync(UPLOADED_FILES_PATH, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error('Error saving uploaded files:', err);
    return false;
  }
}

// Generate a unique hash for a file based on path + modified date
function getFileHash(filePath) {
  try {
    const stats = fs.statSync(filePath);
    const hashInput = `${filePath}:${stats.mtimeMs}`;
    return crypto.createHash('md5').update(hashInput).digest('hex');
  } catch (err) {
    return null;
  }
}

function extractCSVFileFromArgs(argv = []) {
  for (const arg of argv) {
    if (!arg || arg.startsWith('-')) continue;
    if (path.extname(arg).toLowerCase() !== '.csv') continue;
    if (fs.existsSync(arg)) {
      return arg;
    }
  }

  return null;
}

function createWindow(showWindow = true) {
  mainWindow = new BrowserWindow({
    width: 500,
    height: 550,
    resizable: false,
    show: showWindow, // Only show if needed
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../public/icon.png'),
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Only show window if explicitly requested
  if (showWindow) {
    mainWindow.show();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function loadCredentials() {
  try {
    if (fs.existsSync(CREDENTIALS_PATH)) {
      const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf8'));
      oauth2Client = new OAuth2Client(
        credentials.web.client_id,
        credentials.web.client_secret,
        credentials.web.redirect_uris[0]
      );
      return true;
    } else {
      console.error('credentials.json not found at:', CREDENTIALS_PATH);
    }
  } catch (err) {
    console.error('Error loading credentials:', err);
  }
  return false;
}

function loadToken() {
  try {
    if (fs.existsSync(TOKEN_PATH)) {
      const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
      oauth2Client.setCredentials(token);
      drive = google.drive({ version: 'v3', auth: oauth2Client });
      return true;
    }
  } catch (err) {
    console.error('Error loading token:', err);
  }
  return false;
}

function saveToken(token) {
  try {
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(token));
    oauth2Client.setCredentials(token);
    drive = google.drive({ version: 'v3', auth: oauth2Client });
    return true;
  } catch (err) {
    console.error('Error saving token:', err);
    return false;
  }
}

function getAuthUrl() {
  if (!oauth2Client) return null;
  
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/drive.file'],
    prompt: 'consent',
  });
  return authUrl;
}

// Start a local server to receive OAuth callback
function startOAuthServer() {
  return new Promise((resolve, reject) => {
    const PORT = 3000;
    const server = http.createServer(async (req, res) => {
      if (req.url.startsWith('/oauth2callback')) {
        const url = new URL(req.url, `http://localhost:${PORT}`);
        const code = url.searchParams.get('code');
        
        if (code) {
          try {
            const { tokens } = await oauth2Client.getToken(code);
            saveToken(tokens);
            
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(`
              <html>
                <body style="display:flex;justify-content:center;align-items:center;height:100vh;font-family:system-ui;">
                  <div style="text-align:center;">
                    <h1 style="color:#4ade80;">✓ Success!</h1>
                    <p>You can close this window and return to the app.</p>
                  </div>
                </body>
              </html>
            `);
            
            // Notify the main window
            if (mainWindow) {
              mainWindow.webContents.send('auth-success');
            }
            
            // Close server after short delay
            setTimeout(() => server.close(), 1000);
            resolve(true);
          } catch (err) {
            res.writeHead(500);
            res.end('Error exchanging code for token: ' + err.message);
            reject(err);
          }
        } else {
          res.writeHead(400);
          res.end('No code received');
          reject(new Error('No code received'));
        }
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });

    server.listen(PORT, () => {
      console.log(`OAuth server listening on port ${PORT}`);
    });

    // Timeout after 2 minutes
    setTimeout(() => {
      server.close();
      reject(new Error('OAuth timeout'));
    }, 120000);
  });
}

async function uploadCSVToDrive(filePath) {
  if (!drive) {
    throw new Error('Google Drive not authenticated');
  }

  const fileName = path.basename(filePath, '.csv');
  const fileContent = fs.createReadStream(filePath);

  const response = await drive.files.create({
    requestBody: {
      name: fileName,
      mimeType: 'application/vnd.google-apps.spreadsheet',
    },
    media: {
      mimeType: 'text/csv',
      body: fileContent,
    },
    fields: 'id, webViewLink',
  });

  return {
    id: response.data.id,
    webViewLink: response.data.webViewLink,
  };
}

async function handleCSVFile(filePath, showWindowOnError = true) {
  try {
    if (!loadToken()) {
      // Not logged in - show window for user to login
      if (showWindowOnError) {
        createWindow(true);
      }
      throw new Error('Not authenticated. Please login with Google first.');
    }

    // Load uploaded files tracking
    loadUploadedFiles();

    // Generate file hash to check for duplicates
    const fileHash = getFileHash(filePath);
    if (!fileHash) {
      throw new Error('Could not read file');
    }

    // Check if this exact file (same path + modification time) was already uploaded
    const existingUpload = uploadedFiles.get(fileHash);
    if (existingUpload) {
      console.log('File already uploaded, opening existing:', existingUpload.webViewLink);
      await shell.openExternal(existingUpload.webViewLink);
      return { success: true, url: existingUpload.webViewLink, existing: true };
    }

    console.log('Uploading CSV:', filePath);
    const result = await uploadCSVToDrive(filePath);
    
    // Save to uploaded files tracking
    uploadedFiles.set(fileHash, {
      id: result.id,
      webViewLink: result.webViewLink,
      filePath: filePath,
      fileName: path.basename(filePath),
      uploadedAt: new Date().toISOString()
    });
    saveUploadedFiles();
    
    console.log('Uploaded successfully:', result.webViewLink);
    
    // Open in default browser
    await shell.openExternal(result.webViewLink);
    
    return { success: true, url: result.webViewLink };
  } catch (error) {
    console.error('Error handling CSV:', error);
    throw error;
  }
}

function shouldShowWindowForError(error) {
  return error?.message?.includes('Not authenticated');
}

async function processCSVFile(filePath, showWindowOnError = true) {
  isHandlingFile = true;

  try {
    return await handleCSVFile(filePath, showWindowOnError);
  } catch (error) {
    if (showWindowOnError && shouldShowWindowForError(error) && !mainWindow) {
      createWindow(true);
    }
    throw error;
  } finally {
    isHandlingFile = false;
  }
}

// IPC Handlers
ipcMain.handle('check-auth', () => {
  const hasCredentials = loadCredentials();
  const hasToken = hasCredentials && loadToken();
  return {
    hasCredentials,
    isAuthenticated: hasToken,
  };
});

ipcMain.handle('get-auth-url', async () => {
  if (!loadCredentials()) {
    return { error: 'Google credentials not configured. Please contact the developer.' };
  }
  
  const authUrl = getAuthUrl();
  if (!authUrl) {
    return { error: 'Failed to generate auth URL' };
  }

  // Start local server to receive callback
  startOAuthServer().catch(console.error);
  
  // Open browser for authorization
  await shell.openExternal(authUrl);
  
  return { success: true };
});

ipcMain.handle('upload-csv', (event, filePath) => {
  return handleCSVFile(filePath);
});

ipcMain.handle('clear-auth', () => {
  try {
    if (fs.existsSync(TOKEN_PATH)) {
      fs.unlinkSync(TOKEN_PATH);
    }
    drive = null;
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
});

// App lifecycle
app.whenReady().then(() => {
  isAppReady = true;
  // Don't create window on startup - only create when needed
  // createWindow(false); // Hidden window for IPC

  // Handle pending file if any
  if (pendingFile) {
    processCSVFile(pendingFile).catch((err) => {
      console.error('Error with pending file:', err);
    });
    pendingFile = null;
  }
});

app.on('window-all-closed', () => {
  // Don't quit on Mac when window is closed
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  const launchedFromRecentFileOpen = Date.now() - lastFileOpenRequestAt < 5000;
  const stillInInitialLaunchWindow = Date.now() < suppressInitialWindowUntil;

  if (isHandlingFile || pendingFile || launchedFromRecentFileOpen || stillInInitialLaunchWindow) {
    return;
  }

  // Show window when dock icon is clicked and no window exists
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow(true);
  } else if (mainWindow) {
    mainWindow.show();
  }
});

// Handle files opened via double-click
app.on('open-file', async (event, filePath) => {
  event.preventDefault();
  lastFileOpenRequestAt = Date.now();
  
  if (isAppReady) {
    processCSVFile(filePath, true).catch((err) => {
      console.error('Error opening file:', err);
      // Window already shown if user needs to login
    });
  } else {
    pendingFile = filePath;
  }
});

const initialCSVFile = extractCSVFileFromArgs(process.argv.slice(1));
if (initialCSVFile) {
  pendingFile = initialCSVFile;
  lastFileOpenRequestAt = Date.now();
}
