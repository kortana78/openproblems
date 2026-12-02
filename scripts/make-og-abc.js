const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'scripts', 'og-abc.svg');
const target = path.join(root, 'public', 'og-abc.png');

const svg = fs.readFileSync(source);

sharp(svg, { density: 144 })
  .resize(1200, 630)
  .png()
  .toFile(target)
  .then((info) => {
    console.log({ target, width: info.width, height: info.height, size: info.size });
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
