/**
 * Browser smoke test of the built bundle (`src/asset/dist/yii2-filepond.min.js`) in headless Chromium.
 *
 * Serves `tests/browser/fixture.html` (the markup the widget renders) with `php -S`, whose router serves the bundled
 * PHP locales as JSON under `/locale/<code>` and echoes submitted forms as JSON, together with the result of
 * `EncodedFile::fromUploadedFiles()` for every multipart field posted with its crop field. The tests add files, edit
 * crops, reset forms and submit in multipart and encoded mode. Run with `npm run test:browser` after `npm run build`.
 * The Chromium binary is `CHROMIUM_PATH`, the Playwright browser when installed, or `/usr/bin/chromium`.
 *
 * The router also renders `/active-form`: a Yii `ActiveForm` with an encoded, required `multiple` widget, published by
 * the asset manager into the temporary workspace, with jQuery from the `jquery` dev dependency and `yii.js`,
 * `yii.activeForm.js` and `yii.validation.js` from the installed Yii, or from the directory in `YII_ASSETS`. It registers
 * the `yiiActiveForm()` call Yii 2.0.55 emits for the field with AJAX validation, because Yii 22 moved that call to
 * `yiisoft/yii2-jquery`. A POST with `ajax` returns `ActiveForm::validate()`; any other POST echoes the parsed and the
 * raw body.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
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

if (str_starts_with($path, '/assets/')) {
    $file = realpath(__DIR__ . $path);

    if ($file === false || !str_starts_with($file, __DIR__ . '/assets/') || !is_file($file)) {
        http_response_code(404);

        return true;
    }

    $types = ['css' => 'text/css', 'js' => 'text/javascript', 'map' => 'application/json'];

    header('Content-Type: ' . ($types[pathinfo($file, PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
    readfile($file);

    return true;
}

if ($path === '/active-form') {
    require $_SERVER['DOCUMENT_ROOT'] . '/vendor/autoload.php';
    require $_SERVER['DOCUMENT_ROOT'] . '/vendor/yiisoft/yii2/Yii.php';

    $bundles = ['yii\\web\\JqueryAsset' => ['sourcePath' => $_SERVER['DOCUMENT_ROOT'] . '/node_modules/jquery/dist']];
    $yiiAssets = getenv('YII_ASSETS');

    if (is_string($yiiAssets) && $yiiAssets !== '') {
        foreach (['yii\\web\\YiiAsset', 'yii\\widgets\\ActiveFormAsset', 'yii\\validators\\ValidationAsset'] as $bundle) {
            $bundles[$bundle] = ['sourcePath' => $yiiAssets];
        }
    }

    $app = new yii\\web\\Application([
        'id' => 'browser-test',
        'basePath' => __DIR__,
        'vendorPath' => $_SERVER['DOCUMENT_ROOT'] . '/vendor',
        'bootstrap' => [yii2\\extensions\\filepond\\Bootstrap::class],
        'components' => [
            'assetManager' => ['basePath' => __DIR__ . '/assets', 'baseUrl' => '/assets', 'bundles' => $bundles],
            'request' => [
                'cookieValidationKey' => 'browser-test',
                'enableCsrfValidation' => false,
                'scriptFile' => __FILE__,
                'scriptUrl' => '/active-form',
            ],
        ],
    ]);

    $model = new class () extends yii\\base\\Model {
        public $files;

        public function formName(): string
        {
            return 'Upload';
        }

        public function rules(): array
        {
            return [
                [['files'], 'required'],
                [
                    ['files'],
                    yii2\\extensions\\filepond\\validator\\EncodedFileValidator::class,
                    'allowValues' => true,
                    'maxFiles' => 3,
                    'mimeTypes' => ['image/png'],
                ],
            ];
        }
    };

    if ($app->request->isPost) {
        $model->load($app->request->post());
        header('Content-Type: application/json');
        echo json_encode(
            isset($_POST['ajax'])
                ? yii\\widgets\\ActiveForm::validate($model)
                : ['post' => $_POST, 'body' => file_get_contents('php://input'), 'valid' => $model->validate()],
        );

        return true;
    }

    $entries = isset($_GET['seeded'])
        ? [['name' => 'kept.png', 'size' => 68, 'type' => 'image/png', 'value' => 'uploads/kept.png']]
        : [];
    $view = $app->getView();

    $view->beginPage();
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>ActiveForm</title>';
    echo '<link rel="icon" href="data:,">';
    $view->head();
    echo '</head><body>';
    $view->beginBody();
    $form = yii\\widgets\\ActiveForm::begin(['id' => 'upload-form', 'action' => '/active-form', 'enableClientScript' => false]);
    $field = $form->field($model, 'files');
    echo $field->widget(
        yii2\\extensions\\filepond\\FilePond::class,
        ['encoded' => true, 'entries' => $entries, 'multiple' => true, 'noAttribution' => true],
    );
    echo yii\\helpers\\Html::submitButton('Save', ['id' => 'save']);
    yii\\widgets\\ActiveForm::end();
    yii\\widgets\\ActiveFormAsset::register($view);
    yii\\validators\\ValidationAsset::register($view);
    // The call and options Yii 2.0.55 ActiveForm registers for this field; Yii 22 moved it to yiisoft/yii2-jquery.
    $view->registerJs(
        'jQuery("#upload-form").yiiActiveForm(' . yii\\helpers\\Json::htmlEncode([
            [
                'id' => 'upload-files',
                'name' => 'files',
                'container' => '.field-upload-files',
                'input' => '#upload-files',
                'error' => '.' . $field->errorOptions['class'],
                'enableAjaxValidation' => true,
                'validate' => new yii\\web\\JsExpression(
                    'function (attribute, value, messages, deferred, $form) {'
                    . ' yii.validation.required(value, messages, {"message": "Files cannot be blank."}); }',
                ),
            ],
        ]) . ', ' . yii\\helpers\\Json::htmlEncode(['validationUrl' => '/active-form']) . ');',
        yii\\web\\View::POS_END,
    );
    $view->endBody();
    echo '</body></html>';
    $view->endPage();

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

require $_SERVER['DOCUMENT_ROOT'] . '/vendor/autoload.php';
require $_SERVER['DOCUMENT_ROOT'] . '/vendor/yiisoft/yii2/Yii.php';

$crops = [];

foreach ($_POST as $form => $fields) {
    foreach (is_array($fields) ? $fields : [] as $key => $cropJson) {
        if (is_string($cropJson) && str_ends_with($key, '_crop')) {
            $name = $form . '[' . substr($key, 0, -5) . ']';
            $crops[$name] = array_map(
                static fn ($file) => ['md5' => md5($file->getData()), 'rect' => $file->getCropRectangle()],
                yii2\\extensions\\filepond\\file\\EncodedFile::fromUploadedFiles(
                    yii\\web\\UploadedFile::getInstancesByName($name),
                    $cropJson,
                ),
            );
        }
    }
}

header('Content-Type: application/json');
echo json_encode(['post' => $_POST, 'files' => $files, 'crops' => $crops]);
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
  await mkdir(join(workspace, 'assets'));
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

/**
 * Returns a copy of a file payload with one marker byte after the PNG end chunk, which decoders ignore, so two copies
 * with different markers share name and size but not content.
 */
