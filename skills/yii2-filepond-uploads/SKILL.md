---
name: yii2-filepond-uploads
description: Add or change FilePond 5 upload inputs, Cropper.js crop editing, and server validation, cropping and storage of multipart or encoded uploads in Yii2 applications using yii2-extensions/filepond. Not for UploadedFile handling without the FilePond widget, FilePond server process endpoints (the package provides none), or other FilePond wrappers.
license: BSD-3-Clause
metadata:
  guide: https://yii2-framework.github.io/docs/extensions/filepond/
---

# Compose FilePond uploads in Yii2

Use `yii2\extensions\filepond` for the widget and its server helpers. Match the application's installed package revision
and form conventions. This revision supports Yii2 `2.0.56` and `22.x`, and requires PHP 8.4 or later with `fileinfo`.
Adding this skill does not install the package. Releases before `0.3.0` use FilePond 4 with plugin flags such as
`allowImageEdit`; this skill describes `0.3.0` and later, so check the installed revision first and use its own guides
and `UPGRADE.md` for older or newer releases.

## Read the relevant guide

In a root package checkout, use `composer show --self --format=json` for metadata. For installed dependencies, resolve
the real path and read the configured vendor directory's `composer/installed.php` (`versions[<package>]`):
`install_path`, `pretty_version` and Composer's selected `reference`. Do not blindly prefer `source.reference` over
`dist.reference`. For any live package checkout, including a symlinked path install, inspect its current `HEAD` and
files even when clean; report metadata mismatches and let the actual files govern. Uncommitted changes have no matching
SHA. Otherwise use the selected reference or a verified matching tag only after establishing its source provenance.
Compare `composer.lock`; it may differ from the inspected installation. Identify a lock-only state when no package files
are installed, and resolve dependencies separately. Use hosted pages, catalogs or snapshots only when their source
revision matches.

Prefer matching supplied Markdown or checkout `docs/`. Otherwise fetch the pages below after checking their revision, or
the corresponding files at the resolved reference in <https://github.com/yii2-extensions/filepond>. If guides are
unavailable or offline, inspect local source/PHPDoc and the changelog, and report the gap.

- Requirements, browser support, translations, and Content Security Policy:
  <https://yii2-framework.github.io/docs/extensions/filepond/installation/index.md>.
- Property reference, extensions, locale, styling, and the crop editor:
  <https://yii2-framework.github.io/docs/extensions/filepond/configuration/index.md>.
- Request loading, multipart and encoded submission, validation, cropping, and storage:
  <https://yii2-framework.github.io/docs/extensions/filepond/uploads/index.md>.
- Widget recipes and individual helper demos:
  <https://yii2-framework.github.io/docs/extensions/filepond/examples/index.md>.

Read only the pages relevant to the requested change. For an exact property, enum mapping, helper signature, or
exception, inspect the relevant type/member and its PHPDoc in the resolved package files. Use
<https://yii2-framework.github.io/docs/llms.txt> only when the needed page is unknown. Do not infer a signature from
another FilePond wrapper or copy a full API catalogue into the task.

## Install and serve the assets

`composer require yii2-extensions/filepond` is the whole installation: `asset\FilePondAsset` publishes the prebuilt
bundle in `src/asset/dist` (FilePond 5, its extensions, Cropper.js, and the runtime). Do not add Foxy, npm packages, or
an `@npm` alias for this package. FilePond 5 needs a current browser (about Chrome 110, Firefox 115, Safari 16.4). Under
a Content Security Policy it needs `worker-src blob:`, or `workersUrl` pointing at the published `workers` directory,
`img-src blob:` for previews and the crop editor, and, with `pdfPreview`, `frame-src blob:` plus the origin of seeded
`pdf` URLs. Keep npm only for FilePond package development.

## Choose the widget and its options

- Use `FilePond::widget(['name' => ...])` for a plain input, or the application's active field with `FilePond::class`.
  Let the active field derive the model input name; `multiple` adds the `[]` suffix. The widget renders `<file-pond>`
  around the input, and FilePond moves the input's `id` and `name` to it; `options['class']` goes on `<file-pond>`.
- Typed properties install FilePond 5 extensions only when set: `acceptedFileTypes`, `minFileSize`/`maxFileSize`,
  `minFiles`/`maxFiles` (kept entries count; `minFiles` blocks submission of an untouched empty list even without
  `required`), `maxTotalFileSize`, `rename`, `imageTransform`, and `imageResolution`. `extensions` passes options keyed
  by a supported extension name, merged last; JavaScript callbacks use `yii\web\JsExpression`. An unsupported name
  throws in the browser, not in PHP.
