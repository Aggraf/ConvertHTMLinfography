import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdir, access, readdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ROOT = resolve(__dirname, '..');
const OUTPUT_DIR = resolve(PROJECT_ROOT, 'pdf');

const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules', 'pdf']);

const PUPPETEER_LAUNCH_OPTIONS = {
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
};

const CANDIDATE_HTML_LOCATIONS = [
  ['dist', 'beauty-market-study', 'index.html'],
  ['build', 'beauty-market-study', 'index.html'],
  ['public', 'beauty-market-study', 'index.html'],
  ['beauty-market-study', 'index.html'],
  ['dist', 'index.html'],
  ['public', 'index.html'],
  ['docs', 'beauty-market-study', 'index.html'],
  ['docs', 'index.html'],
];

const findHtmlEntryPointFromCandidates = async () => {
  for (const segments of CANDIDATE_HTML_LOCATIONS) {
    const candidate = resolve(PROJECT_ROOT, ...segments);
    try {
      await access(candidate, constants.F_OK);
      return candidate;
    } catch (error) {
      // continue searching
    }
  }
  throw new Error(
    'Unable to locate Beauty Market Study HTML entry point. Looked in:\n' +
      CANDIDATE_HTML_LOCATIONS.map((segments) => ` - ${resolve(PROJECT_ROOT, ...segments)}`).join('\n'),
  );
};

const searchForHtmlEntryPoint = async () => {
  const queue = [{ dir: PROJECT_ROOT, depth: 0 }];

  while (queue.length > 0) {
    const { dir, depth } = queue.shift();
    if (depth > 5) {
      continue;
    }

    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch (error) {
      continue;
    }

    for (const entry of entries) {
      const entryName = entry.name;
      const fullPath = resolve(dir, entryName);

      if (entry.isDirectory()) {
        if (IGNORED_DIRECTORIES.has(entryName)) {
          continue;
        }

        queue.push({ dir: fullPath, depth: depth + 1 });
      } else if (entry.isFile()) {
        const lowerPath = fullPath.toLowerCase();
        if (
          entryName.toLowerCase() === 'index.html' &&
          lowerPath.includes('beauty') &&
          lowerPath.includes('market')
        ) {
          return fullPath;
        }
      }
    }
  }

  return null;
};

const findHtmlEntryPoint = async () => {
  const configuredPath = process.env.BEAUTY_MARKET_STUDY_HTML ?? process.argv[2];
  if (configuredPath) {
    const resolvedPath = resolve(PROJECT_ROOT, configuredPath);
    await access(resolvedPath, constants.F_OK);
    return resolvedPath;
  }

  try {
    return await findHtmlEntryPointFromCandidates();
  } catch (candidateError) {
    const discoveredPath = await searchForHtmlEntryPoint();
    if (discoveredPath) {
      return discoveredPath;
    }
    throw candidateError;
  }
};

const formatTimestamp = (date) => {
  const pad = (value) => value.toString().padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${year}${month}${day}-${hours}${minutes}${seconds}`;
};

const createOutputPath = async () => {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const timestamp = formatTimestamp(new Date());
  const filename = `beauty-market-study-${timestamp}.pdf`;
  return resolve(OUTPUT_DIR, filename);
};

const generatePdf = async () => {
  const htmlPath = await findHtmlEntryPoint();
  let browser;
  let page;
  try {
    browser = await puppeteer.launch(PUPPETEER_LAUNCH_OPTIONS);
    page = await browser.newPage();
    await page.goto(pathToFileURL(htmlPath).toString(), {
      waitUntil: ['load', 'domcontentloaded', 'networkidle0'],
    });
    await page.emulateMediaType('print');
    const pdfPath = await createOutputPath();
    await page.pdf({
      path: pdfPath,
      printBackground: true,
    });
    console.log(`PDF written to ${pdfPath}`);
  } finally {
    if (page) {
      await page.close();
    }
    if (browser) {
      await browser.close();
    }
  }
};

try {
  await generatePdf();
} catch (error) {
  console.error('Failed to generate PDF');
  console.error(error);
  process.exitCode = 1;
}
