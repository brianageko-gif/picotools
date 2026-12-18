import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

try {
  const pdfjsPkgPath = require.resolve('pdfjs-dist/package.json');
  const pdfjsDir = path.dirname(pdfjsPkgPath);
  const workerSrc = path.join(pdfjsDir, 'build', 'pdf.worker.min.mjs');
  const publicDir = path.join(process.cwd(), 'public');
  const workerDest = path.join(publicDir, 'pdf.worker.min.mjs');

  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  fs.copyFileSync(workerSrc, workerDest);
  console.log('Copied pdf.worker.min.mjs to public/pdf.worker.min.mjs');
} catch (err) {
  console.error('Failed to copy pdf.worker.min.mjs:', err.message);
  process.exit(1);
}
