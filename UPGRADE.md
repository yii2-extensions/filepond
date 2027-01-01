# Upgrade Guide

Each release lists first what every application has to do, then the cases that apply only to some applications. When
upgrading across several releases, apply them in order, oldest first.

## 0.4.0

### Every application (0.4.0)

1. Upgrade PHP to `8.4` or later for web requests, console commands and background workers, and Yii to `~2.0.56` or
   `^22.0@dev`, before updating the package.

2. Update the package:

   ```bash
   composer require yii2-extensions/filepond:^0.4 --with-all-dependencies
   ```

   The command fails while `composer.json` holds an older constraint of a UI Awesome package, because
   `--with-all-dependencies` does not change the constraints of the application:
   - If it lists `ui-awesome/html`, `ui-awesome/html-core` or `ui-awesome/html-helper`, add `ui-awesome/html:^0.8`,
     `ui-awesome/html-core:^0.10` or `ui-awesome/html-helper:^0.9` to the command.
   - If it lists `ui-awesome/html-attribute`, `ui-awesome/html-contracts`, `ui-awesome/html-interop` or
     `ui-awesome/html-mixin`, run this before the command. They are part of `ui-awesome/html-core` now:

     ```bash
     composer remove --no-update ui-awesome/html-attribute ui-awesome/html-contracts ui-awesome/html-interop ui-awesome/html-mixin
     ```

### Only if the application does one of these (0.4.0)

