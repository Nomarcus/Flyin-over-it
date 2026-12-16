const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const src = path.join(root, 'dist');
const dest = path.join(root, 'www');
// Avoid stale files when rebuilding in the same workspace.
fs.rmSync(dest, {recursive: true, force: true});
const ignored = new Set(['flight3d.html', 'flight3d.js', 'flight3d.css', 'music/README.md']);
fs.cpSync(src, dest, {recursive: true, filter: file => !ignored.has(path.relative(src, file).split(path.sep).join('/'))});
for (const name of ['index.html', 'game.js', 'styles.css', 'music/title.mp3']) {
  if (!fs.statSync(path.join(dest, name)).size) throw new Error('Missing iOS payload: ' + name);
}
console.log('Packaged Flyin Over It from dist/ (2.5D game only).');
