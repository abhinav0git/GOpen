const { execFileSync } = require('child_process');
const path = require('path');

// Without a Developer ID, sign ad hoc. An unsigned bundle has a broken signature,
// and macOS then reports the downloaded app as "damaged" with no way to open it.
module.exports = async ({ electronPlatformName, appOutDir, packager }) => {
  if (electronPlatformName !== 'darwin' || process.env.CSC_LINK) {
    return;
  }

  const appPath = path.join(appOutDir, `${packager.appInfo.productFilename}.app`);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', appPath], { stdio: 'inherit' });
  execFileSync('codesign', ['--verify', '--deep', '--strict', appPath], { stdio: 'inherit' });
};
