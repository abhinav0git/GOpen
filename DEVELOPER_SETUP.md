# Developer Quick Setup

This takes about 5 minutes and sets up Google sign-in for local development.

## Step 1: Create Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click **SELECT A PROJECT** → **NEW PROJECT**
3. Name it **GOpen** and click **CREATE**

## Step 2: Enable Google Drive API

1. In the sidebar, go to **APIs & Services** → **Library**
2. Search for **Google Drive API**
3. Click it and press **ENABLE**

## Step 3: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**

### If prompted for OAuth Consent Screen

- User Type: **External**
- App name: **GOpen**
- User support email: your email
- Developer contact: your email
- Click **SAVE AND CONTINUE**
- Scopes: **SKIP** and click **SAVE AND CONTINUE**
- Test users: add your Google email and click **SAVE AND CONTINUE**

### Create the OAuth Client

- Application type: **Desktop app**
- Name: **GOpen**
- Click **CREATE**

## Step 4: Download Credentials

1. Click the **DOWNLOAD** icon on your new OAuth client
2. Rename the file to `credentials.json`
3. Place it in this project root next to `package.json`

## Step 5: Run the App

```bash
npm install
npm run electron:dev
```

Click **Sign in with Google** and test the supported flows. On macOS, choose **Always Allow** if asked for keychain access.

Development uses its own data folder, `gopen-dev`, so it does not touch the installed app's sign-in.

## Step 6: Run the Tests

```bash
npm test
```

The tests cover the sign-in flow and token storage. They use a fake Google server, so no credentials are needed.

## Where Things Are

- `electron/main.js`: app window, menu bar, uploads
- `electron/oauth.js`: Google sign-in
- `electron/token-store.js`: encrypted token storage
- `src/`: the app's interface
- `docs/`: homepage and privacy policy, published with GitHub Pages from `dev`

If you change what the app stores or sends, update `docs/privacy.html` too.

## Supported File Types

- **CSV** and **XLSX** → Google Sheets
- **DOCX** and **TXT** → Google Docs
- **PPTX** → Google Slides

---

## For Users

After adding their own `credentials.json`, users just:

1. Open the app
2. Click **Sign in with Google**
3. Right-click a supported file, choose **Open With**, then **GOpen**

Double-click works too, once GOpen is the default app for that file type. See **Make double-click work** in the README.

Builds do not include `credentials.json`. Each user adds their own once, as described in **First-time setup** in the README.
