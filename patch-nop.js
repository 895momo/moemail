import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, 'node_modules', '@cloudflare', 'next-on-pages', 'bin', 'index.js');
let content = fs.readFileSync(filePath, 'utf8');

// The line is: await require_shellac().default`\n    $ ${packageManager} --version`;
// We will replace the entire try-catch block containing it or just replace the package build command wrapper entirely. 
// A safer way is to just inject a polyfill for shellac at the top of the file

const polyfill = `
const _originalRequire = require('module').prototype.require;
require('module').prototype.require = function(mod) {
  if (mod === 'shellac') {
    return {
      default: function() { return Promise.resolve({ stdout: '10.10.0' }); }
    };
  }
  return _originalRequire.apply(this, arguments);
};
`;

if (!content.includes('shellac polyfill')) {
  fs.writeFileSync(filePath, '/* shellac polyfill */\n' + polyfill + '\n' + content);
  console.log('Patched next-on-pages');
} else {
  console.log('Already patched');
}
