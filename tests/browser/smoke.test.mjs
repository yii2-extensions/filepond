/**
 * Browser smoke test of the built bundle (`src/asset/dist/yii2-filepond.min.js`) in headless Chromium.
 *
 * Serves `tests/browser/fixture.html` (the markup the widget renders) with `php -S`, whose router serves the bundled
 * PHP locales as JSON under `/locale/<code>` and echoes submitted forms as JSON, then adds files, edits a crop and submits in multipart and encoded mode. Run with
 * `npm run test:browser` after `npm run build`. The Chromium binary is `CHROMIUM_PATH`, the Playwright browser when
 * installed, or `/usr/bin/chromium`.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, afterEach, before, beforeEach, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ROUTER = `<?php
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (preg_match('#^/locale/([a-z]{2}-[a-z]{2})$#', $path, $matches) === 1) {
    header('Content-Type: application/json');
    echo json_encode(require $_SERVER['DOCUMENT_ROOT'] . "/src/i18n/locale/{$matches[1]}.php");

    return true;
}

if ($path !== '/echo') {
    return false;
}

$sizes = static function ($value) use (&$sizes) {
    return is_array($value) ? array_map($sizes, $value) : ($value === '' ? 0 : filesize($value));
};
$files = $_FILES;

foreach ($files as &$file) {
    $file['tmp_name'] = $sizes($file['tmp_name']);
}

header('Content-Type: application/json');
echo json_encode(['post' => $_POST, 'files' => $files]);
`;

let browser;
let page;
let server;
let baseUrl;
let workspace;
const errors = [];

function freePort() {
  return new Promise((resolvePort, reject) => {
    const probe = createServer();

    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();

      probe.close(() => resolvePort(port));
    });
  });
}

async function startServer() {
  const port = await freePort();

  workspace = await mkdtemp(join(tmpdir(), 'yii2-filepond-smoke-'));
  await writeFile(join(workspace, 'router.php'), ROUTER);
  server = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', ROOT, join(workspace, 'router.php')], { stdio: 'ignore' });
  baseUrl = `http://127.0.0.1:${port}`;

  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      await fetch(`${baseUrl}/tests/browser/fixture.html`);

      return;
    } catch {
      await new Promise((wait) => setTimeout(wait, 100));
    }
  }

  throw new Error('The PHP built-in server did not start.');
}

function chromiumPath() {
  if (process.env.CHROMIUM_PATH) {
    return process.env.CHROMIUM_PATH;
  }

  return existsSync(chromium.executablePath()) ? undefined : '/usr/bin/chromium';
}

/**
 * Renders a PNG of the given size in the page and returns it as a Playwright file payload.
 */
async function createImage(name, width, height) {
  const base64 = await page.evaluate(([w, h]) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    canvas.width = w;
    canvas.height = h;
    context.fillStyle = '#4f6ef7';
    context.fillRect(0, 0, w, h);
    context.fillStyle = '#f7b84f';
    context.fillRect(w / 4, h / 4, w / 2, h / 2);

    return canvas.toDataURL('image/png').split(',')[1];
  }, [width, height]);

  return { name, mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') };
}

async function addFiles(id, files) {
  await page.setInputFiles(`file-pond#${id} input[type="file"]`, files);
}

async function waitForValid(id) {
  await page.waitForFunction((target) => document.getElementById(target).validity.valid, id);
}

async function waitForEntries(id, count) {
  await page.waitForFunction(
    ([target, expected]) => document.getElementById(target).currentEntries.length === expected,
    [id, count],
  );
}

async function openEditor(id) {
  await page.locator(`file-pond#${id} [part~="media-button-edit"]`).first().click();
  await page.locator('dialog.yii2-filepond-cropper[open]').waitFor();
  await page.waitForFunction(() => {
    const image = document.querySelector('dialog.yii2-filepond-cropper cropper-image')?.$image;

    return image?.complete === true && image.naturalWidth > 0;
  });
}

async function submit(formId) {
  const [response] = await Promise.all([
    page.waitForResponse((candidate) => candidate.url().endsWith('/echo')),
    page.evaluate((target) => document.getElementById(target).requestSubmit(), formId),
  ]);

  return response.json();
}

