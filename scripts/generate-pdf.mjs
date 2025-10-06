import { mkdir, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '..');
const htmlPath = path.resolve(projectRoot, 'public', 'index.html');
const distDir = path.resolve(projectRoot, 'dist');
const outputPath = path.resolve(distDir, 'beauty-market-study.pdf');

async function ensureDistDirectory() {
  try {
    await access(distDir, constants.F_OK);
  } catch (error) {
    await mkdir(distDir, { recursive: true });
  }
}

async function generatePdf() {
  await ensureDistDirectory();

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--allow-file-access-from-files'],
  });
  const page = await browser.newPage();

  await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle0' });
  await page.emulateMediaType('screen');

  await page.pdf({
    path: outputPath,
    format: 'A3',
    printBackground: true,
    margin: {
      top: '12mm',
      right: '12mm',
      bottom: '12mm',
      left: '12mm',
    },
  });

  await browser.close();
  console.log(`PDF exported to ${outputPath}`);
}

generatePdf().catch((error) => {
  console.error('Failed to generate PDF:', error);
  process.exit(1);
});
