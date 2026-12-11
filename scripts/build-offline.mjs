import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(projectDir, 'dist');
const zipPath = path.join(distDir, 'voxera-offline.zip');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('Production assets are missing. Run the Vite production build first.');
}

const zip = new JSZip();
function addDirectory(directory, archivePrefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolutePath = path.join(directory, entry.name);
    const archivePath = path.posix.join(archivePrefix, entry.name);
    if (absolutePath === zipPath) continue;
    if (entry.isDirectory()) addDirectory(absolutePath, archivePath);
    else zip.file(archivePath, fs.readFileSync(absolutePath));
  }
}

addDirectory(distDir);
zip.file('README-OFFLINE.txt', [
  'VOXERA CRM Blueprint — Offline Presentation',
  '',
  'This archive contains the compiled, self-contained VOXERA presentation and its local assets.',
  'No external fonts, APIs, or runtime services are required.',
  '',
  'Run locally:',
  '1. Extract this ZIP to a folder.',
  '2. Open a terminal in that folder.',
  '3. Run: python -m http.server 8000',
  '4. Open http://localhost:8000 in a browser.',
  '',
  'Navigation: use the scene menu, minimap, previous/next controls, arrow keys, space, mouse wheel, or touch swipe.',
  'Interactions: select journey stages, CRM domains, automation pathways, KPI definitions and implementation stages.',
  'The four supplied skill request volumes remain illustrative and are not live analytics.',
].join('\n'));

const bytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 } });
if (bytes.length === 0) throw new Error('Offline ZIP generation returned an empty file.');
fs.writeFileSync(zipPath, bytes);
console.log(`Offline presentation created: ${zipPath} (${bytes.length} bytes)`);
