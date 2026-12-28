// Prints the CHANGELOG.md section for the version in package.json.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const { version } = require('../package.json');
const tag = process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : null;

if (tag && tag !== `v${version}`) {
  throw new Error(`Tag ${tag} does not match package.json version ${version}`);
}

const sections = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8').split(/^## /m).slice(1);
const section = sections.find((text) => text.startsWith(`[${version}]`));

if (!section) {
  throw new Error(`CHANGELOG.md has no section for ${version}`);
}

console.log(section.slice(section.indexOf('\n') + 1).trim());
