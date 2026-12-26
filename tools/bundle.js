#!/usr/bin/env node
/* CappySimSwarm w jednym pliku: dist/CappySimSwarm.html – działa offline z dysku. Użycie: node tools/bundle.js */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// Wcięcia i komentarze nie trafiają do jednego pliku, bo limit to 300 KB. Pełny kod jest w js/ i css/.
const slim = s => s.replace(/\r/g, '').replace(/^[ \t]*\/\*[^]*?\*\/[ \t]*$/gm, '').replace(/^[ \t]*\/\/.*$/gm, '').replace(/ {2,}\/\/ [^'"`\n]*$/gm, '').replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n');
const css = s => slim(s).replace(/\s*([{};,])\s*/g, '$1').replace(/: /g, ':');
let html = read('index.html');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => '<style>\n' + css(read(f)) + '\n</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => '<script>\n' + slim(read(f)).replace(/<\/script/gi, '<\\/script') + '\n</script>');
html = html.replace('href="icon.svg"', () => 'href="data:image/svg+xml;base64,' + Buffer.from(read('icon.svg')).toString('base64') + '"');
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'dist', 'CappySimSwarm.html'), html);
const kb = Buffer.byteLength(html) / 1024; console.log('dist/CappySimSwarm.html', Math.round(kb) + ' KB'); if (kb >= 300) { console.error('BŁĄD: limit to 300 KB'); process.exit(1); }
