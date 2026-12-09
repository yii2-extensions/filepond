/**
 * Browser smoke test of the built bundle (`src/asset/dist/yii2-filepond.min.js`) in headless Chromium, or in headless
 * Firefox with `BROWSER_ENGINE=firefox`.
 *
 * Serves `tests/browser/fixture.html` (the markup the widget renders) with `php -S`, whose router serves the bundled
 * PHP locales as JSON under `/locale/<code>` and echoes submitted forms as JSON, together with the result of
 * `EncodedFile::fromUploadedFiles()` for every multipart field posted with its crop field, the image `ImageCropper`
 * saves for every cropped file of a multipart crop field or an encoded field (type, size and the color at the center of
 * each quarter) and, for every upload, the MIME type detected from its content and whether its extension matches that
 * type, as Yii's `file` validator checks.
 * The tests add files by the file input, the browse button, dropping and pasting, edit crops, reset forms and submit
 * in multipart and encoded mode. Pastes are `ClipboardEvent`s with a `DataTransfer` dispatched at the focused element,
 * as the browser dispatches them, and, where the browser's own handling matters, Ctrl+V with the clipboard written
 * through the Clipboard API. Responses to form submissions are read through Playwright routes before the page receives
 * them, because the navigation that follows a submission discards the response body. Run with `npm run test:browser`
 * after `npm run build`; the `assets` workflow runs it in both engines. The Chromium binary is `CHROMIUM_PATH`, the full
 * Playwright browser when installed (`npx playwright install chromium`, not `--only-shell`, whose headless shell has no
 * PDF viewer), or `/usr/bin/chromium`; Firefox is the Playwright browser (`npx playwright install firefox`), see
 * `launchBrowser()`.
 *
 * The router also answers `/store` like the upload guide: it pairs the uploads of every multipart crop field with their
 * crops, crops them with `ImageCropper`, saves them with `FileSaver` into the workspace and returns the client name, the
 * saved file name, the detected type and the size of each saved image.
 *
 * The router renders `/native`: three widgets in multipart mode, one inside a form, one inside it with
 * `'options' => ['disabled' => true]` and one outside it with `'options' => ['form' => 'native']`, opened with and
 * without JavaScript.
 *
 * The router also renders `/active-form`: a Yii `ActiveForm` with an encoded, required `multiple` widget, published by
 * the asset manager into the temporary workspace, with jQuery from the `jquery` dev dependency and `yii.js`,
 * `yii.activeForm.js` and `yii.validation.js` from the installed Yii, or from the directory in `YII_ASSETS`. It registers
 * the `yiiActiveForm()` call Yii 2.0.55 emits for the field with AJAX validation, because Yii 22 moved that call to
 * `yiisoft/yii2-jquery`. A POST with `ajax` returns `ActiveForm::validate()`; any other POST echoes the parsed and the
 * raw body.
 *
 * The router also renders `/pdf` in Spanish: two widgets with `pdfPreview`, `upload-reports` (multipart, `multiple`,
 * 240 pixels, seeded with `kept.pdf`, which the router serves as `application/pdf` from a PDF the test writes into the
 * workspace) and `upload-contract` (encoded, single file). With `?csp=1` the page sends a Content Security Policy whose
 * `frame-src 'self'` refuses `blob:` frames.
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
import { chromium, firefox } from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
// The browser engine of the run: `BROWSER_ENGINE`, `chromium` by default, or `firefox`.
const ENGINE = process.env.BROWSER_ENGINE || 'chromium';

if (!['chromium', 'firefox'].includes(ENGINE)) {
  throw new Error(`BROWSER_ENGINE must be "chromium" or "firefox", not "${ENGINE}".`);
}
// The fragment the PDF preview adds to every document URL.
const VIEWER = '#toolbar=0&view=FitH'; // codespell:ignore fith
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

$createApplication = static function (string $scriptUrl): yii\\web\\Application {
    require_once $_SERVER['DOCUMENT_ROOT'] . '/vendor/autoload.php';
    require_once $_SERVER['DOCUMENT_ROOT'] . '/vendor/yiisoft/yii2/Yii.php';

    $bundles = ['yii\\web\\JqueryAsset' => ['sourcePath' => $_SERVER['DOCUMENT_ROOT'] . '/node_modules/jquery/dist']];
    $yiiAssets = getenv('YII_ASSETS');

    if (is_string($yiiAssets) && $yiiAssets !== '') {
        foreach (['yii\\web\\YiiAsset', 'yii\\widgets\\ActiveFormAsset', 'yii\\validators\\ValidationAsset'] as $bundle) {
            $bundles[$bundle] = ['sourcePath' => $yiiAssets];
        }
    }

    return new yii\\web\\Application([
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
                'scriptUrl' => $scriptUrl,
            ],
        ],
    ]);
};

if ($path === '/kept.pdf') {
    header('Content-Type: application/pdf');
    readfile(__DIR__ . '/kept.pdf');

    return true;
}

if ($path === '/pdf') {
    $app = $createApplication('/pdf');
    $app->language = 'es';

    if (isset($_GET['csp'])) {
        header(
            "Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; "
            . "style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; worker-src blob:; frame-src 'self'",
        );
    }

    $view = $app->getView();
    $kept = [
        'name' => 'kept.pdf',
        'size' => filesize(__DIR__ . '/kept.pdf'),
        'type' => 'application/pdf',
        'pdf' => '/kept.pdf',
        'value' => 'uploads/kept.pdf',
    ];

    $view->beginPage();
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>PDF</title>';
    echo '<link rel="icon" href="data:,">';
    $view->head();
    echo '</head><body>';
    $view->beginBody();
    echo '<form id="documents" action="/echo" method="post" enctype="multipart/form-data">';
    echo yii2\\extensions\\filepond\\FilePond::widget(
        [
            'name' => 'Upload[reports]',
            'entries' => [$kept],
            'multiple' => true,
            'noAttribution' => true,
            'options' => ['id' => 'upload-reports'],
            'pdfPreview' => true,
            'pdfPreviewHeight' => 240,
        ],
    );
    echo '<button type="reset" id="documents-reset">Reset</button></form>';
    echo '<form id="contract" action="/echo" method="post" enctype="multipart/form-data">';
    echo yii2\\extensions\\filepond\\FilePond::widget(
        [
            'name' => 'Upload[contract]',
            'encoded' => true,
            'noAttribution' => true,
            'options' => ['id' => 'upload-contract'],
            'pdfPreview' => true,
        ],
    );
    echo '<button type="button" id="contract-next">Next</button></form>';
    $view->endBody();
    echo '</body></html>';
    $view->endPage();

    return true;
}

if ($path === '/native') {
    $app = $createApplication('/native');
    $view = $app->getView();
    $widget = static fn (string $name, array $options): string => yii2\\extensions\\filepond\\FilePond::widget(
        ['name' => "Upload[{$name}]", 'noAttribution' => true, 'options' => $options],
    );

    $view->beginPage();
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Native</title>';
    echo '<link rel="icon" href="data:,">';
    $view->head();
    echo '</head><body>';
    $view->beginBody();
    echo '<form id="native" action="/echo" method="post" enctype="multipart/form-data">';
    echo $widget('normal', ['id' => 'native-normal']);
    echo $widget('locked', ['id' => 'native-locked', 'disabled' => true]);
    echo '<button type="submit" id="native-submit">Send</button></form>';
    echo $widget('outside', ['id' => 'native-outside', 'form' => 'native']);
    $view->endBody();
    echo '</body></html>';
    $view->endPage();

    return true;
}

if ($path === '/active-form') {
    $app = $createApplication('/active-form');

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

if ($path === '/store') {
    require $_SERVER['DOCUMENT_ROOT'] . '/vendor/autoload.php';
    require $_SERVER['DOCUMENT_ROOT'] . '/vendor/yiisoft/yii2/Yii.php';

    // The upload flow of the guides: pair the uploads of each multipart crop field with their crops, crop, then save.
    $saver = new yii2\\extensions\\filepond\\file\\FileSaver(__DIR__ . '/uploads');
    $cropper = new yii2\\extensions\\filepond\\file\\ImageCropper(4_000_000, 4000, 8_000_000);
    $stored = [];

    foreach ($_POST['Upload'] ?? [] as $key => $value) {
        if (!is_string($value) || !str_ends_with($key, '_crop')) {
            continue;
        }

        $files = yii2\\extensions\\filepond\\file\\EncodedFile::fromUploadedFiles(
            yii\\web\\UploadedFile::getInstancesByName('Upload[' . substr($key, 0, -5) . ']'),
            $value,
        );

        foreach ($files as $file) {
            $saved = $saver->save($cropper->crop($file));
            [$width, $height] = getimagesize($saved);

            $stored[] = [
                'client' => $file->name,
                'file' => basename($saved),
                'type' => yii\\helpers\\FileHelper::getMimeType($saved, null, false),
                'width' => $width,
                'height' => $height,
            ];
        }
    }

    header('Content-Type: application/json');
    echo json_encode(['stored' => $stored]);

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

// The check Yii's \`file\` and \`image\` validators apply with \`checkExtensionByMimeType\`.
$detected = array_map(
    static function ($upload) {
        $mimeType = yii\\helpers\\FileHelper::getMimeType($upload->tempName, null, false);

        return [
            'name' => $upload->name,
            'mimeType' => $mimeType,
            'extensionMatches' => in_array(
                strtolower($upload->extension),
                yii\\helpers\\FileHelper::getExtensionsByMimeType($mimeType),
                true,
            ),
        ];
    },
    yii\\web\\UploadedFile::getInstancesByName('Upload'),
);
// The image ImageCropper saves for each cropped file: its type, size and the fixture color nearest to the center of each
// quarter, read top-left, top-right, bottom-left, bottom-right; \`null\` for a file without a crop.
$describe = static function (yii2\\extensions\\filepond\\file\\EncodedFile $file): array|null {
    if ($file->getCropRectangle() === null) {
        return null;
    }

    $saved = (new yii2\\extensions\\filepond\\file\\ImageCropper(4_000_000, 4000, 8_000_000))->crop($file);
    $image = imagecreatefromstring($saved->getData());
    $width = imagesx($image);
    $height = imagesy($image);
    $nearest = static function (int $x, int $y) use ($image): string {
        $rgba = imagecolorsforindex($image, imagecolorat($image, $x, $y));
        $distances = array_map(
            static fn (array $rgb): int => ($rgba['red'] - $rgb[0]) ** 2 + ($rgba['green'] - $rgb[1]) ** 2
                + ($rgba['blue'] - $rgb[2]) ** 2,
            ['red' => [255, 0, 0], 'green' => [0, 255, 0], 'blue' => [0, 0, 255], 'yellow' => [255, 255, 0]],
        );

        asort($distances);

        return array_key_first($distances);
    };

    return [
        'name' => $saved->name,
        'type' => $saved->getMimeType(),
        'width' => $width,
        'height' => $height,
        'corners' => array_map(
            static fn (array $point): string => $nearest(intdiv($width * $point[0], 4), intdiv($height * $point[1], 4)),
            [[1, 1], [3, 1], [1, 3], [3, 3]],
        ),
    ];
};
$crops = [];
$saved = [];

foreach ($_POST as $form => $fields) {
    foreach (is_array($fields) ? $fields : [] as $key => $value) {
        if (is_string($value) && str_ends_with($key, '_crop')) {
            $name = $form . '[' . substr($key, 0, -5) . ']';
            $uploads = yii2\\extensions\\filepond\\file\\EncodedFile::fromUploadedFiles(
                yii\\web\\UploadedFile::getInstancesByName($name),
                $value,
            );
            $crops[$name] = array_map(
                static fn ($file) => ['md5' => md5($file->getData()), 'rect' => $file->getCropRectangle()],
                $uploads,
            );
            $saved[$name] = array_map($describe, $uploads);
        } elseif (is_array($value)) {
            $saved["{$form}[{$key}]"] = array_map(
                $describe,
                yii2\\extensions\\filepond\\file\\EncodedFile::partition($value)['files'],
            );
        }
    }
}

header('Content-Type: application/json');
echo json_encode(['post' => $_POST, 'files' => $files, 'crops' => $crops, 'detected' => $detected, 'saved' => $saved]);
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
  await writeFile(join(workspace, 'kept.pdf'), createPdf('kept.pdf', 'Kept document').buffer);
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

  // The full browser is named explicitly: without a path Playwright launches its headless shell, which has no PDF viewer.
  return existsSync(chromium.executablePath()) ? chromium.executablePath() : '/usr/bin/chromium';
}

/**
 * Launches the browser of the run. Chromium is `CHROMIUM_PATH`, the full Playwright browser when installed (not its
 * headless shell), or `/usr/bin/chromium`. Firefox is the Playwright browser, with two preferences: PDF.js on, because
 * Playwright's build turns off the viewer that Firefox ships enabled, and `dom.events.testing.asyncClipboard`, which
 * lets the page write the clipboard without a user gesture, as the clipboard permissions that Playwright grants only in
 * Chromium do.
 */
