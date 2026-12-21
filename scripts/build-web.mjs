import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const webDir = path.join(rootDir, 'web');

const htmlPath = path.join(webDir, 'index.html');
const cssFiles = ['styles.css'];
const fontsDir = path.join(webDir, 'assets', 'fonts');
const jsFiles = ['avatars.js', 'words.js', 'pictures.js', 'audio.js', 'effects.js', 'canvas.js', 'app.js'];

// Embed variable WOFF2 rounded fonts inline so 100% offline WebView renders crisp typography
const fontSpecs = [
  { file: 'fredoka-latin.woff2', family: 'Fredoka', weights: '400 700' },
  { file: 'nunito-latin.woff2', family: 'Nunito', weights: '400 900' }
];

let fontCss = '';
for (const spec of fontSpecs) {
  const fpath = path.join(fontsDir, spec.file);
  if (!fs.existsSync(fpath)) {
    throw new Error(`Missing bundled font: ${fpath}`);
  }
  const b64 = fs.readFileSync(fpath).toString('base64');
  fontCss += `@font-face {\n  font-family: '${spec.family}';\n  font-style: normal;\n  font-weight: ${spec.weights};\n  font-display: block;\n  src: url('data:font/woff2;base64,${b64}') format('woff2');\n}\n`;
}

let html = fs.readFileSync(htmlPath, 'utf8');
for (const name of cssFiles) {
  const css = fs.readFileSync(path.join(webDir, 'css', name), 'utf8');
  const link = `<link rel="stylesheet" href="css/${name}" />`;
  if (!html.includes(link)) throw new Error(`Missing stylesheet ${name}`);
  html = html.replace(link, () => `<style>\n${name === 'styles.css' ? fontCss : ''}${css}\n</style>`);
}

// Inline each classic script
for (const file of jsFiles) {
  const js = fs.readFileSync(path.join(webDir, 'js', file), 'utf8');
  const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
  const re = new RegExp(`<script\\s+src="js\\/${file.replace('.', '\\.')}"\\s*><\\/script>`);
  if (!re.test(html)) {
    throw new Error(`Could not find script tag for js/${file} in index.html`);
  }
  html = html.replace(re, () => `<script>\n${safeJs}\n</script>`);
}

// Sanity check: no external http(s) URLs left (except SVG xmlns)
const externalUrls = [...html.matchAll(/https?:\/\/[^\s"'<>]+/g)]
  .map((m) => m[0])
  .filter((u) => u !== 'http://www.w3.org/2000/svg');
if (externalUrls.length > 0) {
  throw new Error(`Found unexpected external URLs in offline bundle: ${externalUrls.join(', ')}`);
}

const outTargets = [
  path.join(rootDir, 'android', 'app', 'src', 'main', 'assets', 'www', 'index.html'),
  path.join(rootDir, 'dist', 'kids-pictionary-standalone.html')
];

for (const target of outTargets) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`Bundled ${path.relative(rootDir, target)} (${kb} KB)`);
}