- **Uses classes of `UIAwesome\Html` in its own code**, from `ui-awesome/html`, `ui-awesome/html-helper`,
  `ui-awesome/html-core` or the packages now merged into it (`html-attribute`, `html-contracts`, `html-interop`,
  `html-mixin`). Apply the code changes of the
  [HTML `0.8.0` guide](https://github.com/ui-awesome/html/blob/main/UPGRADE.md#080), which also covers HTML Core and
  HTML Helper. Skip the Composer commands of those guides: step 2 already installed the versions they need.

## 0.3.0

### Every application (0.3.0)

1. Update the package:

   ```bash
   composer require yii2-extensions/filepond:^0.3
   ```

2. Choose how each form posts its files:
   - As a regular upload, the default: add `enctype="multipart/form-data"` to the form and read the files with
     `UploadedFile`.
   - As the JSON payload of earlier releases: set `'encoded' => true`. `EncodedFile::fromInput()` and
     `EncodedFileValidator` keep working. A field that ActiveForm validates with `enableAjaxValidation` needs it.

3. Rename the properties of the widget:

   | Before                       | After                                                        |
   | ---------------------------- | ------------------------------------------------------------ |
   | `allowMultiple`              | `multiple`                                                   |
   | `allowFileEncode`            | `encoded`                                                    |
   | `allowFileRename`            | `rename`, an array of `FileNameTransform` options or `null`  |
   | `allowImageTransform`        | `imageTransform`, an array of `ImageBitmapTransform` options |
   | `allowImageEdit`             | `crop`                                                       |
   | `allowPdfPreview`            | `pdfPreview`                                                 |
   | `imageCropAspectRatio`       | `cropAspectRatio`                                            |
   | `labelIdle`                  | `locale['descriptionBrowseDrop']`                            |
   | `files`                      | `entries`                                                    |
   | `config`                     | `extensions`                                                 |
   | `config['pdfPreviewHeight']` | `pdfPreviewHeight`                                           |
   | `config['allowPaste']`       | `paste`                                                      |

4. Remove the properties `allowFilePoster`, `allowFileSizeValidation`, `allowFileTypeValidation`, `allowImageCrop`,
   `allowImageExifOrientation`, `allowImagePreview` and `cdn`.

5. Remove `filepond`, `filepond-plugin-*` and `cropperjs` from the frontend dependencies of the application, unless it
   uses them elsewhere. This package no longer needs Foxy, npm packages or the `@npm` alias.

### Only if the application does one of these (0.3.0)

- **Sets FilePond options in `config`.** Write them in `extensions` under the name of the FilePond 5 extension, such as
  `['FileNameTransform' => ['renameEntry' => $callback]]` for `fileRenameFunction`, and the `label*` options under their
  key in `locale`. FilePond 4 names have no effect. `pdfComponentExtraParams` and the `imageEdit*` options have no
  replacement.
- **Shows stored files with `files`.** Write each item of `entries` as `{name, size, type, poster, value}`: `poster`
  replaces `metadata.poster`, and `value` replaces `source`. A PDF preview needs a `pdf` URL and the type
  `application/pdf`.
- **Keeps stored files in encoded mode.** The form posts their `value`. Set `allowValues` on `EncodedFileValidator`, and
  separate them from the new files with `EncodedFile::partition()`.
- **Sets `cropAspectRatio` or `cropper`.** Set `crop` to `true` too. Without it they throw `InvalidConfigException`.
- **Crops images.** The browser no longer applies the crop. Call `ImageCropper` on the server for every upload. A
  regular upload sends the crop in the hidden input `<name>_crop`, or `cropInputName`: read it with
  `EncodedFile::fromUploadedFiles()`.
- **Reads the crop data, or crops with another library.** The data is `{rect, aspectRatio}`, where `aspectRatio` is the
  width divided by the height. `center`, `flip`, `rotation`, `scaleToFit` and `zoom` were removed. Apply `rotate`,
  `flipX` and `flipY` before `rect`, or set `cropRotateFlip` to `false`. Do not pass crop data of earlier releases to
  `ImageCropper`.
- **Pastes files.** Only the widget with the keyboard focus takes them. Click it, or move to its browse button with Tab,
  before pasting. Set `paste` to `false` to turn it off.
- **Styles the widget.** It renders `<file-pond>`, which takes the `id`, the `name` and `options['class']` of the input,
  without `form-control`. Replace the `.filepond--*` selectors with the custom properties and `::part()` selectors of
  the [styling guide](docs/configuration.md#styling).
- **Calls the JavaScript runtime.** Replace `yii2FilePond.create(id, plugins, options)` with
  `yii2FilePond.create(id, config)`. `yii2FilePond.get()` returns the `<file-pond>` element. `yii2FilePond.cropper` and
  the globals `FilePond`, `FilePondPlugin*` and `Cropper` no longer exist.
- **Calls `FilePond::getOptions()` or `FilePond::getPlugins()`.** Remove the calls.
- **Overrides an asset bundle.** Only `asset\FilePondAsset` remains, without `cdn` and `cdnUrl`. Remove every other
  bundle of `asset` and `asset\plugin` from the `bundles` of the asset manager.
- **Uses the cases of `exception\Message`.** `CROPPER_REQUIRES_IMAGE_EDIT` is `CROPPER_REQUIRES_CROP`, and
  `PACKAGE_VERSION_UNAVAILABLE` was removed.
- **Translates the FilePond texts in the category `yii.filepond`.** Move them to `locale`, on each widget or for all
  with `Yii::$container->set(FilePond::class, ['locale' => [...]])`. The category keeps the texts of the crop editor,
  the PDF preview and `EncodedFileValidator`.
- **Sends a Content Security Policy.** Allow `img-src blob:`, and `worker-src blob:` or point `workersUrl` at the
  published `workers` directory. With `pdfPreview`, allow `frame-src blob:` instead of `object-src blob:`.
- **Supports old browsers.** The widget needs Chrome `110`, Firefox `115`, Safari `16.4` or later.

## 0.2.0

### Every application (0.2.0)

1. Update the package, then delete once the FilePond directories published in the `assets` directory of the application:

   ```bash
   composer require yii2-extensions/filepond:^0.2
   ```

### Only if the application does one of these (0.2.0)

- **Creates an `ImageCropper`.** Pass the limits by name, in values that the memory of the upload worker allows, and
  `quality` by name too:

  ```php
  // before
  new ImageCropper(85);

  // after
  new ImageCropper(maxPixels: 24_000_000, maxDimension: 8_000, maxInputBytes: 10_485_760, quality: 85);
  ```