function withMarker(file, marker) {
  return { ...file, buffer: Buffer.concat([file.buffer, Buffer.from(marker)]) };
}

function md5(buffer) {
  return createHash('md5').update(buffer).digest('hex');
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

async function openEditor(id, index = 0) {
  // FilePond virtualizes the entries outside the viewport and renders the image view of an entry only once it is in the
  // viewport, so the entry itself is scrolled into view before its edit button is looked up.
  const entry = page.locator(`file-pond#${id} [part~="entry-list-item"]`).nth(index);

  await entry.scrollIntoViewIfNeeded();
  await entry.locator('[part~="media-button-edit"]').click();
  await page.locator('dialog.yii2-filepond-cropper[open]').waitFor();
  await page.waitForFunction(() => {
    const image = document.querySelector('dialog.yii2-filepond-cropper cropper-image')?.$image;

    return image?.complete === true && image.naturalWidth > 0;
  });
}

async function waitForPostedFiles(formId, field, count) {
  await page.waitForFunction(
    ([form, name, expected]) => new FormData(document.getElementById(form)).getAll(name).length === expected,
    [formId, field, count],
  );
}

const COVER_CROPPER = {
  aspectRatio: '1:1',
  aspectRatios: ['free', '1:1'],
  inputId: 'upload-cover-crop',
  labels: {},
  options: {},
};

/**
 * Calls `create()` again for a mounted widget and returns the state of the element that replaces it.
 */
async function recreate(id, config) {
  return page.evaluate(([target, options]) => {
    const previous = document.getElementById(target);
    const element = window.yii2FilePond.create(target, options);

    return {
      attributes: Object.fromEntries(['class', 'data-role', 'form'].map((name) => [name, element.getAttribute(name)])),
      form: element.form?.id,
      inputs: element.querySelectorAll('input').length,
      replaced: element !== previous && !previous.isConnected,
    };
  }, [id, config]);
}

/**
 * Opens the ActiveForm page and waits until FilePond and the ActiveForm script are set up.
 */
async function openActiveForm(query = '') {
  await page.goto(`${baseUrl}/active-form${query}`);
  await page.waitForFunction(
    () => window.yii2FilePond.get('upload-files') !== null && window.jQuery('#upload-form').data('yiiActiveForm'),
  );
}

function isActiveFormPost(request, ajax) {
  return request.url().endsWith('/active-form')
    && request.method() === 'POST'
    && new URLSearchParams(request.postData() ?? '').has('ajax') === ajax;
}

/**
 * Clicks the submit button of the ActiveForm page and returns the encoded values of the AJAX validation request, as
 * serialized by jQuery, and the validation messages the server returned.
 */
async function validateActiveForm() {
  const [request] = await Promise.all([
    page.waitForRequest((candidate) => isActiveFormPost(candidate, true)),
    page.click('#save'),
  ]);
  const response = await request.response();

  return {
    messages: await response.json(),
    values: new URLSearchParams(request.postData()).getAll('Upload[files][]'),
  };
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

  test('adds only the runtime global and mounts every element', async () => {
    const state = await page.evaluate(() => ({
      globals: window.globalsAdded,
      hosts: ['upload-file', 'upload-files', 'upload-photos', 'upload-documents'].map((id) => {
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
      { className: 'filepond', name: 'Upload[photos][]', sameAsGet: true, tag: 'file-pond' },
      { className: 'filepond', name: 'Upload[documents][]', sameAsGet: true, tag: 'file-pond' },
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

  test('lists every new file in the crop field so the server crops the right duplicate', async () => {
    const image = await createImage('photo.png', 300, 200);
    const first = withMarker(image, '1');
    const second = withMarker(image, '2');

    await addFiles('upload-photos', [first, second]);
    await waitForEntries('upload-photos', 2);
    await waitForValid('upload-photos');
    await waitForPostedFiles('gallery', 'Upload[photos][]', 2);
    await openEditor('upload-photos', 1);
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__ratio', { hasText: '1:1' }).click();
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').click();
    await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');

    const field = JSON.parse(await page.inputValue('#upload-photos-crop'));
    const entries = await page.evaluate(
      () => document.getElementById('upload-photos').currentEntries.map((entry) => entry.state.crop ?? null),
    );

    assert.deepEqual(field.map(({ name, size }) => [name, size]), [
      ['photo.png', first.buffer.length],
      ['photo.png', second.buffer.length],
    ]);
    assert.equal(field[0].crop, null, 'The first file is not cropped.');
    assert.equal(field[1].crop.aspectRatio, 1);
    assert.deepEqual(entries, [null, field[1].crop], 'The field follows the entries.');

    await waitForValid('upload-photos');

    const echo = await submit('gallery');
    const { rect } = field[1].crop;

    assert.deepEqual(JSON.parse(echo.post.Upload.photos_crop), field);
    assert.deepEqual(echo.files.Upload.name, { photos: ['photo.png', 'photo.png'] });
    assert.deepEqual(echo.crops['Upload[photos]'], [
      { md5: md5(first.buffer), rect: null },
      {
        md5: md5(second.buffer),
        rect: {
          x: Math.round(rect.x),
          y: Math.round(rect.y),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        },
      },
    ]);
    assert.deepEqual(errors, []);
  });

  test('posts new files and their crops in the order of the entries', async () => {
    const files = [
      await createImage('a.png', 30, 20),
      await createImage('b.png', 40, 20),
      await createImage('c.png', 50, 20),
    ];

    await addFiles('upload-photos', files);
    await waitForEntries('upload-photos', 3);
    await waitForValid('upload-photos');
    await openEditor('upload-photos', 0);
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').click();
    await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');
    await page.evaluate(() => {
      document.getElementById('upload-photos').sortEntries((left, right) => right.name.localeCompare(left.name));
    });
    await page.waitForFunction(() => {
      const field = JSON.parse(document.getElementById('upload-photos-crop').value);
      const posted = new FormData(document.getElementById('gallery')).getAll('Upload[photos][]');

      return [field, posted].every((list) => list.map(({ name }) => name).join() === 'c.png,b.png,a.png');
    });

    const order = await page.evaluate(
      () => document.getElementById('upload-photos').currentEntries.map((entry) => entry.name),
    );
    const field = JSON.parse(await page.inputValue('#upload-photos-crop'));

    await waitForValid('upload-photos');

    const echo = await submit('gallery');

    assert.deepEqual(order, ['c.png', 'b.png', 'a.png'], 'The entries are reordered.');
    assert.deepEqual(echo.files.Upload.name.photos, order, '$_FILES follows the entries.');
    assert.deepEqual(
      echo.files.Upload.tmp_name.photos,
      order.map((name) => files.find((file) => file.name === name).buffer.length),
    );
    assert.deepEqual(field.map(({ name, crop }) => [name, crop === null]), [
      ['c.png', true],
      ['b.png', true],
      ['a.png', false],
    ]);
    assert.deepEqual(
      echo.crops['Upload[photos]'].map(({ md5: hash, rect }) => [hash, rect !== null]),
      [
        [md5(files[2].buffer), false],
        [md5(files[1].buffer), false],
        [md5(files[0].buffer), true],
      ],
    );
    assert.deepEqual(errors, []);
  });

  test('blocks a minFiles form while the list is empty and untouched', async () => {
    // FilePond's `FileInputSource` inserts the files of its empty input once after connection, so `ListCountValidator`
    // validates the untouched list.
    const requests = [];

    page.on('request', (request) => request.url().endsWith('/echo') && requests.push(request.url()));

    const state = await page.evaluate(() => {
      const element = document.getElementById('upload-documents');
      const form = document.getElementById('minimum');

      form.requestSubmit();

      return {
        entries: element.currentEntries.length,
        formValid: form.checkValidity(),
        message: element.validationMessage,
        required: element.required,
        valid: element.validity.valid,
      };
    });

    await page.waitForTimeout(300);

    assert.deepEqual(state, {
      entries: 0,
      formValid: false,
      message: 'Too few files in the list. Minimum amount is 2 files.',
      required: false,
      valid: false,
    });
    assert.deepEqual(requests, [], 'The form is not submitted.');

    await addFiles('upload-documents', [await createImage('a.png', 20, 20)]);
    await waitForEntries('upload-documents', 1);

    assert.equal(await page.evaluate(() => document.getElementById('upload-documents').validity.valid), false);

    await addFiles('upload-documents', [await createImage('b.png', 20, 20)]);
    await waitForEntries('upload-documents', 2);
    await waitForValid('upload-documents');
    await waitForPostedFiles('minimum', 'Upload[documents][]', 2);

    const order = await page.evaluate(
      () => document.getElementById('upload-documents').currentEntries.map((entry) => entry.name),
    );
    const echo = await submit('minimum');

    assert.deepEqual(order.toSorted(), ['a.png', 'b.png']);
    assert.deepEqual(echo.files.Upload.name, { documents: order });
    assert.deepEqual(errors, []);
  });

  test('counts a kept entry toward minFiles', async () => {
    const state = await page.evaluate(async () => {
      const entries = [{ name: 'kept.png', size: 3, type: 'image/png', value: 'uploads/kept.png' }];
      const results = [];

      for (const minFiles of [1, 2]) {
        const element = window.yii2FilePond.create('upload-documents', {
          entries,
          extensions: { ListCountValidator: { minFiles } },
        });

        await new Promise((resolve) => setTimeout(resolve, 100));
        results.push([minFiles, element.currentEntries.length, element.validity.valid]);
      }

      return results;
    });

    assert.deepEqual(state, [
      [1, 1, true],
      [2, 1, false],
    ]);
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

  for (const [label, reset, remount] of [
    ['form.reset()', () => page.evaluate(() => document.getElementById('update').reset())],
    ['a reset button', () => page.locator('#update-reset').click()],
    ['form.reset() after create() again', () => page.evaluate(() => document.getElementById('update').reset()), true],
  ]) {
    test(`restores the seeded entry and clears the crop field on ${label}`, async () => {
      const names = () => page.evaluate(
        () => document.getElementById('upload-avatar').currentEntries.map((entry) => entry.name),
      );

      if (remount) {
        const state = await recreate('upload-avatar', {
          cropper: { ...COVER_CROPPER, inputId: 'upload-avatar-crop' },
          entries: [{ name: 'kept.png', size: 68, type: 'image/png', value: 'uploads/kept.png' }],
          noAttribution: true,
        });

        assert.deepEqual(state, {
          attributes: { class: 'filepond', 'data-role': null, form: null },
          form: 'update',
          inputs: 0,
          replaced: true,
        });
      }

      await waitForEntries('upload-avatar', 1);
      await waitForValid('upload-avatar');
      await page.locator('file-pond#upload-avatar').scrollIntoViewIfNeeded();
      await page.locator('file-pond#upload-avatar [part~="entry-button"]', { hasText: 'Remove' }).click();
      await waitForEntries('upload-avatar', 0);
      await page.waitForFunction(() => document.getElementById('upload-avatar').validity.valueMissing);
      await addFiles('upload-avatar', [await createImage('photo.png', 300, 200)]);
      await waitForEntries('upload-avatar', 1);
      await waitForValid('upload-avatar');
      await openEditor('upload-avatar');
      await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').click();
      await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.getElementById('upload-avatar-crop').value !== '');

      assert.deepEqual(await names(), ['photo.png'], 'The new file replaces the seeded entry.');

      await reset();
      await page.waitForFunction(() => document.getElementById('upload-avatar').currentEntries[0]?.name === 'kept.png');
      await waitForValid('upload-avatar');
      await page.waitForFunction(() => document.getElementById('upload-avatar-crop').value === '');
      await page.waitForFunction(
        () => new FormData(document.getElementById('update')).getAll('Upload[avatar]').join() === 'uploads/kept.png',
      );

      assert.deepEqual(await names(), ['kept.png'], 'Only the seeded entry is listed.');

      const echo = await submit('update');

      assert.deepEqual(echo.post.Upload, { avatar: 'uploads/kept.png', avatar_crop: '' });
      assert.equal(echo.files.Upload, undefined, 'No file is posted.');
      assert.deepEqual(echo.crops, { 'Upload[avatar]': [] });
      assert.deepEqual(errors, []);
    });
  }

  for (const remount of [false, true]) {
    test(`posts the crop field with a widget outside its form${remount ? ' after create() again' : ''}`, async () => {
      if (remount) {
        const state = await recreate('upload-cover', { cropper: COVER_CROPPER, noAttribution: true });

        assert.deepEqual(state, {
          attributes: { class: 'filepond', 'data-role': 'cover', form: 'detached' },
          form: 'detached',
          inputs: 0,
          replaced: true,
        }, 'The new element keeps the host attributes.');
      }

      await postCover();
    });
  }

  test('restores the seeded entry of a widget outside its form after create() again', async () => {
    const entries = [{ name: 'kept.png', size: 68, type: 'image/png', value: 'uploads/kept.png' }];

    const state = await recreate('upload-cover', { cropper: COVER_CROPPER, entries, noAttribution: true });

    assert.deepEqual(state, {
      attributes: { class: 'filepond', 'data-role': 'cover', form: 'detached' },
      form: 'detached',
      inputs: 0,
      replaced: true,
    });

    await waitForEntries('upload-cover', 1);
    await waitForValid('upload-cover');
    await page.locator('file-pond#upload-cover').scrollIntoViewIfNeeded();
    await page.locator('file-pond#upload-cover [part~="entry-button"]', { hasText: 'Remove' }).click();
    await waitForEntries('upload-cover', 0);
    await addFiles('upload-cover', [await createImage('cover.png', 300, 200)]);
    await waitForEntries('upload-cover', 1);
    await waitForValid('upload-cover');
    await openEditor('upload-cover');
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').click();
    await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.getElementById('upload-cover-crop').value !== '');
    await page.evaluate(() => document.getElementById('detached').reset());
    await page.waitForFunction(() => document.getElementById('upload-cover').currentEntries[0]?.name === 'kept.png');
    await waitForEntries('upload-cover', 1);
    await page.waitForFunction(() => document.getElementById('upload-cover-crop').value === '');
    await page.waitForFunction(
      () => new FormData(document.getElementById('detached')).getAll('Upload[cover]').join() === 'uploads/kept.png',
    );

    const echo = await submit('detached');

    assert.deepEqual(echo.post.Upload, { cover: 'uploads/kept.png', cover_crop: '' });
    assert.equal(echo.files.Upload, undefined, 'No file is posted.');
    assert.deepEqual(errors, []);
  });

  /**
   * Adds and crops a file in the widget outside its form, submits the form and checks the posted file and crop.
   */
  async function postCover() {
    const image = await createImage('cover.png', 600, 400);
    const owners = await page.evaluate(() => ['upload-cover', 'upload-cover-crop'].map((id) => {
      const element = document.getElementById(id);

      return [element.form?.id, element.closest('form')];
    }));

    assert.deepEqual(owners, [['detached', null], ['detached', null]], 'Both fields belong to the form by its id.');

    await addFiles('upload-cover', [image]);
    await waitForValid('upload-cover');
    await openEditor('upload-cover');
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').click();
    await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.getElementById('upload-cover-crop').value !== '');
    await waitForValid('upload-cover');
    await waitForPostedFiles('detached', 'Upload[cover]', 1);

    const [field] = JSON.parse(await page.inputValue('#upload-cover-crop'));
    const echo = await submit('detached');
    const { rect } = field.crop;

    assert.equal(field.name, 'cover.png');
    assert.equal(field.crop.aspectRatio, 1);
    assert.deepEqual(echo.files.Upload.name, { cover: 'cover.png' });
    assert.deepEqual(echo.files.Upload.tmp_name, { cover: image.buffer.length });
    assert.deepEqual(JSON.parse(echo.post.Upload.cover_crop), [field]);
    assert.deepEqual(echo.crops['Upload[cover]'], [
      {
        md5: md5(image.buffer),
        rect: {
          x: Math.round(rect.x),
          y: Math.round(rect.y),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        },
      },
    ]);
    assert.deepEqual(errors, []);
  }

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

    assert.equal(posted.length, 3, 'Each value posts once.');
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

  test('keeps posting each encoded value once after the element is moved', async () => {
    await waitForEntries('upload-files', 1);
    await waitForPostedFiles('encoded', 'Upload[files][]', 1);

    const moved = await page.evaluate(() => {
      const element = document.getElementById('upload-files');
      const wrapper = document.createElement('div');

      document.getElementById('encoded').append(wrapper);
      wrapper.append(element);

      return [...wrapper.children].map((child) => [child.localName, child.getAttribute('type'), child.getAttribute('value')]);
    });

    assert.deepEqual(moved, [
      ['file-pond', null, null],
      ['input', 'hidden', 'uploads/existing.png'],
    ], 'The hidden input follows the element.');

    await addFiles('upload-files', [{ name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('hello\n') }]);
    await waitForEntries('upload-files', 2);
    await waitForValid('upload-files');
    await waitForPostedFiles('encoded', 'Upload[files][]', 2);
    await page.waitForTimeout(100);

    const echo = await submit('encoded');
    const posted = echo.post.Upload.files;

    assert.equal(posted.length, 2, 'The moved element posts no value of its own.');
    assert.ok(posted.includes('uploads/existing.png'));
    assert.equal(JSON.parse(posted.find((value) => value.startsWith('{'))).name, 'note.txt');
    assert.deepEqual(errors, []);
  });

  test('passes ActiveForm AJAX validation with an encoded file and posts it once', async () => {
    await openActiveForm();

    const image = await createImage('photo.png', 40, 30);

    await addFiles('upload-files', [image]);
    await waitForValid('upload-files');
    await waitForPostedFiles('upload-form', 'Upload[files][]', 1);

    const submitted = page.waitForResponse((response) => isActiveFormPost(response.request(), false));
    const { messages, values } = await validateActiveForm();
    const payload = JSON.parse(values[0]);

    assert.deepEqual(messages, [], 'The server validates the encoded file.');
    assert.equal(values.length, 1, 'The AJAX validation request carries the encoded value.');
    assert.deepEqual([payload.name, payload.type], ['photo.png', 'image/png']);
    assert.equal(Buffer.from(payload.data, 'base64').length, image.buffer.length);

    const echo = await (await submitted).json();

    assert.equal(echo.valid, true);
    assert.deepEqual(echo.post.Upload.files, values);
    assert.deepEqual(new URLSearchParams(echo.body).getAll('Upload[files][]'), values, 'The form posts the value once.');
    assert.deepEqual(errors, []);
  });

  test('fails ActiveForm AJAX validation without a file', async () => {
    await openActiveForm();

    const submissions = [];

    page.on('request', (request) => isActiveFormPost(request, false) && submissions.push(request.url()));

    const { messages, values } = await validateActiveForm();

    assert.deepEqual(values, []);
    assert.deepEqual(messages, { 'upload-files': ['Files cannot be blank.'] });

    await page.waitForFunction(
      () => document.querySelector('.field-upload-files').textContent.includes('Files cannot be blank.'),
    );
    await page.waitForTimeout(300);

    assert.deepEqual(submissions, [], 'The form is not submitted.');
    assert.deepEqual(errors, []);
  });

  test('serializes the kept value of a seeded entry for ActiveForm AJAX validation', async () => {
    await openActiveForm('?seeded=1');
    await waitForEntries('upload-files', 1);
    await waitForPostedFiles('upload-form', 'Upload[files][]', 1);

    const submitted = page.waitForResponse((response) => isActiveFormPost(response.request(), false));
    const { messages, values } = await validateActiveForm();

    assert.deepEqual(values, ['uploads/kept.png']);
    assert.deepEqual(messages, []);

    const echo = await (await submitted).json();

    assert.deepEqual(echo.post.Upload.files, ['uploads/kept.png']);
    assert.deepEqual(new URLSearchParams(echo.body).getAll('Upload[files][]'), ['uploads/kept.png']);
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
