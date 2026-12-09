# Usage examples

Each example is a standalone PHP snippet that echoes its output, so the documentation site renders it as a live demo.
Snippets under the same `##` heading share their imports and variables.

For a complete application form with request loading, validation, cropping, and storage, use the
[upload guide](uploads.md). The [configuration guide](configuration.md) lists every property.

## Plain input

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(['name' => 'attachment']);
```

The widget renders `<file-pond class="filepond">` around `<input id="w0" name="attachment" type="file">` and creates the
FilePond instance at the end of the page. Inside a form with `enctype="multipart/form-data"`, the file is posted as a
regular upload.

## Avatar with the crop editor

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'avatar',
        'acceptedFileTypes' => ['image/jpeg', 'image/png', 'image/webp'],
        'crop' => true,
        'cropAspectRatio' => '1:1',
        'cropper' => ['aspectRatios' => ['1:1']],
        'maxFileSize' => '2MB',
    ],
);
```

The edit button of the image preview opens the Cropper.js editor with a single square preset. Its rotate and flip
buttons turn and mirror the image while the selection stays square. The image is posted unchanged, and the crop state,
the rectangle plus any rotation and flips, is posted in the hidden `avatar_crop` input as JSON; the server applies it
with `ImageCropper`, as shown in [multipart upload with crop](#multipart-upload-with-crop). Add
`'cropRotateFlip' => false` to offer the square crop without rotate and flip buttons.

In an active form, pass the same options without `name` to the field:
`$form->field($model, 'avatar')->widget(FilePond::class, [...])`. The crop input is then named after the attribute, such
as `AvatarForm[avatar_crop]`, or by `cropInputName`.

## Encoded gallery

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'gallery',
        'acceptedFileTypes' => ['image/jpeg', 'image/png', 'image/webp'],
        'crop' => true,
        'encoded' => true,
        'maxFiles' => 3,
        'multiple' => true,
    ],
);
```

With `encoded`, each file is posted under `gallery[]` as a JSON string, `{name, type, data, metadata}`, with the base64
content in `data` and the crop in `metadata.crop`. No crop input is rendered, and the form needs no multipart encoding.

## Update form with a stored file

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'logo',
        'entries' => [
            [
                'name' => 'logo.svg',
                'size' => 2048,
                'type' => 'image/svg+xml',
                // The URL of the stored image; a relative URL such as `/uploads/logo.svg` is made absolute.
                'poster' => 'https://www.yiiframework.com/image/design/logo/yii3_full_for_light.svg',
                'value' => 'logo.svg',
            ],
        ],
    ],
);
```

The stored file is listed with its poster image. While it stays in the list, the form posts its `value`, `logo.svg`, as
a plain string in place of a file. In single-file mode a file the user chooses, drops, or pastes replaces the kept file.
Authorize kept values on the server; see [update forms](uploads.md#update-forms-and-kept-files).

## Multiple files with limits

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'documents',
        'acceptedFileTypes' => ['application/pdf', 'image/png', 'image/jpeg'],
        'maxFiles' => 5,
        'maxFileSize' => '10MB',
        'minFiles' => 1,
        'multiple' => true,
        'noAttribution' => true,
        'required' => true,
    ],
);
```

With `multiple`, the input name receives the `[]` suffix (`documents[]`, or `Model[documents][]` for an active field).
`required` blocks form submission while the list is empty, and `minFiles` while it holds fewer entries, also before the
user adds a file. FilePond marks files outside the type, size, or count limits as invalid. Server validation must repeat
these limits.

## Multiple documents with PDF previews

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'documents',
        'acceptedFileTypes' => ['application/pdf'],
        'maxFiles' => 5,
        'maxTotalFileSize' => '20MB',
        'multiple' => true,
        'pdfPreview' => true,
        'pdfPreviewHeight' => 400,
    ],
);
```

Each chosen PDF opens in the browser's built-in viewer inside its entry, 400 pixels tall, from an object URL of the
local file that is revoked when the entry goes away. Browsers without an inline PDF viewer, such as mobile browsers,
list the plain entry. To preview a stored document on an update form, give its seeded entry a `pdf` URL; see
[PDF preview](configuration.md#pdf-preview), which also lists the Content Security Policy the frame needs.

## Screenshots pasted from the clipboard

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'screenshots',
        'acceptedFileTypes' => ['image/png', 'image/jpeg', 'image/webp'],
        'locale' => ['descriptionBrowseDrop' => 'Drop or paste screenshots here, or [browse]'],
        'maxFiles' => 5,
        'multiple' => true,
    ],
);
```

Pasting is on by default: click the widget, or move to its browse button with Tab, and press Ctrl+V (Cmd+V on macOS) to
add the image on the clipboard, which Chromium and Firefox name `image.png`. Only the focused widget receives it, and
text pasted into other fields is not affected. The `locale` override tells the user, because the bundled drop label does
not mention pasting. Add `'paste' => false` to turn it off; see [pasting files](configuration.md#pasting-files).

## Image transform and resolution

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'cover',
        'acceptedFileTypes' => ['image/jpeg', 'image/png', 'image/webp'],
        'imageResolution' => ['minWidth' => 800, 'minHeight' => 450],
        'imageTransform' => ['width' => 1600, 'height' => 900, 'type' => 'image/webp', 'compression' => 0.85],
    ],
);
```

