<img src="docs/icon.svg" alt="" width="72">

# GOpen

Open files from your computer in Google Docs, Sheets and Slides. GOpen uploads the file to your Google Drive and opens it in your browser.

[Website](https://abhinav0git.github.io/GOpen/) · [What's new](CHANGELOG.md) · [Privacy policy](https://abhinav0git.github.io/GOpen/privacy.html) · [Report a problem](https://github.com/abhinav0git/GOpen/issues)

## Download

| Your computer | Download |
| --- | --- |
| Mac with Apple silicon (M1 or later) | [GOpen-mac-arm64.dmg](https://github.com/abhinav0git/GOpen/releases/latest/download/GOpen-mac-arm64.dmg) |
| Mac with an Intel processor | [GOpen-mac-x64.dmg](https://github.com/abhinav0git/GOpen/releases/latest/download/GOpen-mac-x64.dmg) |
| Windows 10 or 11 | [GOpen-windows-setup.exe](https://github.com/abhinav0git/GOpen/releases/latest/download/GOpen-windows-setup.exe) |

Not sure which Mac you have? Open the Apple menu and choose **About This Mac**. All versions are on the [releases page](https://github.com/abhinav0git/GOpen/releases).

## Install

GOpen isn't registered with Apple or Microsoft yet, so your computer shows a warning the first time you open it.

**Mac**

1. Open the downloaded file and drag **GOpen** into **Applications**.
2. Open GOpen. When the warning appears, close it.
3. Go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway**.
4. If your Mac asks for keychain access, choose **Always Allow**. GOpen uses it to encrypt your Google sign-in.

**Windows**

1. Run the installer.
2. If SmartScreen appears, click **More info**, then **Run anyway**.

## Set up Google access

GOpen currently needs your own Google credentials. You only do this once, and it's free.

1. In the [Google Cloud Console](https://console.cloud.google.com/), create a project.
2. Go to **APIs & Services → Library** and enable the **Google Drive API**.
3. Go to **Google Auth Platform**, complete the setup, choose **External**, and add your own email as a test user.
4. Under **Clients**, create a client of type **Desktop app** and download its JSON file.
5. In GOpen, click **Open credentials folder**. Put the file there and rename it to `credentials.json`.
6. Click **I've added it — check again**, then **Sign in with Google**.

## Open a file

Right-click a file, choose **Open With**, then **GOpen**.

| File type | Opens in |
| --- | --- |
| CSV, XLSX | Google Sheets |
| DOCX, TXT | Google Docs |
| PPTX | Google Slides |

Your original files stay as they are. GOpen uploads a copy, and changes you make in Google don't affect the file on your computer.

### Make double-click work

Double-clicking uses GOpen only after you make it the default app for that file type.

- **Mac:** right-click a file, choose **Get Info**, select **GOpen** under **Open with**, then click **Change All**.
- **Windows:** right-click a file, choose **Open with → Choose another app**, select **GOpen**, then click **Always**.

## Problems

- **The file opens in another app.** See [Make double-click work](#make-double-click-work).
- **Sign-in fails.** Check that `credentials.json` is in the credentials folder and that its type is **Desktop app**.
- **You have to sign in again every 7 days.** Google does this while your Google Cloud project is in testing mode.
- **Something else.** [Open an issue](https://github.com/abhinav0git/GOpen/issues) and say which version and computer you use. Issues are public, so leave out private information.

## Contribute

[DEVELOPER_SETUP.md](DEVELOPER_SETUP.md) explains how to run, test and release GOpen.

## License

[MIT](LICENSE)
