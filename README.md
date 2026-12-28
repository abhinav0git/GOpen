# GOpen

A simple app that lets you double-click supported local files and open them directly in the right Google app. No more manual importing.

## Download & Install

Get the latest installer from [GitHub Releases](https://github.com/abhinav0git/GOpen/releases):

- **macOS (Apple Silicon):** open `GOpen-<version>-arm64.dmg` and drag **GOpen** into Applications.
- **Windows:** run the `GOpen Setup <version>.exe` installer (or use the portable `.zip`).

> The app is not code-signed yet, so your OS shows a warning the first time:
> - **macOS:** right-click the app → **Open** (or System Settings → Privacy & Security → **Open Anyway**).
> - **Windows:** click **More info → Run anyway** on the SmartScreen prompt.

## First-time setup (bring your own credentials)

GOpen is open source and does **not** ship with Google credentials. On first launch it asks you to add your own, one time:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a project.
2. Enable the **Google Drive API**.
3. Create an **OAuth client ID** of type **Desktop app**.
4. Download the JSON and save it as `credentials.json` in the app's data folder:
   - **macOS:** `~/Library/Application Support/gopen/credentials.json`
   - **Windows:** `%APPDATA%\gopen\credentials.json`

The app has an **Open credentials folder** button that takes you straight there.

## Currently Supported

- **CSV** and **XLSX** → Google Sheets
- **DOCX** and **TXT** → Google Docs
- **PPTX** → Google Slides

## Features

- **Double-click supported files** to open them in Google Workspace apps
- **Automatic upload** to Google Drive with conversion when supported
- **Simple Google login** through your browser
- **Converted files are saved** to your Google Drive
- **Local file re-open caching** for previously uploaded unchanged files

## Setup (For Developers)

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project, for example: **GOpen**

### Step 2: Enable Google Drive API

1. Go to **APIs & Services** → **Library**
2. Search for **Google Drive API** and enable it

### Step 3: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Configure OAuth consent screen if prompted:
   - User Type: **External**
   - App name: **GOpen**
   - Add your email as a test user
4. Create OAuth client:
   - Application type: **Desktop app**
   - Name: **GOpen**
   - Click **Create**

### Step 4: Add Credentials to App

1. Download the JSON file
2. Rename it to `credentials.json`
3. For development, place it in the project root (next to `package.json`). For a packaged app, place it in the app data folder (see **First-time setup** above).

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
4. Double-click a supported file on your computer:
   - CSV or XLSX → Google Sheets
   - DOCX or TXT → Google Docs
   - PPTX → Google Slides

## How It Works

1. User double-clicks a supported local file
2. App uploads it to Google Drive via API
3. Google converts it into the target Google app format when supported
4. App opens the resulting file in the browser
5. File is saved in the user’s Google Drive for future access

## File Locations

- **Credentials**: `~/Library/Application Support/gopen/credentials.json` (macOS) / `%APPDATA%\gopen\credentials.json` (Windows)
- **Auth Token**: `~/Library/Application Support/gopen/token.json` (encrypted with the system keychain when available)
- **Upload Cache**: `~/Library/Application Support/gopen/uploaded-files.json`

## Privacy

- You provide your own Google OAuth credentials; the app does not ship with any
- Auth tokens are stored locally on the user’s computer, encrypted when the system supports it
- **Sign out** deletes the local token and revokes the app’s access with Google
- The app only accesses files it creates or uploads with its granted scope
- No data is sent to third-party servers outside Google APIs used for conversion and storage

## Planned Next File Flows

These are the file/app directions currently noted for future expansion:

- **Mixed file storage** → Google Drive
- **Photos and videos** → Google Photos

Already implemented from the original roadmap:

- **CSV, XLSX** → Google Sheets
- **DOCX, TXT** → Google Docs
- **PPTX** → Google Slides

Product direction: open local files directly into the corresponding Google web app instead of requiring users to manually upload or import them first.

## Troubleshooting

### "Not authenticated"

Click **Sign in with Google** and complete the OAuth flow.

### Supported file does not open on double-click

Associate the file type with this app:

1. Right-click the file → **Get Info**
2. Under **Open with**, select **GOpen**
3. Click **Change All...**

### Login fails

Make sure `credentials.json` is present in the app data folder and that you created an OAuth client of type **Desktop app** (not "Web application").

## Releasing (For Maintainers)

Releases are built automatically by GitHub Actions when you push a version tag:

1. Bump the version and create the tag: `npm version patch` (or `minor` / `major`).
2. Push the tag: `git push origin --tags`.
3. GitHub Actions builds the macOS `.dmg` + `.zip` and the Windows `.exe` + `.zip`, then attaches them to a new [Release](https://github.com/abhinav0git/GOpen/releases).

> Releases ship **without** Google credentials — each user adds their own (see **First-time setup**).

## License

MIT
