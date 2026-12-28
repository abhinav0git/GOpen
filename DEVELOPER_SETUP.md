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

## Where the App Keeps Data

The folder is `~/Library/Application Support/gopen` on macOS and `%APPDATA%\gopen` on Windows.

- `credentials.json`: optional, your own Google credentials
- `token.json`: the Google sign-in, encrypted when the system supports it
- `uploaded-files.json` and `recent-files.json`: file history
- `app.log`: activity and errors

## Release a New Version

1. Add a section for the new version at the top of `CHANGELOG.md`, with the release date.
2. Update the version number: `npm version <version> --no-git-tag-version`.
3. Merge both changes into `dev`.
4. Tag that commit and push the tag: `git tag v<version> && git push origin v<version>`.
5. GitHub Actions tests the app, builds the installers and creates a draft release with the changelog text.
6. Download and try the installers, then publish the draft.

To test the installers without a release, run the **Release** workflow by hand from the Actions tab.

### Google credentials in releases

Release builds include the project's own Google client, so users only have to sign in. It comes from the `GOOGLE_DESKTOP_CREDENTIALS` secret in the repository settings, which holds the JSON of a client of type **Desktop app**. The build stops if the client has another type, because the secret of a Web client must never be shipped. A release tag without this secret also fails.

Builds you make yourself do not include credentials. The app then shows a setup screen that asks for your own `credentials.json`. A file in the app's data folder is always used before the included one.

## Ideas for Later

- Send other file types to Google Drive
- Send photos and videos to Google Photos
