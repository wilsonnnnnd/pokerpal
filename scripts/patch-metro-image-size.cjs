const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const original = 'var _imageSize = _interopRequireDefault(require("image-size"));';
const replacement = [
  '// PokerPal: image-size 2 accepts bytes; preserve Metro 0.83 file-path callers.',
  'var _imageSizeModule = require("image-size");',
  'var _imageSize = {',
  '  default: (input) => _imageSizeModule.imageSize(',
  '    typeof input === "string" ? _fs.default.readFileSync(input) : input',
  '  ),',
  '};',
].join('\n');
const targets = [
  'node_modules/metro/src/Assets.js',
  'node_modules/@expo/metro/node_modules/metro/src/Assets.js',
];
const edits = targets.map(relative => {
  const file = path.join(root, relative);
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes(replacement)) return null;
  if (content.split(original).length !== 2) {
    throw new Error('Metro image API changed; review compatibility patch: ' + relative);
  }
  return {file, content: content.replace(original, replacement)};
});
for (const edit of edits) {
  if (edit) fs.writeFileSync(edit.file, edit.content);
}
console.log('Metro image-size byte/path compatibility verified for both installed copies.');