- `crop` enables the Cropper.js editor, opened from the edit button of an image preview; `cropAspectRatio` sets the
  initial preset and `cropper` the presets, labels, and Cropper.js options. Both require `crop`. The editor offers
  rotate left/right and flip horizontal/vertical buttons unless `cropRotateFlip` is `false`. It only records a crop
  state, `{rect, aspectRatio}` plus `rotate`, `flipX`, and `flipY` after a rotation or flip; the server crops with
  `file\ImageCropper`. `imageTransform` re-encodes every image in the browser, so the server then receives the
  transformed file without its original EXIF data; a changed format also changes the extension of the posted name
  (`photo.png` to `photo.webp`), so list the output format in the server rule.
- `locale` overrides FilePond 5 locale keys, for example `descriptionBrowseDrop`, over the bundled locale that follows
  `Yii::$app->language` (25 upstream locales plus `ru-ru` and `hy-am`, `en-gb` otherwise). The `yii.filepond` category
  does not translate FilePond texts; set app-wide overrides with
  `Yii::$container->set(FilePond::class, ['locale' => [...]])`. Style through CSS custom properties and `::part()` on
  `<file-pond>`, not FilePond 4 `.filepond--*` classes.
- `entries` seeds stored files as `{name, size, type, poster, pdf, value}`. A relative `poster` or `pdf` URL is made
  absolute; a URL with a scheme, including a `data:` URI, is used as given. `value` is posted as a plain string while
  the entry stays in the list. In single-file mode a file the user chooses, drops, or pastes replaces the kept entry; a
  form reset restores it.
- `paste` (default `true`) adds files pasted with Ctrl+V or Cmd+V while the widget has the keyboard focus, after a click
  on it or its label or Tab to its buttons. Pasted files follow the validation, crop, `maxFiles` and single-file rules
  of chosen files; a nameless file is named after its type (`image.png`). `false` installs no paste listener.
- `pdfPreview` shows `application/pdf` entries in the browser's built-in PDF viewer, `pdfPreviewHeight` CSS pixels tall
  (default `320`): a chosen file from a `blob:` URL of the local file, a seeded entry from its `pdf` URL, which must be
  `http:` or `https:` and served inline with `Content-Type: application/pdf` from an authorized action the page may
  frame.

## Receive, validate, and save

Multipart is the default: the form needs `enctype="multipart/form-data"`, the files arrive as `UploadedFile`, and the
crop state arrives as JSON in a hidden input named `<name>_crop` (for example `Model[avatar_crop]`) or `cropInputName`.
Validate the uploads with Yii's `file` or `image` validator; its client-side check works on the widget but counts only
new files, so a rule for a field with a kept entry must allow empty input (no `skipOnEmpty: false`). The crop JSON lists
every posted file in upload order as `{name, size, crop}`, with `crop` `null` when uncropped, and is empty when nothing
is cropped. Then build `file\EncodedFile` objects with `EncodedFile::fromUploadedFiles($uploads, $cropJson)`, passing
every upload of the field in the order received, because it pairs the items with the uploads by position (PHP may change
client names), and pass the objects to `ImageCropper` and `file\FileSaver`.

With `encoded`, each new file is posted as a JSON string `{name, type, data, metadata}` in the model attribute, with the
crop in `metadata.crop`. Use `Model::load()`, `validator\EncodedFileValidator`, then `EncodedFile::fromInput()`. These
fields are not `UploadedFile` instances. Account for base64 overhead in the request limit; retain decoded size/count
limits in the model.

Save only after successful server validation. Client checks are feedback; MIME types must be checked on the bytes (Yii's
validators and `EncodedFileValidator` use `finfo`). Use explicit raster MIME types for publicly served images: `image/*`
admits SVG. Catch `InvalidArgumentException` from a malformed payload or crop field and `RuntimeException` from reading,
cropping, or writing.

`ImageCropper` requires `gd` and returns the original when no rectangle exists. Validate any application requirement on
the resulting dimensions, type, or size before saving. `FileSaver` returns a filesystem path and derives its extension
from detected content. Choose a server-controlled base name and handle write failures. Keep private files outside the
web root; associate the generated identifier with the authorized application record before reporting success.

Kept seeded entries post their `value` string. In multipart mode read it from the loaded attribute before replacing the
attribute with the upload; in encoded mode set `EncodedFileValidator::$allowValues` and split with
`EncodedFile::partition()`. Accept a kept value only when it matches an identifier of the authorized record; never use
it as a path. A missing upload is not a deletion instruction.

## Intended behavior

These look like bugs and are package contracts; do not "fix" them in package or application code:

- `EncodedFileValidator::$maxFiles` defaults to `1`, while the widget's `maxFiles` defaults to no limit. A multiple
  input fails validation on its second file until the validator's limit is raised. With `allowValues`, kept values count
  toward that limit.
- `extensions` is checked against the client file name and `mimeTypes` against the decoded bytes, so PNG bytes named
  `a.jpg` fail an `extensions => ['png']` rule. Without `allowValues`, a value that is not an encoded JSON payload, such
  as a kept entry's stored identifier, fails with the payload message.
- `EncodedFile::fromUploadedFiles()` pairs crop items with uploads by position, not by name, and throws
  `InvalidArgumentException` when the crop JSON lists another number of files than the uploads, when the size at a
  position differs, or for an upload with a PHP upload error. Kept files are not listed in the crop JSON.
- `encoded` defaults to `false`: without `multipart/form-data` on the form, a multipart widget posts no file.
- `EncodedFile::fromInput()` returns no files for `null`, `''` or `[]`, and skips empty entries in a list.
- `FileSaver::save()` replaces an existing file at the same path. The base name keeps only `[A-Za-z0-9_-]`
  (`my file.tar.png` becomes `my-file-tar.png`) and the extension follows the detected content. `saveAll()` adds `-1`,
  `-2`, ... only to collisions within one batch.
- `ImageCropper` has no default limits: pass positive `maxPixels`, `maxDimension` and `maxInputBytes`. A rectangle
  outside the image is clamped to at least one edge pixel; a clamped rectangle whose crop carries an `aspectRatio` is
  reduced to the largest centered rectangle with that ratio, while a rectangle inside the image is used as posted.
  Formats other than GIF, JPEG, PNG and WebP are re-encoded as PNG with a `.png` name.
- `rect` is in pixels of the image as the editor showed it: `ImageCropper` applies the JPEG EXIF orientation, then
  `flipX` (left to right), then `flipY` (top to bottom), then `rotate` (clockwise), and crops last. Do not apply
  `getCropRectangle()` to the unrotated file with another library. Flips and rotation without a rectangle, or a state
  whose `rotate` is not `0`/`90`/`180`/`270` or whose flips are not booleans, leave the file unchanged. An animated GIF
  is saved as a still image of its first frame.
- A file named `.pdf` whose browser-reported type is not `application/pdf` gets no PDF preview, and a browser whose
  `navigator.pdfViewerEnabled` is not `true` (mobile browsers, a viewer turned off) or a policy that refuses `blob:`
  frames leaves every chosen PDF as a plain entry. The preview frame is not sandboxed and not in the tab order.
- A paste reaches only the widget that has the keyboard focus (FilePond 4 added it to every widget), and is left to the
  page, not cancelled, while another control or nothing has the focus, the widget is disabled, or the clipboard holds no
  file. `maxFiles` does not block a paste: the files are added and the list fails the count validation, as for chosen
  files. While the crop editor is open its dialog has the focus; when it closes, the focus returns to the entry's edit
  button, or to the widget, so the next paste goes to that widget.
- Crop editor labels, the PDF preview label and the `EncodedFileValidator` message use the `yii.filepond` category. The
  package `Bootstrap` registers it through Composer `extra.bootstrap` unless the application already configures it; an
  application that does not load `@vendor/yiisoft/extensions.php` must register the category, or the widget and
  `EncodedFileValidator` throw.

`asset\FilePondAsset`, `i18n\FilePondLocale` and `exception\Message` support the widget and helpers; read their PHPDoc
only when overriding the bundle (`minified`), resolving or loading the bundled locale (`FilePondLocale::resolve()`,
`load()`), or matching an error message. The JavaScript runtime is `window.yii2FilePond` with `create(id, config)`,
`get(id)` returning the `<file-pond>` element, and `destroy(id)`. For file inputs built in the browser, such as dynamic
form rows, register the bundle with `FilePondAsset::register($view)` and call `create()` with the configuration a
rendered widget emits; a direct call gets English labels unless it passes them. In multipart crop mode that
configuration names the widget's own hidden crop input in `cropper.inputId`: give each added row its own hidden input,
named like the row's file input with the `_crop` suffix, and set its id as that row's `cropper.inputId`, or the rows
share one crop field; `create()` throws when the named input does not exist.

## Verify the requested behavior

Check the rendered `yii2FilePond.create()` configuration (its `extensions`, `cropper` and `pdfPreview`), not just the
preview. Verify an empty/invalid submission writes nothing and a valid request reaches the expected storage path. For
crop changes, inspect saved image dimensions with and without a crop, and after a quarter turn, in the submission mode
the form uses. Run the application's applicable checks and report skipped checks or missing dependencies. Preserve the
project's access rules and CSRF handling while integrating the form.