function launchBrowser() {
  if (ENGINE === 'firefox') {
    return firefox.launch({
      firefoxUserPrefs: { 'dom.events.testing.asyncClipboard': true, 'pdfjs.disabled': false },
    });
  }

  return chromium.launch({ executablePath: chromiumPath() });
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
 * Builds a one-page PDF that shows `text`, with a correct cross-reference table, and returns it as a Playwright file
 * payload.
 */
function createPdf(name, text) {
  const stream = `BT /F1 24 Tf 40 100 Td (${text}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let body = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = body.length;

    body += `${index + 1} 0 obj\n${object}\nendobj\n`;

    return offset;
  });
  const xref = body.length;

  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  body += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

  return { name, mimeType: 'application/pdf', buffer: Buffer.from(body, 'latin1') };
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
  // viewport, so the entry itself is scrolled into view before its edit button is looked up. While the previews load,
  // the list grows and FilePond renders the image views again: the button can be detached between Playwright's scroll
  // and stability checks, or the entry can leave the viewport again. Each attempt therefore scrolls the entry into
  // view, clicks the button from the page within a short timeout, and waits for the dialog.
  const entry = page.locator(`file-pond#${id} [part~="entry-list-item"]`).nth(index);
  const dialog = page.locator('dialog.yii2-filepond-cropper[open]');

  for (let attempt = 1; ; attempt++) {
    try {
      await entry.scrollIntoViewIfNeeded({ timeout: 5_000 });
      await entry.locator('[part~="media-button-edit"]').evaluate((button) => button.click(), null, { timeout: 2_000 });
      await dialog.waitFor({ timeout: 5_000 });

      break;
    } catch (error) {
      if (attempt === 10) {
        throw error;
      }
    }
  }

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

/**
 * Waits until a form posts exactly the files with the given names under `field`, and no other value.
 */
async function waitForPostedFileNames(formId, field, names) {
  await page.waitForFunction(
    ([form, name, expected]) => new FormData(document.getElementById(form))
      .getAll(name)
      .map((value) => (value instanceof File ? value.name : `value:${value}`))
      .join('|') === expected,
    [formId, field, names.join('|')],
  );
}

async function entryNames(id) {
  return page.evaluate((target) => document.getElementById(target).currentEntries.map((entry) => entry.name), id);
}

async function waitForEntryNames(id, names) {
  await page.waitForFunction(
    ([target, expected]) => document.getElementById(target).currentEntries.map((entry) => entry.name).join('|')
      === expected,
    [id, names.join('|')],
  );
}

/**
 * Chooses files with the browse button of the widget, through the file chooser the button opens.
 */
async function chooseFiles(id, files) {
  const browse = page.locator(`file-pond#${id} [data-browse]`);

  await browse.scrollIntoViewIfNeeded();

  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), browse.click({ timeout: 5000 })]);

  await chooser.setFiles(files);
}

/**
 * Drags files over the widget and drops them with synthetic drag events, which FilePond reads on the document.
 */
async function dropFiles(id, files) {
  const element = page.locator(`file-pond#${id}`);

  await element.scrollIntoViewIfNeeded();

  const box = await element.boundingBox();
  const point = { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
  const specs = files.map(({ buffer, mimeType, name }) => ({ base64: buffer.toString('base64'), mimeType, name }));

  await page.evaluate(async ([position, payloads]) => {
    const transfer = new DataTransfer();

    payloads.forEach(({ base64, mimeType, name }) => {
      transfer.items.add(new File([Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))], name, { type: mimeType }));
    });

    const target = document.elementFromPoint(position.clientX, position.clientY);
    const fire = (type) => target.dispatchEvent(
      new DragEvent(type, { bubbles: true, cancelable: true, composed: true, dataTransfer: transfer, ...position }),
    );
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

    fire('dragenter');

    for (let step = 0; step < 10; step++) {
      fire('dragover');
      await frame();
    }

    fire('drop');
  }, [point, specs]);
}

async function applyCrop() {
  await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').click();
  await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
}

/**
 * Renders an image of the given size with a red, green, blue and yellow quarter, clockwise from the top left, and
 * returns it as a Playwright file payload.
 */
async function createQuarters(name, width, height, mimeType = 'image/png') {
  const base64 = await page.evaluate(([w, h, type]) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    canvas.width = w;
    canvas.height = h;
    [['#ff0000', 0, 0], ['#00ff00', w / 2, 0], ['#0000ff', 0, h / 2], ['#ffff00', w / 2, h / 2]].forEach(
      ([color, x, y]) => {
        context.fillStyle = color;
        context.fillRect(x, y, w / 2, h / 2);
      },
    );

    return canvas.toDataURL(type, 1).split(',')[1];
  }, [width, height, mimeType]);

  return { name, mimeType, buffer: Buffer.from(base64, 'base64') };
}

/**
 * Returns a copy of a JPEG payload with an APP1 EXIF segment holding the given orientation after its start marker.
 */
function withOrientation(file, orientation) {
  const short = (value) => {
    const buffer = Buffer.alloc(2);

    buffer.writeUInt16BE(value);

    return buffer;
  };
  const long = (value) => {
    const buffer = Buffer.alloc(4);

    buffer.writeUInt32BE(value);

    return buffer;
  };
  const entry = Buffer.concat([short(0x0112), short(3), long(1), short(orientation), short(0)]);
  const payload = Buffer.concat([
    Buffer.from('Exif\0\0MM', 'latin1'),
    short(0x2a),
    long(8),
    short(1),
    entry,
    long(0),
  ]);
  const segment = Buffer.concat([Buffer.from([0xff, 0xe1]), short(payload.length + 2), payload]);

  return { ...file, buffer: Buffer.concat([file.buffer.subarray(0, 2), segment, file.buffer.subarray(2)]) };
}

/**
 * Clicks tool buttons of the open crop dialog by title, in order; Playwright waits until each one is enabled.
 */
async function clickTools(titles) {
  for (const title of titles) {
    await page.locator(`dialog.yii2-filepond-cropper .yii2-filepond-cropper__tool[title="${title}"]`).click();
  }
}

/**
 * Asserts the size of a saved image within one pixel of rounding, and the colors at the centers of its quarters.
 */
function assertSaved(saved, [width, height], corners) {
  assert.ok(
    Math.abs(saved.width - width) <= 1 && Math.abs(saved.height - height) <= 1,
    `Saved ${saved.width}x${saved.height}, expected about ${width}x${height}.`,
  );
  assert.deepEqual(saved.corners, corners, 'Colors at the quarter centers, clockwise from the top left.');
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
 * Routes the POST requests to `pattern` that `accept` matches through Playwright, once the route is registered, and
 * returns `{ next }`, where `next()` resolves with the first one: its request body and its JSON response, read before
 * the page receives the response, or rejects after 15 seconds without one. Reading the response through the page
 * instead races with the navigation that follows a form submission, which discards the response body.
 */
async function capturePost(pattern, accept = () => true, target = page) {
  let resolveCapture;
  const captured = new Promise((resolve) => {
    resolveCapture = resolve;
  });

  await target.route(pattern, async (route) => {
    const request = route.request();

    if (request.method() !== 'POST' || !accept(request)) {
      await route.fallback();

      return;
    }

    const response = await route.fetch();
    const body = await response.text();

    resolveCapture({ json: JSON.parse(body), postData: request.postData() ?? '' });
    await route.fulfill({ response, body });
  });

  return {
    next: () => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`No POST to ${pattern} was captured.`)), 15_000);

      captured.then((value) => {
        clearTimeout(timer);
        resolve(value);
      });
    }),
  };
}

function isAjaxValidation(request) {
  return new URLSearchParams(request.postData() ?? '').has('ajax');
}

/**
 * Opens the ActiveForm page, waits until FilePond and the ActiveForm script are set up, and returns the capture of its
 * submission.
 */
async function openActiveForm(query = '') {
  const submission = await capturePost('**/active-form', (request) => !isAjaxValidation(request));

  await page.goto(`${baseUrl}/active-form${query}`);
  await page.waitForFunction(
    () => window.yii2FilePond.get('upload-files') !== null && window.jQuery('#upload-form').data('yiiActiveForm'),
  );

  return { submission: submission.next };
}

