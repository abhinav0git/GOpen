# Developer Quick Setup

This takes about 5 minutes. Once you do this, **users just click "Sign in with Google"** — no setup on their end!

## Step 1: Create Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click **SELECT A PROJECT** → **NEW PROJECT**
3. Name it "CSV to Sheets" → Click **CREATE**

## Step 2: Enable Google Drive API

1. In the sidebar: **APIs & Services** → **Library**
2. Search for "Google Drive API"
3. Click it → Press **ENABLE**

## Step 3: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**

### If prompted for OAuth Consent Screen:
- User Type: **External**
- App name: CSV to Sheets
- User support email: your email
- Developer contact: your email
- Click **SAVE AND CONTINUE**
- Scopes: **SKIP** (click SAVE AND CONTINUE)
- Test users: **Add your Google email** → **SAVE AND CONTINUE**

### Create the OAuth Client:
- Application type: **Web application**
- Name: CSV to Sheets
- Under **Authorized redirect URIs**:
  - Click **+ ADD URI**
  - Enter exactly: `http://localhost:3000/oauth2callback`
- Click **CREATE**

## Step 4: Download Credentials

1. Click the **DOWNLOAD** icon (⬇️) on your new OAuth client
2. Rename the file to `credentials.json`
3. Place it in this project root (next to `package.json`)

## Step 5: Run the App

```bash
npm install
npm run electron:dev
```

Click **Sign in with Google** and test it!

---

## For Users

**Users don't need to do any of this!** They just:
1. Open the app
2. Click "Sign in with Google"
3. Double-click CSV files to open in Sheets

The `credentials.json` is bundled with the app, so users never touch it.
