import { prepareEditor } from './prepare-editor.mjs';
import { cp, mkdir, readFile, writeFile, readdir, rm, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'public');
const home = await readFile(join(root, 'portada.html'), 'utf8');
const editor = prepareEditor(await readFile(join(root, 'index.html'), 'utf8'),
  await readFile(join(root, 'scripts/member-entry.js'), 'utf8'));
const html = home + editor;
const references = [...html.matchAll(/(?:src|href)=["'](assets\/[^"'?#]+)(?:[^"']*)["']/g)].map(match => match[1]);
const required = [...new Set([
  'index.html', 'plantilla-divas.json', ...references,
  ...['en-vivo-movil.webp','dm.woff2','dm-bold.woff2','licencias.txt'].map(k => 'assets/portada/'+k),
  ...['divas','salsa','cafe','buzzcast'].map(k => 'assets/app-logos/'+k+'.png'),
  'assets/divas-video-export.mjs',
  'assets/divas-video-scrub.mjs',
  'assets/divas-video-render.mjs',
  'assets/vendor/mediabunny/mediabunny.min.mjs',
  'assets/vendor/pdfjs/pdf.min.mjs',
  'assets/vendor/pdfjs/pdf.worker.min.mjs'
])];
for (const name of required) {
  if (!(await stat(join(root, name))).isFile()) throw new Error(`Falta un archivo del editor: ${name}`);
}

// This directory is generated, ignored by Git, and contains only public runtime files.
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await writeFile(join(output, 'index.html'), home);
await writeFile(join(output, 'editor.html'), editor);
await writeFile(join(output, 'registro.html'), '<!doctype html><html lang="es"><meta charset="utf-8"><title>Registro · Divas Agency</title><script>location.replace("https:"===location.protocol&&location.hostname==="www.divas-agency.com"?"https://divas-agency.com/editor?registro=1":"/editor.html?registro=1")</script><a href="/editor.html?registro=1">Registrarme en Divas</a></html>');
for (const name of ['plantilla-divas.json', 'assets']) {
  await cp(join(root, name), join(output, name), { recursive: true });
}
for (const name of required) {
  if (!(await stat(join(output, name))).isFile()) throw new Error(`El paquete quedó incompleto: ${name}`);
}
async function countFiles(dir) {
  let count = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    count += entry.isDirectory() ? await countFiles(join(dir, entry.name)) : 1;
  }
  return count;
}
console.log(`Divas: paquete completo en public/ (${await countFiles(output)} archivos). Manuales, PDF y Video incluidos.`);
