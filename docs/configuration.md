# Configuration guide

`yii2\extensions\filepond\FilePond` extends `yii\widgets\InputWidget`, so `name`, `model`, `attribute`, and `options`
work as in any Yii2 input widget. Its typed properties configure FilePond 5 extensions; the
[API reference](https://yii2-framework.github.io/docs/extensions/filepond/reference/) documents each property from the
PHPDoc in `src/`.

## Rendered markup

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(['name' => 'attachment']);
```

```html
<file-pond class="filepond">
<input id="w0" name="attachment" type="file">
</file-pond>
```

The widget wraps a native file input in a `<file-pond>` element, registers `FilePondAsset`, and calls
`yii2FilePond.create("w0", {...})` at `View::POS_END`. When FilePond upgrades the element, it moves the input's `id`,
`name`, `required`, and `accept` attributes to `<file-pond>` and removes the input, so `<label for="w0">` and
`document.getElementById('w0')` target the `<file-pond>` element.

`options` renders on `<file-pond>`: `id` sets the input id, `class` is added to `filepond` (`form-control` is dropped,
because the input it styles is removed), and other attributes are copied as given. `disabled` and `form` also render on
the input, so the input is disabled, or posts with the named form, before FilePond upgrades the element and without
JavaScript. Set the file name, multiple selection, and required state with `name`, `multiple`, and `required`; `name`,
`multiple`, `placeholder`, `required`, and `value` keys in `options` are ignored.

## Property reference

| Property            | Type                         | Default | FilePond 5                                               |
| ------------------- | ---------------------------- | ------- | -------------------------------------------------------- |
| `acceptedFileTypes` | `list<string>`               | `[]`    | `accept` attribute and `FileMimeTypeValidator` `accept`  |
| `crop`              | `bool`                       | `false` | Package `CropperTransform` extension (Cropper.js editor) |
| `cropAspectRatio`   | `string\|null`               | `null`  | Initial editor ratio in `width:height` format            |
| `cropInputName`     | `string\|null`               | `null`  | Name of the hidden crop input in multipart mode          |
| `cropper`           | `array<string, mixed>`       | `[]`    | Editor presets, labels, and Cropper.js options           |
| `encoded`           | `bool`                       | `false` | `DataURLStore`; one JSON payload per file                |
| `entries`           | `list<array>`                | `[]`    | Seeded entries, such as stored files on update forms     |
| `extensions`        | `array<string, mixed>`       | `[]`    | Extension options keyed by name, merged last             |
| `imageResolution`   | `array<string, mixed>`       | `[]`    | `MediaResolutionValidator` options                       |
| `imageTransform`    | `array<string, mixed>`       | `[]`    | `ImageBitmapTransform` options                           |
| `locale`            | `array<string, mixed>`       | `[]`    | Locale strings merged last                               |
| `maxFiles`          | `int\|null`                  | `null`  | `ListCountValidator` `maxFiles`                          |
| `maxFileSize`       | `int\|string\|null`          | `null`  | `FileSizeValidator` `maxSize`                            |
| `maxTotalFileSize`  | `int\|string\|null`          | `null`  | `ListSizeValidator` `maxListSize`, total of the list     |
| `minFiles`          | `int\|null`                  | `null`  | `ListCountValidator` `minFiles`                          |
| `minFileSize`       | `int\|string\|null`          | `null`  | `FileSizeValidator` `minSize`                            |
| `multiple`          | `bool`                       | `false` | `multiple` attribute; the input name receives `[]`       |
| `noAttribution`     | `bool`                       | `false` | Hides the FilePond attribution link                      |
| `rename`            | `array<string, mixed>\|null` | `null`  | `FileNameTransform` options                              |
| `required`          | `bool`                       | `false` | `required` attribute                                     |
| `workersUrl`        | `string\|null`               | `null`  | `workersURL`; `null` keeps `blob:` workers               |

Sizes accept bytes or FilePond size strings such as `'500KB'` or `'2MB'`. FilePond reads `KB`, `MB`, and `GB` as decimal
units, so `'2MB'` is 2,000,000 bytes; `'2MiB'` is 2,097,152 bytes.

A validator or transform is installed only when its property is set: `null` limits, empty arrays, and a `null` `rename`
omit it. FilePond's default extensions, which include `FileMimeTypeValidator` and `FileExtensionValidator` reading the
`accept` attribute, are always present.

`minFiles` and `maxFiles` count kept entries and new files. `minFiles` applies from the start: a list with fewer
entries, including an empty list the user never touched, blocks form submission even without `required`.

`imageTransform` re-encodes every image in the browser before it is posted, for example
`['width' => 1600, 'type' => 'image/webp']`, so the server no longer receives the original file or its EXIF data. When
the output type differs from the source type, the posted name takes the extension of the output type: `photo.png`
becomes `photo.webp`, and JPEG output takes `.jpg`. `imageResolution` rejects images outside `minWidth`, `maxWidth`,
`minHeight`, `maxHeight`, `minResolution`, `maxResolution`, `minAspectRatio`, or `maxAspectRatio`. `rename` takes
`FileNameTransform` options such as `sanitizeName` or `renameEntry` callbacks; `[]` enables the transform with
FilePond's defaults.

## Submission modes

By default the form posts regular multipart uploads. Add `enctype="multipart/form-data"` to the form and read the files
with `yii\web\UploadedFile`. A `multiple` input posts one upload per entry under `name[]`.

With `encoded`, each new file is posted as a JSON string under the input name instead:

```json
{ "name": "photo.png", "type": "image/png", "data": "<base64 content>", "metadata": {} }
```

`metadata` holds `crop` only when the file was cropped. Decode the payloads with `EncodedFile::fromInput()` and validate
them with `EncodedFileValidator`. The form needs no multipart encoding in this mode, but the request grows by about one
third of the file size.

In encoded mode the widget keeps one `<input type="hidden">` per posted value, payloads and kept values alike, right
after the `<file-pond>` element, in list order. Only new files are encoded; a kept value is posted as given, also when
it starts with `data:`. Each input carries the input name, the element's `form` attribute and its `disabled` state, and
`destroy()` removes them. The disabled state applies as soon as the `disabled` attribute changes, so disabling the
element right before `form.requestSubmit()`, `form.submit()` or a serializer leaves its values out; a changed name or
`form` attribute applies on the next microtask. The element itself posts nothing, so every value is posted once, and
serializers that read only `input`, `select` and `textarea` fields see the values too: ActiveForm AJAX validation
(`enableAjaxValidation`) sends them with the rest of the form, see [encoded mode](uploads.md#encoded-mode) for the
client script it needs. In multipart mode the files are posted by the element and AJAX validation cannot send them.

Both modes produce `EncodedFile` objects on the server, so `ImageCropper` and `FileSaver` handle either mode; see the
[upload guide](uploads.md).

## Crop editor

`crop` adds an edit button to the image preview of each raster image. It opens a native `<dialog>` with a Cropper.js 2
canvas, aspect ratio presets, zoom, and reset. The file itself is never changed in the browser: the editor stores a crop
state in source image pixels,

```json
{ "rect": { "x": 50, "y": 0, "width": 300, "height": 300 }, "aspectRatio": 1 }
```

where `aspectRatio` is the active preset as width divided by height, or `null` for a free selection. Reopening the
editor restores the rectangle and its preset. With a fixed preset, a selection that extends past the image, for example
after zooming out, yields the largest rectangle with the preset ratio inside the image, centered on the overlap.

- In multipart mode the widget renders a hidden input whose value is a JSON array of `{name, size, crop}` objects, one
  per posted file in list order, which is the upload order, with the name and size of the posted file and `crop` set to
  `null` for a file that was not cropped. Kept entries are not listed, and the value stays empty while no file is
  cropped. The value always describes the files the element posts at that moment: FilePond updates its posted list up to
  16 ms after the entries change, so a submission right after a change, such as two reorders in one script, posts the
  previous list, and the field lists that list with the current crop of each of its files, also of a file whose entry
  was just removed. Its name derives from the input name: `avatar` becomes `avatar_crop` and `Upload[avatar]` becomes
  `Upload[avatar_crop]` (also for `multiple` inputs). Set `cropInputName` to choose another name, for example a model
  attribute: `Html::getInputName($model, 'avatarCrop')`. `EncodedFile::fromUploadedFiles()` pairs the objects with the
  uploads by position, because PHP may change client names, and throws `InvalidArgumentException` when their number, or
  the size at a position, does not match. A string `form` in `options` is rendered on this input as well, so a widget
  placed outside its `<form>` and associated with it by `'options' => ['form' => 'upload-form']` posts the crop with the
  files.
- In encoded mode the crop state travels in the payload's `metadata.crop`, and no hidden input is rendered.

`ImageCropper` applies the rectangle on the server.

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'banner',
        'acceptedFileTypes' => ['image/jpeg', 'image/png', 'image/webp'],
        'crop' => true,
        'cropAspectRatio' => '16:9',
        'cropper' => [
            'aspectRatios' => ['16:9', '4:3', 'free'],
            'labels' => ['apply' => 'Crop'],
        ],
    ],
);
```

`cropAspectRatio` sets the initial preset; it does not remove the other preset buttons. For a fixed square selection,
combine `'cropAspectRatio' => '1:1'` with `'cropper' => ['aspectRatios' => ['1:1']]`. `cropper` accepts:

- `aspectRatios`: preset buttons as `width:height` strings, or `free` for a free selection; defaults to
  `['free', '1:1', '16:9', '4:3', '3:2']`.
- `labels`: texts replacing the translated `title`, `apply`, `cancel`, `reset`, `zoomIn`, `zoomOut`, and `free`.
- `options`: options passed to the Cropper.js constructor, such as `template` or `container`.

`cropAspectRatio` must be a `width:height` pair of positive numbers. Setting `cropAspectRatio` or `cropper` without
`crop` throws `InvalidConfigException` from `init()`.

The editor does not open for SVG files. When `imageTransform` is also configured, the editor shows the transformed image
and the rectangle refers to the posted, transformed file.

## Seeded entries

`entries` lists files shown when the widget loads, for example the stored avatar on an update form:

```php
'entries' => [
    [
        'name' => 'avatar.png',
        'size' => 48213,
        'type' => 'image/png',
        'poster' => '/uploads/avatars/user-42.png',
        'value' => 'user-42.png',
    ],
],
```

- `name`, `size`, and `type` describe the file in the list.
- `poster` is the image URL shown in the preview. A relative URL or a Yii alias is converted to an absolute URL with
  `Url::to($poster, true)` against the host root. A URL with a scheme, such as `https:` or a `data:` URI, and a
  protocol-relative URL are used as given.
- `value` is the string the form posts for the entry while it stays in the list, in place of a file. Without `value`,
  the entry posts nothing and does not satisfy `required`.

Kept files therefore arrive as plain strings in `$_POST` next to the new uploads (multipart) or the JSON payloads
(encoded). Treat them as untrusted: compare each with the identifiers of the record the user is authorized to edit, and
never use one as a path. See [update forms](uploads.md#update-forms-and-kept-files).

In single-file mode a file the user chooses or drops replaces the entry in the list, seeded or new, as in FilePond 4,
together with its crop; the replaced kept value is no longer posted. A `multiple` widget keeps FilePond 5's behavior.

Resetting the form, with a reset button or `form.reset()`, lists the seeded entries again and removes new files and
their crops, so the kept values post as on load. The entries return in a task queued after the reset, not before
`form.reset()` returns. A widget without seeded entries is emptied.

## Extension options

`extensions` passes options to any supported FilePond extension, merged last over the options derived from the typed
properties. Supported names: `FileExtensionValidator`, `FileMimeTypeValidator`, `FileNameTransform`,
`FileSizeValidator`, `ImageBitmapTransform`, `ListCountValidator`, `ListSizeValidator`, and `MediaResolutionValidator`.
Naming an extension installs it, even when no typed property would. Any other name makes `yii2FilePond.create()` throw
an `Error` in the browser. Write JavaScript callbacks as `yii\web\JsExpression`:

```php
use yii\web\JsExpression;
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'report',
        'extensions' => [
            'FileExtensionValidator' => ['accept' => ['.pdf', '.docx']],
            'FileNameTransform' => [
                'renameEntry' => new JsExpression('(entry, { extension }) => `report-${Date.now()}${extension}`'),
            ],
        ],
    ],
);
```

`renameEntry` receives the entry and its `basename` and `extension`, which includes the leading dot. Options of an
extension that a typed property also sets are merged key by key, so
`'extensions' => ['FileSizeValidator' => ['minSize' => '1KB']]` keeps the `maxSize` derived from `maxFileSize`.

## Locale

The widget builds the FilePond locale in two layers, the second overriding the first:

1. The bundled FilePond 5 locale closest to `Yii::$app->language`. The language matches by its primary subtag,
   case-insensitively and with `_` read as `-`: `es`, `es-ES`, and `es-AR` load `es-es`; `pt-BR` loads `pt-pt`; `zh-TW`
   loads `zh-cn`; `ru` loads `ru-ru`; `hy-AM` loads `hy-am`. Other languages load `en-gb`. The locales ship as PHP files
   in `src/i18n/locale/`: the 25 upstream FilePond locales, plus complete Russian (`ru-ru`) and Armenian (`hy-am`)
   locales maintained by the package.
2. The `locale` property, keyed by FilePond locale key:

```php
use yii2\extensions\filepond\FilePond;

echo FilePond::widget(
    [
        'name' => 'photos',
        'multiple' => true,
        'locale' => ['descriptionBrowseDrop' => 'Drop your photos here, or [browse]'],
    ],
);
```

The keys and placeholders, such as `{{maxSize}}`, follow the bundled locale files. Brackets mark the browse link.
Template strings, such as `validationInvalidEmpty`, and unit maps, such as `unitFiles` with its `1` and `else` entries,
are replaced as a whole.

The `yii.filepond` message category translates only the crop editor labels and the `EncodedFileValidator` message, not
FilePond texts. To override FilePond texts for the whole application, set `locale` through the DI container, for example
in the application bootstrap:

```php
use yii2\extensions\filepond\FilePond;

Yii::$container->set(FilePond::class, ['locale' => ['descriptionBrowseDrop' => 'Drop files here, or [browse]']]);
```

A `locale` passed to a single widget replaces the container value as a whole, so repeat the application-wide keys there.

`yii2\extensions\filepond\i18n\FilePondLocale::load($language)` returns the bundled locale the widget would use, and
`FilePondLocale::resolve($language)` returns its code, for example to build overrides from the bundled texts.

## Styling

FilePond 5 renders inside the shadow DOM of `<file-pond>`, so page CSS reaches it only through CSS custom properties on
the host and `::part()` selectors. The package stylesheet themes the host with Bootstrap 5 variables when the page
defines them, and with standalone fallbacks otherwise:

- `--default-accent-color`, `--default-background-color`, `--default-border`, `--default-border-radius`, and
  `--default-color` read `--bs-primary`, `--bs-secondary-bg`, `--bs-border-width`, `--bs-border-color`,
  `--bs-border-radius-lg`, and `--bs-body-color`. FilePond derives its other colors from `Canvas` and `CanvasText`, so
  the element follows the page's `color-scheme`; `[data-bs-theme="dark"]` selects the dark scheme without Bootstrap.
- `is-invalid` and `is-valid` on the host, and `.was-validated file-pond:invalid` or `:valid`, color the border with
  `--bs-form-invalid-border-color` or `--bs-form-valid-border-color`. Because the input is removed, an active form with
  `validationStateOn` set to `input` adds its error class to `<file-pond>`; Bootstrap 5 forms use `is-invalid`.

Override any property on the host, or style internal parts:

```css
file-pond.filepond {
  --default-accent-color: #6f42c1;
  --default-border-radius: 0.25rem;
}

file-pond.filepond::part(entry) {
  border-radius: 0.25rem;
}
```

Part names include `frame-element`, `entry-list`, `entry`, `entry-info`, `entry-button`, `media-button-edit`, and
`attribution-link`.

The crop dialog is outside the shadow DOM. Its colors use custom properties prefixed with `--yii2-filepond-cropper-`
(`accent`, `background`, `border`, `canvas`, `control`, `control-active`, `foreground`, and `radius`), read Bootstrap
variables when present, and follow `[data-bs-theme]` or `prefers-color-scheme`.

## Attribution

FilePond shows a "powered by" attribution link. `noAttribution` set to `true` hides it.

## JavaScript runtime

The bundle adds one global, `window.yii2FilePond`:

- `create(id, config)` configures the `<file-pond>` element of the input `id`, replacing an existing instance with the
  same id, and returns the element. The widget calls it with the configuration built in PHP.
- `get(id)` returns the `<file-pond>` element, or `null`.
- `destroy(id)` removes the element, restores its original file input, and returns whether an instance existed. For an
  element inserted after the first `create()`, for example by PJAX with the id of an earlier element, the input is
  rebuilt from the element's own `id`, `name`, `accept`, `required`, `disabled` and `multiple` state. The element's own
  attributes, such as `class`, `form`, `style`, `data-*` and `aria-*`, are kept for the element that a later
  `create(id, config)` builds; this also applies when `create()` replaces an instance.

The element exposes FilePond's own API, such as `currentEntries`, and dispatches DOM events such as `change` and
`entrieschange`; see [the JavaScript example](examples.md#accessing-the-element-from-javascript).

[Back to documentation](../README.md#documentation)