/**
 * Clicks the submit button of the ActiveForm page and returns the encoded values of the AJAX validation request it
 * sends, as serialized by jQuery, and the validation messages the server returned. Validation requests sent before the
 * click, such as those of `change` events, are not captured.
 */
async function validateActiveForm() {
  const { next } = await capturePost('**/active-form', isAjaxValidation);

  await page.click('#save');

  const { json, postData } = await next();

  return { messages: json, values: new URLSearchParams(postData).getAll('Upload[files][]') };
}

/**
 * Opens the page that renders the PDF preview widgets, `upload-reports` (multipart, `multiple`, with the seeded
 * `kept.pdf`) and `upload-contract` (encoded, single file), and waits until both are created.
 */
async function openPdfPage(query = '') {
  await page.goto(`${baseUrl}/pdf${query}`);
  await page.waitForFunction(
    () => window.yii2FilePond?.get('upload-reports') !== null && window.yii2FilePond.get('upload-contract') !== null,
  );
  await waitForEntries('upload-reports', 1);
}

/**
 * Calls `check` every 100 milliseconds until it resolves with `true`, and fails with `message()` after 30 seconds, the
 * default timeout of Playwright's waits.
 */
async function poll(check, message) {
  const deadline = Date.now() + 30_000;

  while (!(await check())) {
    if (Date.now() > deadline) {
      throw new Error(message());
    }

    await new Promise((wait) => setTimeout(wait, 100));
  }
}

/**
 * Returns the PDF preview frames of a widget, in list order, with their attributes and the content type of the document
 * they show, or `null` while it is not loaded. Firefox shows a PDF in PDF.js, whose document the page cannot read
 * (`contentDocument` is `null`), so the type of such a document is read through the Playwright frame with its URL.
 */
async function pdfFrames(id) {
  const frames = await page.evaluate((target) => [...document.getElementById(target).shadowRoot
    .querySelector('file-pond-entry-list').shadowRoot.querySelectorAll('iframe')]
    .map((frame) => ({
      height: frame.getAttribute('height'),
      part: frame.getAttribute('part'),
      src: frame.getAttribute('src'),
      tabindex: frame.getAttribute('tabindex'),
      title: frame.getAttribute('title'),
      type: frame.contentDocument === null ? undefined : frame.contentDocument.contentType,
    })), id);

  return Promise.all(frames.map(async (frame) => {
    if (frame.type !== undefined) {
      return frame;
    }

    const viewer = page.frames().find((candidate) => candidate.url() === frame.src);
    const type = viewer === undefined ? null : await viewer.evaluate(() => document.contentType).catch(() => null);

    return { ...frame, type };
  }));
}

/**
 * Waits until the PDF preview frames of a widget show the given URLs, in any order, each with a loaded PDF document.
 * FilePond lists a new file first.
 */
async function waitForPdfFrames(id, sources) {
  const expected = [...sources].sort().join('|');
  let frames = [];

  await poll(async () => {
    frames = await pdfFrames(id);

    return frames.map(({ src }) => src).sort().join('|') === expected
      && frames.every(({ type }) => type === 'application/pdf');
  }, () => `PDF frames of ${id}: ${JSON.stringify(frames)}; expected ${expected}.`);
}

/**
 * Returns the object URL the PDF preview keeps for the entry with the given name, or `null`.
 */
async function pdfUrl(id, name) {
  return page.evaluate(
    ([target, entryName]) => document.getElementById(target).currentEntries
      .find((entry) => entry.name === entryName)?.extensionState.PdfPreview?.src ?? null,
    [id, name],
  );
}

/**
 * Returns whether an object URL still resolves, by fetching it from the page.
 */
async function isLive(url) {
  return page.evaluate((target) => fetch(target).then(() => true, () => false), url);
}

async function submit(formId) {
  const { next } = await capturePost('**/echo');

  await page.evaluate((target) => document.getElementById(target).requestSubmit(), formId);

  return (await next()).json;
}

/**
 * Submits a form to `/store`, which crops and saves its multipart uploads, and returns the saved files.
 */
async function store(formId) {
  const { next } = await capturePost('**/store');

  await page.evaluate((target) => {
    const form = document.getElementById(target);

    form.action = '/store';
    form.requestSubmit();
  }, formId);

  return (await next()).json.stored;
}

/**
 * Focuses a widget as a user does before pasting: a click on its drop area, near its top left corner and away from the
 * browse button. Resolves once the document reports the widget as its focused element.
 */
async function focusWidget(id) {
  const point = await page.evaluate((target) => {
    const element = document.getElementById(target);

    element.scrollIntoView({ block: 'start' });

    const { left, top } = element.getBoundingClientRect();

    return { x: left + 6, y: top + 6 };
  }, id);

  await page.mouse.click(point.x, point.y);
  await page.waitForFunction((target) => document.activeElement === document.getElementById(target), id);
}

/**
 * Opens the crop editor of the first entry of a widget as a user does: a click on its edit button with the mouse, or the
 * button focused and Enter with the keyboard. Both give the button the focus, which the editor returns when it closes.
 */
async function openEditorFrom(id, how) {
  const entry = page.locator(`file-pond#${id} [part~="entry-list-item"]`).first();
  const button = entry.locator('[part~="media-button-edit"]');

  await entry.scrollIntoViewIfNeeded();

  if (how === 'mouse') {
    await button.click();
  } else {
    await button.focus();
    await page.keyboard.press('Enter');
  }

  await page.locator('dialog.yii2-filepond-cropper[open]').waitFor();
  await page.waitForFunction(() => {
    const image = document.querySelector('dialog.yii2-filepond-cropper cropper-image')?.$image;

    return image?.complete === true && image.naturalWidth > 0;
  });
}

/**
 * Waits until the widget has the focus after the crop editor closed and returns whether its focused part is the edit
 * button and whether the button shows a focus ring (`:focus-visible`).
 */
async function returnedFocus(id) {
  await page.waitForFunction((target) => document.activeElement === document.getElementById(target), id);

  return page.evaluate(() => {
    let element = document.activeElement;

    while (element.shadowRoot?.activeElement) {
      element = element.shadowRoot.activeElement;
    }

    return {
      editButton: element.matches('[part~="media-button-edit"]'),
      ring: element.matches(':focus-visible'),
    };
  });
}

/**
 * Dispatches a `paste` event at the focused element, inside shadow roots included, as the browser does, carrying the
 * given files and, when `text` is set, a `text/plain` item. Returns whether a listener cancelled the event.
 */
async function paste(files, text = null) {
  const specs = files.map(({ buffer, mimeType, name }) => ({ base64: buffer.toString('base64'), mimeType, name }));

  return page.evaluate(([payloads, plain]) => {
    const transfer = new DataTransfer();
    let target = document.activeElement ?? document.body;

    if (plain !== null) {
      transfer.setData('text/plain', plain);
    }

    payloads.forEach(({ base64, mimeType, name }) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));

      transfer.items.add(new File([bytes], name, { type: mimeType }));
    });

    while (target.shadowRoot?.activeElement) {
      target = target.shadowRoot.activeElement;
    }

    const event = new ClipboardEvent(
      'paste',
      { bubbles: true, cancelable: true, composed: true, clipboardData: transfer },
    );

    // Firefox builds the clipboard data of a constructed event from its non-standard `dataType` and `data` members and
    // ignores `clipboardData`, so the event carries the transfer as its own property, which listeners read the same way.
    if (event.clipboardData !== transfer) {
      Object.defineProperty(event, 'clipboardData', { value: transfer });
    }

    target.dispatchEvent(event);

    return event.defaultPrevented;
  }, [specs, text]);
}

/**
 * Returns the number of entries of each widget of the fixture, keyed by id.
 */
async function entryCounts() {
  return page.evaluate(() => Object.fromEntries(
    [...document.querySelectorAll('file-pond')].map((element) => [element.id, element.currentEntries.length]),
  ));
}

/**
 * Reloads the fixture with the `paste` listeners on the document element counted: `window.pasteListeners` holds the
 * number of listeners added and not removed.
 */
async function countPasteListeners() {
  await page.addInitScript(() => {
    const listeners = new Set();
    const { addEventListener, removeEventListener } = EventTarget.prototype;

    EventTarget.prototype.addEventListener = function add(type, listener, options) {
      if (this === document.documentElement && type === 'paste') {
        listeners.add(listener);
      }

      return addEventListener.call(this, type, listener, options);
    };
    EventTarget.prototype.removeEventListener = function remove(type, listener, options) {
      if (this === document.documentElement && type === 'paste') {
        listeners.delete(listener);
      }

      return removeEventListener.call(this, type, listener, options);
    };
    Object.defineProperty(window, 'pasteListeners', { get: () => listeners.size });
  });
  await page.reload();
  await page.waitForFunction(() => window.ready === true);
}

/**
 * Lets the page read and write the system clipboard through the Clipboard API, for Ctrl+V with real clipboard content.
 * Playwright knows no clipboard permission in Firefox, where the preference set at launch allows the writes.
 */
async function allowClipboard() {
  if (ENGINE === 'chromium') {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseUrl });
  }
}

