const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function checkCredentials(resourcesPath) {
  const filePath = path.join(resourcesPath, 'credentials.json');

  if (!fs.existsSync(filePath)) {
    if (process.env.REQUIRE_GOOGLE_CREDENTIALS === 'true') {
      throw new Error('This release has no Google credentials. Set the GOOGLE_DESKTOP_CREDENTIALS secret.');
    }
    console.log('No Google credentials included. Users will be asked to add their own.');
    return;
  }

  // Only Desktop clients may be shipped. The secret of a Web client must stay private.
  let credentials;
  try {
    credentials = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    throw new Error('The included credentials.json is not valid JSON.');
  }
  if (!credentials.installed?.client_id || !credentials.installed.client_secret || credentials.web) {
    throw new Error('The included credentials.json must be for a Google client of type "Desktop app".');
  }
}

module.exports = async ({ electronPlatformName, appOutDir, packager }) => {
  const isMac = electronPlatformName === 'darwin';
  const appPath = path.join(appOutDir, `${packager.appInfo.productFilename}.app`);

  checkCredentials(path.join(...(isMac ? [appPath, 'Contents', 'Resources'] : [appOutDir, 'resources'])));

  // Without a Developer ID, sign ad hoc. An unsigned bundle has a broken signature,
  // and macOS then reports the downloaded app as "damaged" with no way to open it.
  if (isMac && !process.env.CSC_LINK) {
    execFileSync('codesign', ['--force', '--deep', '--sign', '-', appPath], { stdio: 'inherit' });
    execFileSync('codesign', ['--verify', '--deep', '--strict', appPath], { stdio: 'inherit' });
  }
};
