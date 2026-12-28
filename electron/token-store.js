const fs = require('fs');

/** Keeps the Google token on disk, encrypted with the OS keychain when one is available. */
function createTokenStore({ filePath, safeStorage }) {
  function save(token) {
    const json = JSON.stringify(token);
    const contents = safeStorage.isEncryptionAvailable()
      ? JSON.stringify({ encrypted: safeStorage.encryptString(json).toString('base64') })
      : json;

    // Write then rename, so a crash cannot leave a half-written token.
    const tempPath = `${filePath}.tmp`;
    fs.rmSync(tempPath, { force: true });
    fs.writeFileSync(tempPath, contents, { mode: 0o600 });
    fs.renameSync(tempPath, filePath);
  }

  function load() {
    if (!fs.existsSync(filePath)) {
      return null;
    }

    const stored = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (stored.encrypted) {
      return JSON.parse(safeStorage.decryptString(Buffer.from(stored.encrypted, 'base64')));
    }

    // Token written in plain text by an older version: replace it with an encrypted one.
    try {
      save(stored);
    } catch (err) {
      console.error('Could not encrypt the existing token:', err.message);
    }
    return stored;
  }

  function clear() {
    fs.rmSync(filePath, { force: true });
  }

  return { save, load, clear };
}

module.exports = { createTokenStore };