describe('yii2-filepond bundle', () => {
  before(async () => {
    await startServer();
    browser = await launchBrowser();
  });

  after(async () => {
    await browser?.close();
    server?.kill();
    await rm(workspace, { force: true, recursive: true });
  });

  afterEach(async () => {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await page.close();
  });

  beforeEach(async () => {
    errors.length = 0;
    page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
    // Playwright intercepts file choosers while the page has a `filechooser` listener, and turns interception on and off,
    // without waiting, as the first listener is added and the last one removed. With only the listener of each
    // `chooseFiles()`, a click could reach Firefox before interception was on again, which opened the native picker in
    // the background, and that picker blocked every later one of the input. This listener keeps interception on.
    page.on('filechooser', () => {});
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      // Chromium's built-in PDF viewer reports its own `chrome://` resources as failed when a test removes a preview
      // frame while the viewer still loads them; those messages do not come from the page.
      if (message.type() === 'error' && !message.location().url.startsWith('chrome://')) {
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

  test('posts the crops of the files a submission carries when the entries change twice in the same task', async () => {
    // FilePond 5.0.6 debounces the form value of the element (16 ms, first call immediate), so a second reorder in the
    // same task leaves the previous file order posted while the entries already hold the new order.
    const image = await createImage('photo.png', 60, 40);
    const files = ['1', '2', '3'].map((marker) => ({ ...withMarker(image, marker), name: `photo-${marker}.png` }));

    await addFiles('upload-photos', files);
    await waitForEntries('upload-photos', 3);
    await waitForValid('upload-photos');
    await waitForPostedFiles('gallery', 'Upload[photos][]', 3);

    const cropped = (await entryNames('upload-photos')).indexOf('photo-2.png');

    await openEditor('upload-photos', cropped);
    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');
    await waitForValid('upload-photos');
    await page.waitForTimeout(100);

    const { next } = await capturePost('**/echo');

    await page.evaluate(() => {
      const element = document.getElementById('upload-photos');

      element.sortEntries((left, right) => right.name.localeCompare(left.name));
      element.sortEntries((left, right) => (left.name === 'photo-2.png' ? -1 : right.name === 'photo-2.png' ? 1 : 0));
      document.getElementById('gallery').requestSubmit();
    });

    const echo = (await next()).json;
    const byHash = Object.fromEntries(files.map((file) => [md5(file.buffer), file.name]));
    const posted = echo.crops['Upload[photos]'].map(({ md5: hash, rect }) => [byHash[hash], rect !== null]);

    assert.equal(posted.length, 3);
    assert.deepEqual(
      posted.filter(([, hasCrop]) => hasCrop).map(([name]) => name),
      ['photo-2.png'],
      'The crop stays with the file it was made for.',
    );
    assert.deepEqual(errors, []);
  });

  test('posts the crop of a removed file that is still posted when an equal-size file replaces it in the same task', async () => {
    // FilePond still posts the removed file until its deferred call runs; the added file of the same size must not take
    // the crop of the removed one, and the removed file keeps its own.
    const image = await createImage('photo.png', 60, 40);
    const [first, second, third] = ['1', '2', '3'].map((marker) => ({
      ...withMarker(image, marker),
      name: `photo-${marker}.png`,
    }));
    const firstCrop = { rect: { x: 1, y: 2, width: 30, height: 30 }, aspectRatio: 1 };
    const thirdCrop = { rect: { x: 5, y: 6, width: 20, height: 20 }, aspectRatio: 1 };

    await addFiles('upload-photos', [first, second]);
    await waitForEntries('upload-photos', 2);
    await waitForValid('upload-photos');
    await waitForPostedFiles('gallery', 'Upload[photos][]', 2);
    await page.evaluate((crop) => {
      const element = document.getElementById('upload-photos');

      element.updateEntry(element.currentEntries.find((entry) => entry.name === 'photo-1.png'), { state: { crop } });
    }, firstCrop);
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');
    await page.waitForTimeout(100);

    const { next } = await capturePost('**/echo');

    await page.evaluate(([base64, crop]) => {
      const element = document.getElementById('upload-photos');
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const replacement = new File([bytes], 'photo-3.png', { type: 'image/png' });

      element.sortEntries((left, right) => left.name.localeCompare(right.name));
      element.removeEntries(element.currentEntries.find((entry) => entry.name === 'photo-1.png').id);
      element.insertEntries([{ src: replacement }], 0);
      element.updateEntry(element.currentEntries.find((entry) => entry.name === 'photo-3.png'), { state: { crop } });
      document.getElementById('gallery').requestSubmit();
    }, [third.buffer.toString('base64'), thirdCrop]);

    const echo = (await next()).json;
    const byHash = Object.fromEntries([first, second, third].map((file) => [md5(file.buffer), file.name]));
    const crops = echo.crops['Upload[photos]'].map(({ md5: hash, rect }) => [byHash[hash], rect]);

    assert.deepEqual(
      crops,
      [
        ['photo-1.png', firstCrop.rect],
        ['photo-2.png', null],
      ],
      'Each posted file carries its own crop.',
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
    const form = await openActiveForm();

    const image = await createImage('photo.png', 40, 30);

    await addFiles('upload-files', [image]);
    await waitForValid('upload-files');
    await waitForPostedFiles('upload-form', 'Upload[files][]', 1);

    const { messages, values } = await validateActiveForm();
    const payload = JSON.parse(values[0]);

    assert.deepEqual(messages, [], 'The server validates the encoded file.');
    assert.equal(values.length, 1, 'The AJAX validation request carries the encoded value.');
    assert.deepEqual([payload.name, payload.type], ['photo.png', 'image/png']);
    assert.equal(Buffer.from(payload.data, 'base64').length, image.buffer.length);

    const echo = (await form.submission()).json;

    assert.equal(echo.valid, true);
    assert.deepEqual(echo.post.Upload.files, values);
    assert.deepEqual(new URLSearchParams(echo.body).getAll('Upload[files][]'), values, 'The form posts the value once.');
    assert.deepEqual(errors, []);
  });

  test('fails ActiveForm AJAX validation without a file', async () => {
    await openActiveForm();

    const submissions = [];

    page.on(
      'request',
      (request) => request.method() === 'POST' && !isAjaxValidation(request) && submissions.push(request.url()),
    );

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
    const form = await openActiveForm('?seeded=1');

    await waitForEntries('upload-files', 1);
    await waitForPostedFiles('upload-form', 'Upload[files][]', 1);

    const { messages, values } = await validateActiveForm();

    assert.deepEqual(values, ['uploads/kept.png']);
    assert.deepEqual(messages, []);

    const echo = (await form.submission()).json;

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

  for (const [clientName, phpName] of [
    ['avatar.png', 'avatar.png'],
    ['portrait"2026.png', 'portrait%222026.png'],
    ['summer\\2026.png', '2026.png'],
  ]) {
    test(`crops the upload chosen as ${clientName} that PHP receives as ${phpName}`, async () => {
      const image = { ...(await createImage('source.png', 120, 80)), name: clientName };

      await addFiles('upload-file', [image]);
      await waitForValid('upload-file');
      await openEditor('upload-file');
      await applyCrop();
      await page.waitForFunction(() => document.getElementById('upload-file-crop').value !== '');
      await waitForValid('upload-file');

      const [field] = JSON.parse(await page.inputValue('#upload-file-crop'));
      const echo = await submit('multipart');

      assert.equal(field.name, clientName, 'The crop field lists the name the browser holds.');
      assert.deepEqual(echo.files.Upload.name, { file: phpName }, 'PHP changes the client name.');
      assert.deepEqual(echo.crops['Upload[file]'], [
        {
          md5: md5(image.buffer),
          rect: {
            x: Math.round(field.crop.rect.x),
            y: Math.round(field.crop.rect.y),
            width: Math.round(field.crop.rect.width),
            height: Math.round(field.crop.rect.height),
          },
        },
      ]);
      assert.deepEqual(errors, []);
    });
  }

  test('crops only the second of two uploads that PHP receives with the same name', async () => {
    const image = await createImage('source.png', 120, 80);
    const first = { ...withMarker(image, '1'), name: 'x"y.png' };
    const second = { ...withMarker(image, '2'), name: 'x%22y.png' };

    await addFiles('upload-photos', [first, second]);
    await waitForEntries('upload-photos', 2);
    await waitForValid('upload-photos');
    await waitForPostedFiles('gallery', 'Upload[photos][]', 2);

    const order = await entryNames('upload-photos');
    const cropped = order.indexOf('x%22y.png');

    await openEditor('upload-photos', cropped);
    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');
    await waitForValid('upload-photos');

    const field = JSON.parse(await page.inputValue('#upload-photos-crop'));
    const echo = await submit('gallery');
    const buffers = order.map((name) => (name === first.name ? first : second).buffer);

    assert.deepEqual(echo.files.Upload.name.photos, ['x%22y.png', 'x%22y.png'], 'PHP receives both with one name.');
    assert.deepEqual(
      echo.crops['Upload[photos]'].map(({ md5: hash, rect }) => [hash, rect !== null]),
      buffers.map((buffer, index) => [md5(buffer), index === cropped]),
      'Only the cropped file carries the rectangle.',
    );
    assert.equal(field[cropped].name, 'x%22y.png');
    assert.deepEqual(errors, []);
  });

  for (const encoded of [false, true]) {
    test(`names a PNG converted to WebP by imageTransform after its type (${encoded ? 'encoded' : 'multipart'})`, async () => {
      const extensions = { ImageBitmapTransform: { type: 'image/webp' } };
      const id = encoded ? 'upload-files' : 'upload-photos';

      await page.evaluate(([target, config]) => window.yii2FilePond.create(target, config), [
        id,
        encoded
          ? { encoded: true, extensions, noAttribution: true }
          : { cropper: { ...COVER_CROPPER, inputId: 'upload-photos-crop' }, extensions, noAttribution: true },
      ]);
      await addFiles(id, [await createImage('photo.png', 120, 80)]);
      await page.waitForFunction(
        (target) => document.getElementById(target).currentEntries[0]?.file?.type === 'image/webp',
        id,
      );
      await waitForValid(id);

      if (encoded) {
        await waitForPostedFiles('encoded', 'Upload[files][]', 1);

        const echo = await submit('encoded');
        const payload = JSON.parse(echo.post.Upload.files[0]);
        const data = Buffer.from(payload.data, 'base64');

        assert.deepEqual([payload.name, payload.type], ['photo.webp', 'image/webp']);
        assert.deepEqual([data.subarray(0, 4).toString(), data.subarray(8, 12).toString()], ['RIFF', 'WEBP']);
      } else {
        await openEditor(id);
        await applyCrop();
        await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');
        await waitForValid(id);

        const [field] = JSON.parse(await page.inputValue('#upload-photos-crop'));
        const echo = await submit('gallery');

        assert.equal(field.name, 'photo.webp', 'The crop field lists the posted name.');
        assert.deepEqual(echo.files.Upload.name.photos, ['photo.webp']);
        assert.deepEqual(echo.detected, [{ name: 'photo.webp', mimeType: 'image/webp', extensionMatches: true }]);
        assert.notEqual(echo.crops['Upload[photos]'][0].rect, null, 'The crop reaches the converted upload.');
      }

      assert.deepEqual(errors, []);
    });
  }

  for (const javaScriptEnabled of [false, true]) {
    test(`posts the native inputs with their disabled state and form ${javaScriptEnabled ? 'once upgraded' : 'without JavaScript'}`, async () => {
      const context = await browser.newContext({ javaScriptEnabled });
      const native = await context.newPage();

      try {
        const { next } = await capturePost('**/echo', () => true, native);

        await native.goto(`${baseUrl}/native`);

        if (javaScriptEnabled) {
          await native.waitForFunction(() => window.yii2FilePond?.get('native-outside') !== null);
        }

        const files = {
          normal: { name: 'normal.txt', mimeType: 'text/plain', buffer: Buffer.from('normal') },
          locked: { name: 'locked.txt', mimeType: 'text/plain', buffer: Buffer.from('locked') },
          outside: { name: 'outside.txt', mimeType: 'text/plain', buffer: Buffer.from('outside') },
        };
        const selector = (name) => (javaScriptEnabled ? `file-pond#native-${name} input[type="file"]` : `#native-${name}`);
        const state = await native.evaluate(
          (upgraded) => ['normal', 'locked', 'outside'].map((name) => {
            const element = document.getElementById(`native-${name}`);

            return [element.localName, upgraded ? element.matches(':disabled') : element.disabled, element.form?.id];
          }),
          javaScriptEnabled,
        );

        await native.setInputFiles(selector('normal'), files.normal);
        await native.setInputFiles(selector('outside'), files.outside);

        if (!javaScriptEnabled) {
          await native.setInputFiles(selector('locked'), files.locked);
        } else {
          await native.waitForFunction(() => {
            const data = new FormData(document.getElementById('native'));

            return data.getAll('Upload[normal]').length === 1 && data.getAll('Upload[outside]').length === 1;
          });
        }

        await native.click('#native-submit');

        const echo = (await next()).json;
        const tag = javaScriptEnabled ? 'file-pond' : 'input';

        assert.deepEqual(state, [
          [tag, false, 'native'],
          [tag, true, 'native'],
          [tag, false, 'native'],
        ]);
        assert.deepEqual(echo.files.Upload.name, { normal: 'normal.txt', outside: 'outside.txt' });
      } finally {
        await native.unrouteAll({ behavior: 'ignoreErrors' });
        await context.close();
      }
    });
  }

  test('posts a kept identifier that starts with data: verbatim in encoded mode', async () => {
    await page.evaluate(() => window.yii2FilePond.create('upload-files', {
      encoded: true,
      entries: [
        { name: 'keep', size: 0, type: 'text/plain', value: 'data:account-10' },
        { name: 'saved', size: 0, type: 'text/plain', value: 'saved/1' },
      ],
      noAttribution: true,
    }));
    await waitForPostedFiles('encoded', 'Upload[files][]', 2);

    const posted = await page.evaluate(() => new FormData(document.getElementById('encoded')).getAll('Upload[files][]'));

    assert.deepEqual(posted, ['data:account-10', 'saved/1']);
    assert.deepEqual(errors, []);
  });

  for (const method of ['requestSubmit', 'submit']) {
    test(`leaves out the encoded values of an element disabled right before form.${method}()`, async () => {
      await waitForEntries('upload-files', 1);
      await waitForPostedFiles('encoded', 'Upload[files][]', 1);

      const state = await page.evaluate(() => {
        const element = document.getElementById('upload-files');
        const form = document.getElementById('encoded');

        element.setAttribute('disabled', '');

        const disabled = new FormData(form).getAll('Upload[files][]');

        element.removeAttribute('disabled');

        return { disabled, enabled: new FormData(form).getAll('Upload[files][]') };
      });

      assert.deepEqual(state, { disabled: [], enabled: ['uploads/existing.png'] });

      const { next } = await capturePost('**/echo');

      await page.evaluate((name) => {
        document.getElementById('upload-files').setAttribute('disabled', '');
        document.getElementById('encoded')[name]();
      }, method);

      const { json } = await next();

      assert.equal(json.post.Upload?.files, undefined, 'The disabled element posts nothing.');
      assert.deepEqual(errors, []);
    });
  }

  test('leaves the encoded values of a disabled element out of the jQuery serialization', async () => {
    await openActiveForm('?seeded=1');
    await waitForEntries('upload-files', 1);
    await waitForPostedFiles('upload-form', 'Upload[files][]', 1);

    const serialized = await page.evaluate(() => {
      const element = document.getElementById('upload-files');
      const form = window.jQuery('#upload-form');

      element.setAttribute('disabled', '');

      const disabled = form.serializeArray().map(({ name }) => name);

      element.removeAttribute('disabled');

      return { disabled, enabled: form.serializeArray().map(({ name }) => name) };
    });

    assert.equal(serialized.disabled.includes('Upload[files][]'), false, 'A disabled element is not serialized.');
    assert.equal(serialized.enabled.includes('Upload[files][]'), true, 'An enabled element is serialized.');
    assert.deepEqual(errors, []);
  });

  test('keeps the square of a fixed 1:1 preset after zooming out of a wide image', async () => {
    const image = await createImage('banner.png', 1200, 200);

    await addFiles('upload-file', [image]);
    await waitForValid('upload-file');
    await openEditor('upload-file');

    const zoomOut = page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__tool').first();

    for (let step = 0; step < 8; step++) {
      await zoomOut.click();
    }

    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value !== '');
    await waitForValid('upload-file');

    const [field] = JSON.parse(await page.inputValue('#upload-file-crop'));
    const echo = await submit('multipart');
    const [{ rect }] = echo.crops['Upload[file]'];

    assert.equal(field.crop.aspectRatio, 1);
    assert.equal(field.crop.rect.width, field.crop.rect.height, 'The editor posts a square.');
    assert.ok(field.crop.rect.height <= 200, 'The square fits the image.');
    assert.deepEqual([rect.width, rect.height], [field.crop.rect.width, field.crop.rect.height]);
    assert.deepEqual(errors, []);
  });

  for (const [label, tools, orientation, size, corners] of [
    ['a right turn', ['Rotate right'], { rotate: 90, flipX: false, flipY: false }, [160, 240], ['blue', 'red', 'yellow', 'green']],
    ['a left turn', ['Rotate left'], { rotate: 270, flipX: false, flipY: false }, [160, 240], ['green', 'yellow', 'red', 'blue']],
    ['a half turn', ['Rotate right', 'Rotate right'], { rotate: 180, flipX: false, flipY: false }, [240, 160], ['yellow', 'blue', 'green', 'red']],
    ['a horizontal flip', ['Flip horizontal'], { rotate: 0, flipX: true, flipY: false }, [240, 160], ['green', 'red', 'yellow', 'blue']],
    ['a vertical flip', ['Flip vertical'], { rotate: 0, flipX: false, flipY: true }, [240, 160], ['blue', 'yellow', 'red', 'green']],
    ['a right turn and a horizontal flip', ['Rotate right', 'Flip horizontal'], { rotate: 270, flipX: true, flipY: false }, [160, 240], ['red', 'blue', 'green', 'yellow']],
  ]) {
    test(`saves the pixels of ${label} in multipart mode`, async () => {
      await addFiles('upload-photos', [await createQuarters('photo.png', 300, 200)]);
      await waitForValid('upload-photos');
      await openEditor('upload-photos');
      await clickTools(tools);
      await applyCrop();
      await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');
      await waitForValid('upload-photos');

      const [field] = JSON.parse(await page.inputValue('#upload-photos-crop'));
      const echo = await submit('gallery');
      const [saved] = echo.saved['Upload[photos]'];

      assert.deepEqual(
        { rotate: field.crop.rotate, flipX: field.crop.flipX, flipY: field.crop.flipY },
        orientation,
        'The crop field posts the orientation.',
      );
      assert.equal(saved.type, 'image/png');
      assertSaved(saved, size, corners);
      assert.deepEqual(errors, []);
    });
  }

  for (const [preset, ratio, size] of [['16:9', 16 / 9, [160, 90]], ['1:1', 1, [160, 160]]]) {
    test(`keeps a fixed ${preset} preset after a quarter turn`, async () => {
      await addFiles('upload-file', [await createQuarters('photo.png', 300, 200)]);
      await waitForValid('upload-file');
      await openEditor('upload-file');
      await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__ratio', { hasText: preset }).click();
      await clickTools(['Rotate right']);
      await applyCrop();
      await page.waitForFunction(() => document.getElementById('upload-file-crop').value !== '');
      await waitForValid('upload-file');

      const [field] = JSON.parse(await page.inputValue('#upload-file-crop'));
      const echo = await submit('multipart');
      const [saved] = echo.saved['Upload[file]'];

      assert.equal(field.crop.aspectRatio, ratio);
      assert.equal(field.crop.rotate, 90);
      assert.ok(Math.abs(field.crop.rect.width / field.crop.rect.height - ratio) < 0.02, 'The posted rectangle has the ratio.');
      assertSaved(saved, size, ['blue', 'red', 'yellow', 'green']);
      assert.ok(Math.abs(saved.width / saved.height - ratio) < 0.02, 'The saved image has the ratio.');
      assert.deepEqual(errors, []);
    });
  }

  test('turns the file that imageTransform produced', async () => {
    await page.evaluate(([target, config]) => window.yii2FilePond.create(target, config), [
      'upload-photos',
      {
        cropper: { ...COVER_CROPPER, aspectRatio: null, inputId: 'upload-photos-crop' },
        extensions: { ImageBitmapTransform: { width: 150 } },
        noAttribution: true,
      },
    ]);
    const original = await createQuarters('photo.png', 300, 200);

    await addFiles('upload-photos', [original]);
    await page.waitForFunction((size) => {
      const file = document.getElementById('upload-photos').currentEntries[0]?.file;

      return file instanceof File && file.size !== size;
    }, original.buffer.length);
    await waitForValid('upload-photos');
    await openEditor('upload-photos');

    const natural = await page.evaluate(() => {
      const { naturalHeight, naturalWidth } = document.querySelector('dialog.yii2-filepond-cropper cropper-image').$image;

      return [naturalWidth, naturalHeight];
    });

    await clickTools(['Rotate right']);
    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');
    await waitForValid('upload-photos');

    const echo = await submit('gallery');

    assert.deepEqual(natural, [150, 100], 'The editor shows the transformed file.');
    assertSaved(echo.saved['Upload[photos]'][0], [80, 120], ['blue', 'red', 'yellow', 'green']);
    assert.deepEqual(errors, []);
  });

  test('shows a stored orientation again when the editor is reopened', async () => {
    await addFiles('upload-photos', [await createQuarters('photo.png', 300, 200)]);
    await waitForValid('upload-photos');
    await openEditor('upload-photos');
    await clickTools(['Rotate left', 'Flip vertical']);
    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');

    const first = await page.inputValue('#upload-photos-crop');

    await openEditor('upload-photos');
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__tool[title="Rotate left"]:not([disabled])')
      .waitFor();

    const reopened = await page.evaluate(() => document.querySelector('dialog.yii2-filepond-cropper cropper-image')
      .$getTransform()
      .slice(0, 4)
      .map((value) => Math.sign(value) + 0));

    await applyCrop();
    await page.waitForTimeout(100);

    const second = await page.inputValue('#upload-photos-crop');
    const [{ crop }] = JSON.parse(second);

    await waitForValid('upload-photos');

    const echo = await submit('gallery');

    assert.deepEqual(reopened, [0, 1, 1, 0], 'The image is shown turned and mirrored again.');
    assert.equal(second, first, 'Applying again posts the same state.');
    assert.deepEqual([crop.rotate, crop.flipX, crop.flipY], [90, false, true]);
    assertSaved(echo.saved['Upload[photos]'][0], [160, 240], ['red', 'blue', 'green', 'yellow']);
    assert.deepEqual(errors, []);
  });

  test('operates the rotate and flip buttons with the keyboard in toolbar order', async () => {
    await addFiles('upload-photos', [await createQuarters('photo.png', 300, 200)]);
    await waitForValid('upload-photos');
    await openEditor('upload-photos');
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__tool[title="Rotate right"]:not([disabled])')
      .waitFor();
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__tool[title="Zoom in"]').focus();

    const order = [];

    for (let step = 0; step < 5; step++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label')));
    }

    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__tool[title="Rotate right"]').focus();
    await page.keyboard.press('Enter');
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__tool[title="Flip vertical"]').focus();
    await page.keyboard.press('Space');
    await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button--primary').focus();
    await page.keyboard.press('Enter');
    await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');

    const [{ crop }] = JSON.parse(await page.inputValue('#upload-photos-crop'));

    assert.deepEqual(order, ['Rotate left', 'Rotate right', 'Flip horizontal', 'Flip vertical', 'Reset']);
    assert.deepEqual([crop.rotate, crop.flipX, crop.flipY], [270, false, true]);
    assert.deepEqual(errors, []);
  });

  test('shows no rotate or flip button and posts no orientation with rotateFlip false', async () => {
    await page.evaluate(([target, config]) => window.yii2FilePond.create(target, config), [
      'upload-photos',
      { cropper: { ...COVER_CROPPER, inputId: 'upload-photos-crop', rotateFlip: false }, noAttribution: true },
    ]);
    await addFiles('upload-photos', [await createQuarters('photo.png', 300, 200)]);
    await waitForValid('upload-photos');
    await openEditor('upload-photos');

    const titles = await page.evaluate(() => [...document.querySelectorAll('dialog .yii2-filepond-cropper__tool')]
      .map((button) => button.title));

    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-photos-crop').value !== '');

    const [{ crop }] = JSON.parse(await page.inputValue('#upload-photos-crop'));

    assert.deepEqual(titles, ['Zoom out', 'Zoom in', 'Reset']);
    assert.deepEqual(Object.keys(crop), ['rect', 'aspectRatio']);
    assert.deepEqual(errors, []);
  });

  test('saves the pixels of a turn and a flip in encoded mode', async () => {
    await addFiles('upload-files', [await createQuarters('photo.png', 300, 200)]);
    await waitForEntries('upload-files', 2);
    await openEditor('upload-files', (await entryNames('upload-files')).indexOf('photo.png'));
    await clickTools(['Rotate right', 'Flip vertical']);
    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-files').currentEntries
      .some((entry) => entry.state.crop?.rotate !== undefined));
    await waitForPostedFiles('encoded', 'Upload[files][]', 2);
    await page.waitForFunction(() => [...document.querySelectorAll('#encoded input[type="hidden"]')]
      .some((input) => input.value.includes('"rotate"')));

    const echo = await submit('encoded');
    const payload = echo.post.Upload.files.map((value) => (value.startsWith('{') ? JSON.parse(value) : null))
      .find((value) => value !== null);
    const saved = echo.saved['Upload[files]'].find((value) => value !== null);

    assert.deepEqual(
      [payload.metadata.crop.rotate, payload.metadata.crop.flipX, payload.metadata.crop.flipY],
      [270, false, true],
    );
    assertSaved(saved, [160, 240], ['yellow', 'green', 'blue', 'red']);
    assert.deepEqual(errors, []);
  });

  test('turns a JPEG shown in its EXIF orientation back in encoded mode', async () => {
    const jpeg = withOrientation(await createQuarters('photo.jpg', 300, 200, 'image/jpeg'), 6);

    await addFiles('upload-files', [jpeg]);
    await waitForEntries('upload-files', 2);
    await openEditor('upload-files', (await entryNames('upload-files')).indexOf('photo.jpg'));

    const natural = await page.evaluate(() => {
      const { naturalHeight, naturalWidth } = document.querySelector('dialog.yii2-filepond-cropper cropper-image').$image;

      return [naturalWidth, naturalHeight];
    });

    await clickTools(['Rotate left']);
    await applyCrop();
    await page.waitForFunction(() => [...document.querySelectorAll('#encoded input[type="hidden"]')]
      .some((input) => input.value.includes('"rotate"')));

    const echo = await submit('encoded');
    const saved = echo.saved['Upload[files]'].find((value) => value !== null);

    assert.deepEqual(natural, [200, 300], 'The browser shows the JPEG in its EXIF orientation.');
    assert.equal(saved.type, 'image/jpeg');
    assertSaved(saved, [240, 160], ['red', 'green', 'blue', 'yellow']);
    assert.deepEqual(errors, []);
  });

  test('replaces the seeded entry of a single-file widget with a chosen file and restores it on reset', async () => {
    await waitForEntries('upload-avatar', 1);
    await chooseFiles('upload-avatar', [await createImage('photo.png', 300, 200)]);
    await waitForEntryNames('upload-avatar', ['photo.png']);
    await waitForValid('upload-avatar');
    await openEditor('upload-avatar');
    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-avatar-crop').value !== '');

    const [field] = JSON.parse(await page.inputValue('#upload-avatar-crop'));

    assert.equal(field.name, 'photo.png', 'The crop field lists the new file.');

    await page.evaluate(() => document.getElementById('update').reset());
    await waitForEntryNames('upload-avatar', ['kept.png']);
    await page.waitForFunction(() => document.getElementById('upload-avatar-crop').value === '');

    const second = await createImage('second.png', 200, 200);

    await chooseFiles('upload-avatar', [second]);
    await waitForEntryNames('upload-avatar', ['second.png']);
    await waitForValid('upload-avatar');
    await waitForPostedFileNames('update', 'Upload[avatar]', ['second.png']);

    const echo = await submit('update');

    assert.deepEqual(echo.post.Upload, { avatar_crop: '' }, 'The kept value is no longer posted.');
    assert.deepEqual(echo.files.Upload.name, { avatar: 'second.png' });
    assert.deepEqual(echo.files.Upload.tmp_name, { avatar: second.buffer.length });
    assert.deepEqual(errors, []);
  });

  test('replaces the new file of a single-file widget with a dropped file and its crop', async () => {
    await addFiles('upload-file', [await createImage('photo.png', 300, 200)]);
    await waitForEntryNames('upload-file', ['photo.png']);
    await waitForValid('upload-file');
    await openEditor('upload-file');
    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value !== '');

    const dropped = await createImage('dropped.png', 200, 200);

    await dropFiles('upload-file', [dropped]);
    await waitForEntryNames('upload-file', ['dropped.png']);
    await waitForValid('upload-file');
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value === '');
    await waitForPostedFileNames('multipart', 'Upload[file]', ['dropped.png']);

    const echo = await submit('multipart');

    assert.deepEqual(echo.files.Upload.name, { file: 'dropped.png' });
    assert.deepEqual(echo.post.Upload, { file_crop: '' }, 'The crop of the replaced file is gone.');
    assert.deepEqual(errors, []);
  });

  test('replaces the kept value of a single-file encoded widget', async () => {
    await recreate('upload-file', {
      encoded: true,
      entries: [{ name: 'kept.png', size: 68, type: 'image/png', value: 'uploads/kept.png' }],
      noAttribution: true,
    });
    await waitForEntries('upload-file', 1);
    await waitForPostedFiles('multipart', 'Upload[file]', 1);
    await chooseFiles('upload-file', [await createImage('photo.png', 40, 30)]);
    await waitForEntryNames('upload-file', ['photo.png']);
    await page.waitForFunction(() => {
      const values = new FormData(document.getElementById('multipart')).getAll('Upload[file]');

      return values.length === 1 && values[0].startsWith('{');
    });
    await waitForValid('upload-file');

    const echo = await submit('multipart');

    assert.equal(JSON.parse(echo.post.Upload.file).name, 'photo.png', 'Only the payload of the new file is posted.');
    assert.equal(echo.files.Upload, undefined);
    assert.deepEqual(errors, []);
  });

  test('keeps FilePond preventing additions to a full list that accepts several files', async () => {
    await page.evaluate(() => {
      document.getElementById('upload-photos').maxFiles = 2;
    });
    await addFiles('upload-photos', [await createImage('a.png', 20, 20), await createImage('b.png', 30, 20)]);
    await waitForEntries('upload-photos', 2);
    await page.waitForFunction(
      () => document.getElementById('upload-photos').shadowRoot.querySelector('[data-browse]')?.disabled === true,
    );

    assert.deepEqual(errors, []);
  });

  test('adds a pasted file only to the widget that has the focus', async () => {
    const before = await entryCounts();

    await focusWidget('upload-photos');

    assert.equal(await paste([await createImage('photo.png', 40, 30)]), true, 'The focused widget cancels the paste.');

    await waitForEntryNames('upload-photos', ['photo.png']);
    await waitForPostedFileNames('gallery', 'Upload[photos][]', ['photo.png']);
    await focusWidget('upload-documents');

    assert.equal(await paste([await createImage('scan.png', 30, 30)]), true);

    await waitForEntryNames('upload-documents', ['scan.png']);

    const description = await page.evaluate(
      () => document.getElementById('upload-photos').shadowRoot.querySelector('file-pond-source-description')
        .textContent,
    );

    assert.deepEqual(
      await entryCounts(),
      { ...before, 'upload-photos': 1, 'upload-documents': 1 },
      'Every other widget keeps its entries.',
    );
    assert.equal(description, 'Drop files here, or browse', 'The description keeps the locale text.');
    assert.deepEqual(errors, []);
  });

  test('leaves a paste alone while a text field, an editable element or nothing has the focus', async () => {
    const before = await entryCounts();
    const image = await createImage('photo.png', 20, 20);

    await page.focus('#note');

    assert.equal(await paste([image]), false, 'A paste in a text field is not cancelled.');

    await page.focus('#editor');

    assert.equal(await paste([image]), false, 'A paste in an editable element is not cancelled.');

    await page.evaluate(() => document.activeElement.blur());

    assert.equal(await paste([image]), false, 'A paste without a focused element is not cancelled.');

    await allowClipboard();
    await page.evaluate(() => navigator.clipboard.writeText('Pasted text'));
    await page.focus('#note');
    await page.keyboard.press('Control+V');
    await page.waitForFunction(() => document.getElementById('note').value === 'Pasted text');

    assert.deepEqual(await entryCounts(), before, 'No widget receives a file.');
    assert.deepEqual(errors, []);
  });

  test('leaves a paste without files alone while the widget has the focus', async () => {
    await focusWidget('upload-photos');

    assert.equal(await paste([], 'Pasted text'), false);

    await new Promise((wait) => setTimeout(wait, 100));

    assert.deepEqual(await entryNames('upload-photos'), []);
    assert.deepEqual(errors, []);
  });

  test('replaces the seeded entry of a single-file widget with the first pasted file', async () => {
    await waitForEntries('upload-avatar', 1);
    await focusWidget('upload-avatar');

    const first = await createImage('first.png', 60, 40);

    assert.equal(await paste([first, await createImage('second.png', 40, 40)]), true);

    await waitForEntryNames('upload-avatar', ['first.png']);
    await waitForValid('upload-avatar');
    await waitForPostedFileNames('update', 'Upload[avatar]', ['first.png']);

    const echo = await submit('update');

    assert.deepEqual(echo.post.Upload, { avatar_crop: '' }, 'The kept value is no longer posted.');
    assert.deepEqual(echo.files.Upload.name, { avatar: 'first.png' });
    assert.deepEqual(echo.files.Upload.tmp_name, { avatar: first.buffer.length });
    assert.deepEqual(errors, []);
  });

  test('fills a list that accepts several files up to maxFiles and then blocks the paste', async () => {
    await page.evaluate(() => {
      document.getElementById('upload-photos').maxFiles = 3;
    });
    await addFiles('upload-photos', [await createImage('a.png', 20, 20), await createImage('b.png', 30, 20)]);
    await waitForEntries('upload-photos', 2);
    await focusWidget('upload-photos');

    assert.equal(await paste([await createImage('c.png', 20, 30), await createImage('d.png', 30, 30)]), true);

    await waitForEntries('upload-photos', 3);
    await page.waitForFunction(
      () => document.getElementById('upload-photos').shadowRoot.querySelector('[data-browse]')?.disabled === true,
    );

    assert.deepEqual(await entryNames('upload-photos'), ['a.png', 'b.png', 'c.png'], 'Files past maxFiles are out.');
    assert.equal(await paste([await createImage('e.png', 20, 20)]), false, 'A full list leaves the paste alone.');
    assert.deepEqual(await entryNames('upload-photos'), ['a.png', 'b.png', 'c.png']);
    assert.deepEqual(errors, []);
  });

  test('pastes several files into an encoded widget and posts their payloads after the kept value', async () => {
    await waitForEntries('upload-files', 1);
    await focusWidget('upload-files');

    const note = { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('pasted\n') };

    assert.equal(await paste([await createImage('photo.png', 20, 20), note]), true);

    await waitForEntryNames('upload-files', ['existing.png', 'photo.png', 'note.txt']);
    await waitForValid('upload-files');
    await waitForPostedFiles('encoded', 'Upload[files][]', 3);

    const [kept, ...payloads] = (await submit('encoded')).post.Upload.files;

    assert.equal(kept, 'uploads/existing.png');
    assert.deepEqual(
      payloads.map((value) => JSON.parse(value)).map(({ name, type, data }) => [name, type, data.length > 0]),
      [
        ['photo.png', 'image/png', true],
        ['note.txt', 'text/plain', true],
      ],
    );
    assert.equal(Buffer.from(JSON.parse(payloads[1]).data, 'base64').toString(), 'pasted\n');
    assert.deepEqual(errors, []);
  });

  test('ignores a paste while the focused widget is disabled by its attribute or its fieldset', async () => {
    const image = await createImage('photo.png', 20, 20);

    await page.evaluate(() => document.getElementById('upload-photos').setAttribute('disabled', ''));
    await focusWidget('upload-photos');

    assert.equal(await paste([image]), false, 'The disabled attribute blocks the paste.');

    await page.evaluate(() => {
      const element = document.getElementById('upload-photos');
      const fieldset = document.createElement('fieldset');

      element.removeAttribute('disabled');
      element.before(fieldset);
      fieldset.append(element);
      fieldset.disabled = true;
    });
    await focusWidget('upload-photos');

    assert.equal(await paste([image]), false, 'A disabled fieldset blocks the paste.');
    assert.deepEqual(await entryNames('upload-photos'), []);

    await page.evaluate(() => {
      document.getElementById('upload-photos').closest('fieldset').disabled = false;
    });
    await focusWidget('upload-photos');

    assert.equal(await paste([image]), true, 'The enabled widget takes the paste again.');

    await waitForEntryNames('upload-photos', ['photo.png']);

    assert.deepEqual(errors, []);
  });

  test('leaves a paste alone while the crop editor is open and takes one after Apply without a click', async () => {
    await addFiles('upload-file', [await createImage('photo.png', 300, 200)]);
    await waitForValid('upload-file');
    await openEditorFrom('upload-file', 'mouse');

    assert.equal(await paste([await createImage('other.png', 20, 20)]), false, 'The dialog has the focus.');

    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value !== '');

    assert.deepEqual(await returnedFocus('upload-file'), { editButton: true, ring: false });
    assert.deepEqual(await entryNames('upload-file'), ['photo.png']);
    assert.equal(await paste([await createImage('pasted.png', 40, 40)]), true, 'The widget takes the paste.');

    await waitForEntryNames('upload-file', ['pasted.png']);
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value === '');

    assert.deepEqual(errors, []);
  });

  for (const [label, how] of [['Cancel', 'mouse'], ['Escape', 'keyboard']]) {
    test(`returns the focus to the edit button after ${label} and takes a paste without a click`, async () => {
      await addFiles('upload-photos', [await createImage('photo.png', 300, 200)]);
      await waitForValid('upload-photos');
      await openEditorFrom('upload-photos', how);

      if (how === 'mouse') {
        await page.locator('dialog.yii2-filepond-cropper .yii2-filepond-cropper__button').first().click();
      } else {
        await page.keyboard.press('Escape');
      }

      await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });

      assert.deepEqual(
        await returnedFocus('upload-photos'),
        { editButton: true, ring: how === 'keyboard' },
        'Only a keyboard user sees the focus ring.',
      );
      assert.equal(await paste([await createImage('pasted.png', 40, 40)]), true);

      await waitForEntryNames('upload-photos', ['photo.png', 'pasted.png']);

      assert.deepEqual(errors, []);
    });
  }

  test('moves no focus when the widget is destroyed while the crop editor is open', async () => {
    await addFiles('upload-file', [await createImage('photo.png', 300, 200)]);
    await waitForValid('upload-file');
    await openEditorFrom('upload-file', 'mouse');
    await page.evaluate(() => window.yii2FilePond.destroy('upload-file'));
    await page.locator('dialog.yii2-filepond-cropper').waitFor({ state: 'detached' });
    await new Promise((wait) => setTimeout(wait, 100));

    const focus = await page.evaluate(() => ({
      body: document.activeElement === document.body,
      input: document.getElementById('upload-file').localName,
    }));

    assert.deepEqual(focus, { body: true, input: 'input' }, 'The restored input does not take the focus.');
    assert.deepEqual(errors, []);
  });

  test('installs no paste listener and leaves the paste alone with paste turned off', async () => {
    await countPasteListeners();

    const listeners = await page.evaluate(() => window.pasteListeners);

    assert.equal(listeners, 6, 'Each created widget listens once.');

    await recreate('upload-photos', { noAttribution: true, paste: false });

    assert.equal(await page.evaluate(() => window.pasteListeners), listeners - 1, 'No listener without paste.');

    await focusWidget('upload-photos');

    assert.equal(await paste([await createImage('photo.png', 20, 20)]), false);
    assert.deepEqual(await entryNames('upload-photos'), []);
    assert.deepEqual(errors, []);
  });

  test('removes the paste listener with the element and never adds a second one', async () => {
    await countPasteListeners();

    const count = () => page.evaluate(() => window.pasteListeners);
    const listeners = await count();

    await page.evaluate(() => window.yii2FilePond.destroy('upload-photos'));

    assert.equal(await count(), listeners - 1, 'destroy() removes the listener.');

    await page.evaluate(() => window.yii2FilePond.create('upload-photos', { noAttribution: true }));
    await page.evaluate(() => window.yii2FilePond.create('upload-photos', { noAttribution: true }));

    assert.equal(await count(), listeners, 'create() again keeps one listener.');

    await page.evaluate(() => {
      const element = document.getElementById('upload-photos');

      element.parentElement.append(element);
    });

    assert.equal(await count(), listeners, 'A moved element keeps one listener.');

    await page.evaluate(() => {
      window.removed = document.getElementById('upload-photos');
      window.removed.remove();
    });

    assert.equal(await count(), listeners - 1, 'A removed element, as after a PJAX update, stops listening.');

    await page.evaluate(() => document.getElementById('gallery').prepend(window.removed));

    assert.equal(await count(), listeners, 'The element listens again once it is back.');

    await focusWidget('upload-photos');

    assert.equal(await paste([await createImage('photo.png', 20, 20)]), true);

    await waitForEntryNames('upload-photos', ['photo.png']);

    assert.deepEqual(errors, []);
  });

  test('crops and saves an image pasted with Ctrl+V from the system clipboard', async () => {
    const image = await createQuarters('screenshot.png', 300, 200);

    await allowClipboard();
    await page.evaluate(async (base64) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));

      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': new Blob([bytes], { type: 'image/png' }),
          'text/html': new Blob(['<img src="screenshot.png" alt="">'], { type: 'text/html' }),
        }),
      ]);
    }, image.buffer.toString('base64'));
    await focusWidget('upload-file');
    await page.keyboard.press('Control+V');
    await waitForEntries('upload-file', 1);
    await waitForValid('upload-file');

    const [entry] = await page.evaluate(() => document.getElementById('upload-file').currentEntries.map(
      ({ file, name, origin, type }) => ({ file: file instanceof File, name, origin, type }),
    ));

    assert.deepEqual(entry, { file: true, name: 'image.png', origin: 'clipboard', type: 'image/png' });

    await openEditor('upload-file');
    await applyCrop();
    await page.waitForFunction(() => document.getElementById('upload-file-crop').value !== '');
    await waitForValid('upload-file');

    const [saved, ...rest] = await store('multipart');

    assert.deepEqual(rest, [], 'One file is saved.');
    assert.equal(saved.client, 'image.png');
    assert.equal(saved.file, 'image.png', 'The saved name keeps the extension of the detected type.');
    assert.equal(saved.type, 'image/png');
    assert.equal(saved.width, saved.height, 'The 1:1 crop is applied.');
    assert.ok(saved.width > 0 && saved.width <= 200, `Saved ${saved.width}x${saved.height}.`);
    assert.deepEqual(errors, []);
  });

  test('names a pasted file without a name after its type, so PHP receives and saves it', async () => {
    const image = { ...(await createImage('unused.png', 50, 40)), name: '' };

    await focusWidget('upload-file');

    assert.equal(await paste([image]), true);

    await waitForEntryNames('upload-file', ['image.png']);
    await waitForValid('upload-file');
    await waitForPostedFileNames('multipart', 'Upload[file]', ['image.png']);

    const [saved] = await store('multipart');

    assert.deepEqual(saved, { client: 'image.png', file: 'image.png', type: 'image/png', width: 50, height: 40 });
    assert.deepEqual(errors, []);
  });

  test('shows chosen and seeded PDFs in the browser viewer and revokes the URL of a removed entry', async () => {
    const report = createPdf('report.pdf', 'Quarterly report');
    const kept = `${baseUrl}/kept.pdf${VIEWER}`;

    await openPdfPage();
    await waitForPdfFrames('upload-reports', [kept]);

    const [seededFrame] = await pdfFrames('upload-reports');

    assert.deepEqual(seededFrame, {
      height: '240',
      part: 'entry-pdf-preview',
      src: kept,
      tabindex: '-1',
      title: 'Vista previa del PDF',
      type: 'application/pdf',
    }, 'The seeded entry shows its URL with the configured height and the translated title.');

    await addFiles('upload-reports', [
      report,
      { name: 'fake.pdf', mimeType: 'text/plain', buffer: Buffer.from('not a PDF') },
    ]);
    await waitForEntries('upload-reports', 3);

    const url = await pdfUrl('upload-reports', 'report.pdf');

    assert.match(url, /^blob:/, 'The chosen PDF is shown from an object URL.');
    await waitForPdfFrames('upload-reports', [kept, `${url}${VIEWER}`]);
    assert.equal(await pdfUrl('upload-reports', 'fake.pdf'), null, 'A file named .pdf of another type is not shown.');
    assert.equal(await isLive(url), true);

    await page.evaluate(() => {
      const element = document.getElementById('upload-reports');

      element.removeEntries(element.currentEntries.find((entry) => entry.name === 'report.pdf'));
    });
    await waitForPdfFrames('upload-reports', [kept]);
    assert.equal(await isLive(url), false, 'Removing the entry revokes its URL.');

    await waitForPostedFiles('documents', 'Upload[reports][]', 2);

    const echo = await submit('documents');

    assert.deepEqual(echo.post.Upload, { reports: ['uploads/kept.pdf'] });
    assert.deepEqual(echo.files.Upload.name, { reports: ['fake.pdf'] });
    assert.deepEqual(errors.filter((error) => !error.endsWith(url)), []);
  });

  test('keeps the PDF viewer out of the tab order, between the remove button and the next control', async () => {
    await openPdfPage();
    await waitForPdfFrames('upload-reports', [`${baseUrl}/kept.pdf${VIEWER}`]);
    await addFiles('upload-contract', [createPdf('contract.pdf', 'Contract')]);
    await waitForEntries('upload-contract', 1);
    await waitForPdfFrames('upload-contract', [`${await pdfUrl('upload-contract', 'contract.pdf')}${VIEWER}`]);

    // Chromium reports `body` as the active element of the page while the focus is inside a PDF viewer.
    const focused = () => page.evaluate(() => {
      const host = document.activeElement;
      const inner = host.shadowRoot?.activeElement?.shadowRoot?.activeElement ?? host.shadowRoot?.activeElement;

      return [host.id || host.localName, inner?.getAttribute('part') ?? inner?.localName ?? null].join(' ');
    });
    const stops = [];

    await page.locator('file-pond#upload-contract [part~="entry-button"]').focus();

    for (const key of ['Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      stops.push(await focused());
    }

    assert.deepEqual(stops, [
      'contract-next ',
      'upload-contract entry-button',
      'upload-contract entry-list-item file-item',
      'upload-contract button',
      'documents-reset ',
      'upload-reports entry-button',
    ], 'Both viewers are skipped in both directions.');

    await page.locator('file-pond#upload-contract [part~="entry-button"]').press('Enter');
    await waitForEntries('upload-contract', 0);
    await waitForPdfFrames('upload-contract', []);

    const [frame] = await pdfFrames('upload-reports');

    assert.equal(frame.title, 'Vista previa del PDF', 'The frame keeps its accessible name.');
    assert.deepEqual(errors, []);
  });

  test('posts an encoded PDF and replaces its preview with the file chosen next in single mode', async () => {
    const first = createPdf('first.pdf', 'First');
    const second = createPdf('second.pdf', 'Second version');

    await openPdfPage();
    await chooseFiles('upload-contract', [first]);
    await waitForEntryNames('upload-contract', ['first.pdf']);

    const firstUrl = await pdfUrl('upload-contract', 'first.pdf');

    await waitForPdfFrames('upload-contract', [`${firstUrl}${VIEWER}`]);
    await chooseFiles('upload-contract', [second]);
    await waitForEntryNames('upload-contract', ['second.pdf']);

    const secondUrl = await pdfUrl('upload-contract', 'second.pdf');

    await waitForPdfFrames('upload-contract', [`${secondUrl}${VIEWER}`]);
    assert.notEqual(secondUrl, firstUrl);
    assert.equal(await isLive(firstUrl), false, 'The URL of the replaced file is revoked.');
    assert.equal(await isLive(secondUrl), true);

    await waitForValid('upload-contract');
    await page.waitForFunction(
      () => new FormData(document.getElementById('contract')).getAll('Upload[contract]').length === 1,
    );

    const echo = await submit('contract');
    const payload = JSON.parse(echo.post.Upload.contract);

    assert.deepEqual([payload.name, payload.type], ['second.pdf', 'application/pdf']);
    assert.deepEqual(Buffer.from(payload.data, 'base64'), second.buffer, 'The PDF posts unchanged.');
    assert.deepEqual(errors.filter((error) => !error.endsWith(firstUrl)), []);
  });

  test('restores the seeded preview on reset and revokes the URL of the new file', async () => {
    const kept = `${baseUrl}/kept.pdf${VIEWER}`;

    await openPdfPage();
    await addFiles('upload-reports', [createPdf('draft.pdf', 'Draft')]);
    await waitForEntries('upload-reports', 2);

    const url = await pdfUrl('upload-reports', 'draft.pdf');

    await waitForPdfFrames('upload-reports', [kept, `${url}${VIEWER}`]);
    await page.click('#documents-reset');
    await waitForEntryNames('upload-reports', ['kept.pdf']);
    await waitForPdfFrames('upload-reports', [kept]);
    assert.equal(await isLive(url), false, 'The reset revokes the URL of the new file.');
    assert.deepEqual(errors.filter((error) => !error.endsWith(url)), []);
  });

  test('leaves no object URL behind after destroy(), create() again and a removal from the page', async () => {
    const config = { encoded: true, noAttribution: true, pdfPreview: { height: 200, labels: { title: 'PDF' } } };

    await openPdfPage();
    await addFiles('upload-contract', [createPdf('a.pdf', 'A')]);
    await waitForEntries('upload-contract', 1);

    const first = await pdfUrl('upload-contract', 'a.pdf');

    await page.evaluate(() => window.yii2FilePond.destroy('upload-contract'));
    assert.equal(await isLive(first), false, 'destroy() revokes the URL.');

    await page.evaluate((options) => window.yii2FilePond.create('upload-contract', options), config);
    await addFiles('upload-contract', [createPdf('b.pdf', 'B')]);
    await waitForEntries('upload-contract', 1);

    const second = await pdfUrl('upload-contract', 'b.pdf');

    await waitForPdfFrames('upload-contract', [`${second}${VIEWER}`]);

    const moved = await page.evaluate(() => {
      const element = document.getElementById('upload-contract');

      document.body.append(element);

      return element.currentEntries[0].extensionState.PdfPreview.src;
    });

    assert.notEqual(moved, second, 'A moved element gives its entry a new URL.');
    assert.equal(await isLive(second), false, 'The URL of the disconnected element is revoked.');
    await waitForPdfFrames('upload-contract', [`${moved}${VIEWER}`]);

    await page.evaluate(() => document.getElementById('upload-contract').remove());
    assert.equal(await isLive(moved), false, 'Removing the element from the page revokes the URL.');
    assert.deepEqual(errors.filter((error) => ![first, second, moved].some((url) => error.endsWith(url))), []);
  });

  test('keeps the plain entry in a browser that cannot show PDF files inline', async () => {
    await page.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'pdfViewerEnabled', { configurable: true, get: () => false });
    });
    await openPdfPage();
    await addFiles('upload-reports', [createPdf('report.pdf', 'Report')]);
    await waitForEntries('upload-reports', 2);
    await page.waitForTimeout(300);

    assert.deepEqual(await pdfFrames('upload-reports'), [], 'No frame is rendered.');
    assert.equal(await pdfUrl('upload-reports', 'report.pdf'), null, 'No object URL is created.');
    assert.deepEqual(await entryNames('upload-reports'), ['report.pdf', 'kept.pdf'], 'Both entries are listed.');
    assert.deepEqual(errors, []);
  });

  test('keeps the plain entry when the Content Security Policy refuses blob: frames', async () => {
    const kept = `${baseUrl}/kept.pdf${VIEWER}`;

    await openPdfPage('?csp=1');
    await waitForPdfFrames('upload-reports', [kept]);
    await addFiles('upload-reports', [createPdf('report.pdf', 'Report')]);
    await waitForEntries('upload-reports', 2);
    await page.waitForFunction(
      () => document.getElementById('upload-reports').currentEntries
        .find((entry) => entry.name === 'report.pdf')?.extensionState.PdfPreview?.src === null,
    );
    await waitForPdfFrames('upload-reports', [kept]);
    await addFiles('upload-contract', [createPdf('contract.pdf', 'Contract')]);
    await waitForEntries('upload-contract', 1);
    await page.waitForTimeout(300);

    assert.deepEqual(await pdfFrames('upload-contract'), [], 'Later PDFs are not framed.');
    assert.equal(await pdfUrl('upload-contract', 'contract.pdf'), null);
    assert.equal(errors.length, 1, `Only the blocked frame is reported: ${errors.join(' | ')}.`);
    // Each engine words the console message of the refused frame its own way.
    assert.match(
      errors[0],
      ENGINE === 'firefox' ? /blocked the loading of a resource \(frame-src\) at blob:/ : /^Framing 'blob:.*frame-src/,
    );
  });
});