describe('yii2-filepond bundle', () => {
  before(async () => {
    await startServer();
    browser = await chromium.launch({ executablePath: chromiumPath() });
  });

  after(async () => {
    await browser?.close();
    server?.kill();
    await rm(workspace, { force: true, recursive: true });
  });

  afterEach(async () => {
    await page.close();
  });

  beforeEach(async () => {
    errors.length = 0;
    page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(`${message.text()} ${message.location().url}`);
      }
    });
    await page.goto(`${baseUrl}/tests/browser/fixture.html`);
    await page.waitForFunction(() => window.ready === true);
  });

  test('adds only the runtime global and mounts both elements', async () => {
    const state = await page.evaluate(() => ({
      globals: window.globalsAdded,
      hosts: ['upload-file', 'upload-files'].map((id) => {
        const element = document.getElementById(id);

        return {
          className: element.className,
          name: element.getAttribute('name'),
          sameAsGet: element === window.yii2FilePond.get(id),
          tag: element.localName,
        };
      }),
      inputsLeft: document.querySelectorAll('file-pond input').length,
      localeKey: window.yii2FilePond.get('upload-files').locale.descriptionBrowseDrop,
      required: document.getElementById('upload-file').validity.valueMissing,
    }));

    assert.deepEqual(state.globals, ['yii2FilePond']);
    assert.deepEqual(state.hosts, [
      { className: 'filepond custom-host', name: 'Upload[file]', sameAsGet: true, tag: 'file-pond' },
      { className: 'filepond', name: 'Upload[files][]', sameAsGet: true, tag: 'file-pond' },
    ]);
    assert.equal(state.inputsLeft, 0);
    assert.match(state.localeKey, /explora/);
    assert.equal(state.required, true);
    assert.deepEqual(errors, []);
  });

  test('submits a multipart upload with the crop field', async () => {
    const image = await createImage('photo.png', 1200, 800);

    await addFiles('upload-file', [image]);
    await waitForValid('upload-file');
    await openEditor('upload-file');

    const dialog = await page.evaluate(() => {
      const element = document.querySelector('dialog.yii2-filepond-cropper');

      return {
        active: element.querySelector('.is-active')?.textContent,
        modal: element.matches(':modal'),
        title: element.querySelector('h2').textContent,
      };
    });

    assert.deepEqual(dialog, { active: '1:1', modal: true, title: 'Edit image' });

    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').click();
    await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value !== '');

    const [field] = JSON.parse(await page.inputValue('#upload-file-crop'));

    assert.equal(field.name, 'photo.png');
    assert.equal(field.size, image.buffer.length);
    assert.equal(field.crop.aspectRatio, 1);
    assert.equal(field.crop.rect.width, field.crop.rect.height);
    assert.ok(field.crop.rect.width > 0 && field.crop.rect.width <= 800);

    await openEditor('upload-file');

    const reopened = await page.evaluate(
      () => document.querySelector('dialog.yii2-filepond-cropper .is-active')?.textContent,
    );

    assert.equal(reopened, '1:1');

    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button').first().click();
    await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });

    const echo = await submit('multipart');

    assert.deepEqual(echo.files.Upload.name, { file: 'photo.png' });
    assert.deepEqual(echo.files.Upload.type, { file: 'image/png' });
    assert.deepEqual(echo.files.Upload.tmp_name, { file: image.buffer.length });
    assert.deepEqual(JSON.parse(echo.post.Upload.file_crop), [field]);
    assert.deepEqual(errors, []);
  });

  test('clears the crop with reset', async () => {
    await addFiles('upload-file', [await createImage('photo.png', 600, 400)]);
    await waitForValid('upload-file');
    await openEditor('upload-file');
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').click();
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value !== '');
    await openEditor('upload-file');
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__tool').last().click();
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value === '');

    const crop = await page.evaluate(() => document.getElementById('upload-file').currentEntries[0].state.crop);

    assert.equal(crop, null);
    assert.deepEqual(errors, []);
  });

  test('submits encoded values with seeded entries and workers from the dist folder', async () => {
    const image = await createImage('banner.png', 900, 600);
    const workers = [];

    page.on('request', (request) => request.url().includes('/dist/workers/') && workers.push(request.url()));

    await waitForEntries('upload-files', 1);
    await page.locator('#upload-files').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const seeded = await page.evaluate(() => {
      const collect = (node) => [...(node.shadowRoot?.childNodes ?? []), ...node.childNodes]
        .map((child) => (child.nodeType === Node.TEXT_NODE ? child.textContent : collect(child)))
        .join(' ');

      return collect(document.getElementById('upload-files'));
    });

    assert.match(seeded, /existing\.png/, 'The seeded entry is rendered.');
    assert.doesNotMatch(seeded, /Carga completada|Upload complete/, 'Encoded mode shows no store state.');

    const note = { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('hello\n') };

    await addFiles('upload-files', [image, note]);
    await waitForEntries('upload-files', 3);
    await waitForValid('upload-files');
    await openEditor('upload-files');

    const apply = page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary');

    assert.equal(await apply.textContent(), 'Aplicar');

    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__ratio', { hasText: '1:1' }).click();
    await apply.click();
    await page.waitForFunction(
      () => document.getElementById('upload-files').currentEntries.some((entry) => entry.state.crop),
    );
    await waitForValid('upload-files');

    const echo = await submit('encoded');
    const posted = echo.post.Upload.files;
    const values = posted.filter((value) => value.startsWith('{')).map((value) => JSON.parse(value));

    assert.deepEqual(posted.filter((value) => !value.startsWith('{')), ['uploads/existing.png']);
    assert.deepEqual(values.map(({ name, type }) => [name, type]), [
      ['banner.png', 'image/png'],
      ['note.txt', 'text/plain'],
    ]);
    assert.equal(Buffer.from(values[0].data, 'base64').length, image.buffer.length);
    assert.equal(Buffer.from(values[1].data, 'base64').toString(), 'hello\n');
    assert.equal(values[0].metadata.crop.aspectRatio, 1);
    assert.equal(values[0].metadata.crop.rect.width, values[0].metadata.crop.rect.height);
    assert.deepEqual(values[1].metadata, {});
    assert.equal(echo.files.Upload, undefined);
    assert.ok(workers.some((url) => url.endsWith('/readFileWorker.js')));
    assert.deepEqual(errors, []);
  });

  test('exposes the files of new entries and dispatches change', async () => {
    await waitForEntries('upload-files', 1);
    await page.evaluate(() => {
      window.changes = 0;
      document.getElementById('upload-files').addEventListener('change', () => {
        window.changes += 1;
      });
    });

    const note = { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('hello\n') };

    await addFiles('upload-files', [await createImage('photo.png', 40, 40), note]);
    await waitForEntries('upload-files', 3);
    await page.waitForFunction(() => window.changes > 0);

    const files = await page.evaluate(() => {
      const list = document.getElementById('upload-files').files;

      return { names: [...list].map((file) => file.name), type: Object.prototype.toString.call(list) };
    });

    assert.deepEqual(files, { names: ['photo.png', 'note.txt'], type: '[object FileList]' });
    assert.deepEqual(errors, []);
  });

  test('enforces the total size limit derived from maxTotalFileSize', async () => {
    await page.evaluate(() => {
      window.yii2FilePond.create('upload-file', { extensions: { ListSizeValidator: { maxListSize: 100 } } });
    });
    await addFiles('upload-file', [await createImage('photo.png', 300, 200)]);
    await page.waitForFunction(() => document.getElementById('upload-file').validity.valid === false);

    const message = await page.evaluate(() => document.getElementById('upload-file').validationMessage);

    assert.match(message, /total/i);
    assert.deepEqual(errors, []);
  });

  test('destroys and re-creates an instance', async () => {
    const state = await page.evaluate(() => {
      const runtime = window.yii2FilePond;
      const destroyed = runtime.destroy('upload-file');
      const restored = document.getElementById('upload-file');
      const snapshot = {
        destroyed,
        get: runtime.get('upload-file'),
        restored: [restored.localName, restored.name, restored.required, restored.accept],
      };
      const element = runtime.create('upload-file', {});

      return {
        ...snapshot,
        className: element.className,
        destroyedAgain: runtime.destroy('missing'),
        recreated: document.getElementById('upload-file') === element,
      };
    });

    assert.deepEqual(state, {
      className: 'filepond custom-host',
      destroyed: true,
      destroyedAgain: false,
      get: null,
      recreated: true,
      restored: ['input', 'Upload[file]', true, 'image/*'],
    });
    assert.deepEqual(errors, []);
  });
});
