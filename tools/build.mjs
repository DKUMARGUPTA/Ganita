import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url)); // tools/
const ROOT = path.resolve(HERE, '..');                          // repo root
const TPL = path.join(HERE, 'tpl');
const OUT = path.join(ROOT, 'index.html');
const I18NDIR = path.join(HERE, 'i18n');

const en = JSON.parse(fs.readFileSync(I18NDIR + '/en.json', 'utf8'));
const dicts = { en };
const missing = {};
for (const f of fs.readdirSync(I18NDIR).filter(f => f.endsWith('.json') && f !== 'en.json' && f !== 'run.log')) {
  const code = f.replace('.json', '');
  const d = JSON.parse(fs.readFileSync(I18NDIR + '/' + f, 'utf8'));
  const miss = Object.keys(en).filter(k => !d[k]);
  for (const k of Object.keys(en)) if (!d[k]) d[k] = en[k];
  missing[code] = miss;
  dicts[code] = d;
}
// build in LANGS order
const codes = ["en","hi","bn","ta","te","mr","gu","kn","ml","pa","ur","ar","fa","he","zh","ja","ko","vi","th","id","fil","tr","ru","uk","es","pt","fr","de","it","sw"];
const ordered = {};
for (const c of codes) if (dicts[c]) ordered[c] = dicts[c];

let html = fs.readFileSync(TPL + '/head.html', 'utf8')
  + fs.readFileSync(TPL + '/views.html', 'utf8')
  + '<script>\n'
  + 'window.I18N = ' + JSON.stringify(ordered).replace(/<\//g, '<\\/') + ';\n'
  + fs.readFileSync(TPL + '/app-core.js', 'utf8') + '\n'
  + fs.readFileSync(TPL + '/app-lessons.js', 'utf8') + '\n'
  + fs.readFileSync(TPL + '/app-logic.js', 'utf8') + '\n'
  + fs.readFileSync(TPL + '/app-viz.js', 'utf8') + '\n'
  + fs.readFileSync(TPL + '/app-ui.js', 'utf8') + '\n'
  + '</script>\n</body>\n</html>\n';

fs.writeFileSync(OUT, html, 'utf8');
const kb = (fs.statSync(OUT).size / 1024).toFixed(1);
console.log('built', OUT, kb + ' KB,', Object.keys(ordered).length, 'languages,', Object.keys(en).length, 'keys');
for (const c of Object.keys(missing)) if (missing[c].length) console.log('  fallback-en keys for', c + ':', missing[c].join(' '));