`imageResolution` rejects images smaller than 800x450 pixels. `imageTransform` resizes every image to fit within
1600x900 pixels and re-encodes it as WebP in the browser, so the server receives the transformed file instead of the
original.

## Extension options and callbacks

```php
use yii\web\JsExpression;
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'report',
        'locale' => ['descriptionBrowseDrop' => 'Drop the report here, or [browse]'],
        'maxFileSize' => '5MB',
        'extensions' => [
            'FileExtensionValidator' => ['accept' => ['.pdf', '.docx']],
            'FileNameTransform' => [
                'renameEntry' => new JsExpression('(entry, { extension }) => `report-${Date.now()}${extension}`'),
            ],
            'FileSizeValidator' => ['minSize' => '1KB'],
        ],
    ],
);
```

`extensions` merges options into the extensions the typed properties configure, here keeping the `maxSize` of
`maxFileSize`, and installs the extensions it names. Any `JsExpression` is emitted as raw JavaScript. `locale` replaces
individual interface strings.

## Accessing the element from JavaScript

The runtime keeps one `<file-pond>` element per input id:

```js
const pond = yii2FilePond.get("avatarform-avatar");

pond.addEventListener("change", () => {
  console.log(pond.currentEntries.length);
});

yii2FilePond.destroy("avatarform-avatar");
```

`destroy()` restores the original file input; `yii2FilePond.create(id, config)` configures a new instance.

## Using the bundle without the widget

A view that builds its file inputs in the browser, for example rows added to a dynamic form, needs the bundle but no
rendered widget. Register `FilePondAsset` in the view and call the runtime after adding each input. This demo adds one
row with a 5 MB limit:

```php
use yii\helpers\Html;
use yii\web\View;
use yii2\extensions\filepond\asset\FilePondAsset;

FilePondAsset::register($this);

echo Html::tag('div', '', ['id' => 'attachments']);

$this->registerJs(
    <<<'JS'
    const input = document.createElement("input");

    input.type = "file";
    input.id = "attachment-3";
    input.name = "attachments[]";
    document.querySelector("#attachments").append(input);

    yii2FilePond.create(input.id, { extensions: { FileSizeValidator: { maxSize: "5MB" } } });
    JS,
    View::POS_END,
);
```

`create()` wraps a bare file input in a `<file-pond class="filepond">` element. Its configuration is the object the
widget renders: `extensions`, `cropper`, `pdfPreview`, `encoded`, `entries`, `locale`, `noAttribution`, `paste` and
`workersUrl`. The widget fills `locale`, the editor labels, and the PDF preview title from the application language; a
direct call gets the English defaults unless it passes them. Pasting is on unless `paste` is `false`, as in the widget.
Copy the configuration from a rendered widget when the inputs must match one.

In multipart mode with `crop`, the rendered configuration names the widget's own hidden crop input in `cropper.inputId`.
Add a hidden input for each new row, named like the row's file input with the `_crop` suffix, and set its id as that
row's `cropper.inputId`; rows that keep the copied id write their crops into the same field, and `create()` throws when
the named input does not exist. Encoded mode has no crop field (`inputId` is `null`).

## Multipart upload with crop

In a controller, the uploads come from `UploadedFile::getInstances()` and the crop field from the request. This snippet
builds both by hand, so it runs without a browser:

```php
use yii\base\Model;
use yii\web\UploadedFile;
use yii2\extensions\filepond\file\{EncodedFile, FileSaver, ImageCropper};

final class PhotoUploadForm extends Model
{
    public mixed $photos = null;
    public string|null $photosCrop = null;

    public function rules(): array
    {
        return [
            [
                ['photos'],
                'image',
                'extensions' => ['png', 'jpg', 'jpeg', 'webp'],
                'mimeTypes' => ['image/png', 'image/jpeg', 'image/webp'],
                'maxFiles' => 3,
                'maxSize' => 2_000_000,
            ],
            [['photosCrop'], 'string'],
        ];
    }
}

// A 400x300 PNG image uploaded with the square selected in the editor.
$tempName = tempnam(sys_get_temp_dir(), 'upload');
imagepng(imagecreatetruecolor(400, 300), $tempName);
$size = filesize($tempName);

$model = new PhotoUploadForm(
    [
        // `UploadedFile::getInstances($model, 'photos')` in a controller.
        'photos' => [
            new UploadedFile(
                ['name' => 'photo.png', 'tempName' => $tempName, 'type' => 'image/png', 'size' => $size, 'error' => 0],
            ),
        ],
        // The hidden `PhotoUploadForm[photos_crop]` input, or the attribute named by `cropInputName`.
        'photosCrop' => json_encode(
            [
                [
                    'name' => 'photo.png',
                    'size' => $size,
                    'crop' => ['rect' => ['x' => 50, 'y' => 0, 'width' => 300, 'height' => 300], 'aspectRatio' => 1],
                ],
            ],
        ),
    ],
);

// Limits for this 400x300 demo image; applications need their own measured processing budget.
$cropper = new ImageCropper(maxPixels: 1_048_576, maxDimension: 2048, maxInputBytes: 2_000_000, quality: 85);
$saver = new FileSaver('@runtime/uploads/photos');

if ($model->validate()) {
    try {
        foreach (EncodedFile::fromUploadedFiles($model->photos, $model->photosCrop) as $file) {
            $path = $saver->save($cropper->crop($file));

            [$width, $height] = getimagesize($path);

            echo basename($path), " ({$width}x{$height})";
        }
    } catch (InvalidArgumentException|RuntimeException $exception) {
        Yii::error($exception, __METHOD__);
        $model->addError('photos', 'The photos could not be processed or stored.');
    }
}
```

`EncodedFile::fromUploadedFiles()` reads each upload and attaches the crop listed at the same position in the crop
input, so the saved `photo.png` is 300x300 pixels. Uploads whose crop is `null` are saved unchanged. Configure the three
positive `ImageCropper` limits from the application's measured processing budget; see
[image processing limits](uploads.md#image-processing-limits).

## Encoded uploads with kept files

```php
use yii\base\Model;
use yii\helpers\Html;
use yii2\extensions\filepond\file\EncodedFile;
use yii2\extensions\filepond\validator\EncodedFileValidator;

final class GalleryForm extends Model
{
    public mixed $photos = null;

    public function rules(): array
    {
        return [
            [
                ['photos'],
                EncodedFileValidator::class,
                'allowValues' => true,
                'extensions' => ['png', 'jpg', 'jpeg', 'webp'],
                'mimeTypes' => ['image/png', 'image/jpeg', 'image/webp'],
                'maxFiles' => 3,
                'maxSize' => 2_000_000,
            ],
        ];
    }
}

// A kept seeded entry posts its `value`; a new file posts its JSON payload (here a 1x1 PNG image).
$model = new GalleryForm(
    [
        'photos' => [
            'beach.png',
            json_encode(
                [
                    'name' => 'sunset.png',
                    'type' => 'image/png',
                    'data' => 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
                    'metadata' => [],
                ],
            ),
        ],
    ],
);

// Identifiers stored on the record the user is authorized to edit, never taken from the request.
$stored = ['beach.png', 'forest.png'];

if ($model->validate()) {
    ['files' => $files, 'values' => $kept] = EncodedFile::partition($model->photos);

    if (array_diff($kept, $stored) !== []) {
        $model->addError('photos', 'The gallery contains an unknown photo.');
    } else {
        echo count($files), ' new file, kept: ', implode(', ', $kept);
    }
}

echo Html::errorSummary($model);
```

With `allowValues`, kept values count toward `maxFiles` and satisfy a required attribute, and only the payloads are
decoded and validated. The validator checks the MIME type of the decoded bytes with `finfo`, so a renamed file is
rejected. `extensions` checks the client file name while `FileSaver` derives the stored extension from the content, so
`mimeTypes` decides what reaches the disk. Avoid `image/*` for files stored beneath the web root: it also accepts SVG,
which can carry scripts that run on your origin.

## Storing every submitted file

```php
use yii2\extensions\filepond\file\{EncodedFile, FileSaver};

$pdf = base64_encode("%PDF-1.7\n%%EOF\n");

$documents = [
    json_encode(['name' => 'invoice.pdf', 'type' => 'application/pdf', 'data' => $pdf]),
    json_encode(['name' => 'invoice.pdf', 'type' => 'application/pdf', 'data' => $pdf]),
];

$paths = (new FileSaver('@runtime/uploads/documents'))->saveAll(EncodedFile::fromInput($documents), 'order-42');

echo implode(', ', array_map(basename(...), $paths));
```

With a base name, the first file keeps it and the following ones receive a numeric suffix (`order-42.pdf`,
`order-42-1.pdf`). `saveAll()` accepts the result of `EncodedFile::fromUploadedFiles()` the same way. Validate the files
before saving them, and store uploads outside the web root unless they must be served directly.

[Back to documentation](../README.md#documentation)
