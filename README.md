# CSV to Sheets

A simple Mac app that lets you double-click any CSV file to open it directly in Google Sheets. No more manual importing!

## Features

- **Double-click CSV files** to open them in Google Sheets
- **Automatic upload** to Google Drive and conversion to Sheets format
- **Free and unlimited** - no file limits
- **Simple Google login** - just sign in and you're done

## Setup (For Developers)

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (e.g., "CSV to Sheets")

### Step 2: Enable Google Drive API

1. Go to **APIs & Services** → **Library**
2. Search for "Google Drive API" and enable it

### Step 3: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Configure OAuth consent screen (if prompted):
   - User Type: **External**
   - App name: CSV to Sheets
   - Add your email as test user
4. Create OAuth client:
   - Application type: **Web application**
   - Name: CSV to Sheets
   - Authorized redirect URIs: `http://localhost:3000/oauth2callback`
   - Click **Create**

### Step 4: Add Credentials to App

1. Download the JSON file
2. Rename to `credentials.json`
3. Place it in the app root directory (next to `package.json`)

### Step 5: Run the App

```bash
# Install dependencies
npm install

# Run in development
npm run electron:dev

# Build for production
npm run electron:build
```

## Usage (For End Users)

1. Open the app
2. Click **Sign in with Google**
3. Approve access in your browser
4. Done! Now **double-click any CSV file** to open it in Google Sheets

## How It Works

1. User double-clicks a CSV file
2. App uploads it to Google Drive via API
3. Google converts it to a Sheets document
4. App opens the file in your browser
5. File is saved in your Drive for future access

## File Locations

- **Credentials**: Bundled in app as `credentials.json`
- **Auth Token**: `~/Library/Application Support/CSV to Sheets/token.json`

## Privacy

- Credentials are bundled in the app (safe for desktop apps)
- Auth tokens stored locally on user's Mac
- App only accesses files it creates
- No data sent to third-party servers

## Next Formats

Planned next conversions/import flows:

- `CSV`, `XLSX` -> Google Sheets
- `DOCX`, `TXT` -> Google Docs
- `PPTX` -> Google Slides
- mixed file storage -> Google Drive
- photos/videos -> Google Photos

The product direction is to let users open local files directly into the corresponding Google web app instead of manually uploading/importing them first.

## Troubleshooting

### "Not authenticated"
Click "Sign in with Google" and complete the OAuth flow.

### CSV doesn't open on double-click
Associate CSV files with this app:
1. Right-click a CSV file → Get Info
2. Under "Open with", select "CSV to Sheets"
3. Click "Change All..."

### Login fails
Make sure `credentials.json` is in the app directory and has the correct redirect URI (`http://localhost:3000/oauth2callback`).

## License

MIT
