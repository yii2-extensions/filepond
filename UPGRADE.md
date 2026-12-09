# Upgrade Guide

## 0.3.0

The widget now runs FilePond 5, which replaces FilePond 4 and its eleven plugins. Review every widget configuration.

Rename these widget properties:

| Before                 | After                                                        |
| ---------------------- | ------------------------------------------------------------ |
| `allowMultiple`        | `multiple`                                                   |
| `allowFileEncode`      | `encoded`, now `false` by default                            |
| `allowFileRename`      | `rename`, an array of `FileNameTransform` options or `null`  |
| `allowImageTransform`  | `imageTransform`, an array of `ImageBitmapTransform` options |
| `allowImageEdit`       | `crop`                                                       |
| `allowPdfPreview`      | `pdfPreview`                                                 |
| `imageCropAspectRatio` | `cropAspectRatio`                                            |
| `files`                | `entries`                                                    |
| `config`               | `extensions`                                                 |
| `labelIdle`            | `locale['descriptionBrowseDrop']`                            |

- Forms now post regular multipart uploads by default. Add `enctype="multipart/form-data"` to the form and read the
  files with `UploadedFile`, or set `'encoded' => true` to keep posting JSON payloads. The encoded payload,
  `{name, type, data, metadata}`, is unchanged, so `EncodedFile::fromInput()` and `EncodedFileValidator` keep working.
  ActiveForm AJAX validation (`enableAjaxValidation`) sends no multipart files, so keep `encoded` for a field it must
  validate.
- Remove `allowFilePoster`, `allowFileSizeValidation`, `allowFileTypeValidation`, `allowImageCrop`,
  `allowImageExifOrientation`, `allowImagePreview`, and `cdn`. Validators are installed only when their limits are set,
  image previews are always shown, browsers apply EXIF orientation themselves, and the bundle is always published from
  the package.
- Move the `pdfPreviewHeight` key of `config` to the `pdfPreviewHeight` property; `pdfComponentExtraParams` has no
  equivalent. `pdfPreview` previews only entries of type `application/pdf` (FilePond 4 also matched types ending in
  `pdf`, such as `application/x-pdf`), and a seeded entry only when it carries a `pdf` URL in `entries`.
- Move FilePond 4 options from `config` to FilePond 5 extension options keyed by extension name in `extensions`, for
  example `fileRenameFunction` to `['FileNameTransform' => ['renameEntry' => ...]]`. Move `label*` options to `locale`
  keys; FilePond 4 option names have no effect.
- Replace `config['allowPaste']` with the `paste` property, `true` by default. A pasted file now reaches only the widget
  that has the keyboard focus: the user clicks the widget, or moves to its browse button with Tab, before pressing
  Ctrl+V. FilePond 4 added it to every widget on the page unless a text field outside FilePond had the focus. The widget
  cancels the paste it handles, and a disabled widget ignores paste.
- Rewrite `files` items as `entries` of `{name, size, type, poster, value}`. `poster` replaces `metadata.poster`, and
  `value` replaces the `source` identifier of `type: 'local'` items as the string posted for a kept file.
- The crop is never applied in the browser. `imageTransform` no longer crops, and the editor opens from the edit button
  of the image preview, so `imageEditInstantEdit` and the other `imageEdit*` options have no equivalent. Apply
  `ImageCropper` on the server to every cropped upload. In multipart mode the crop arrives in the hidden `<name>_crop`
  input (or `cropInputName`); read it with `EncodedFile::fromUploadedFiles()`. The crop state is now
  `{rect, aspectRatio}`: `aspectRatio` holds the active preset as width divided by height (formerly `selectionRatio`)
  instead of the rectangle's height-to-width ratio, and `center`, `flip`, `rotation`, `scaleToFit`, and `zoom` were
  removed. `ImageCropper` now reduces a rectangle it clamps to the image to that `aspectRatio`, so do not pass it crop
  states posted by forms of earlier releases.
- The crop editor has rotate and flip buttons by default. After a rotation or flip the crop state also carries `rotate`
  (clockwise degrees: `0`, `90`, `180`, or `270`), `flipX`, and `flipY`, and `rect` is in pixels of the turned and
  mirrored image. `ImageCropper` applies them before the rectangle; code that crops with another image library must do
  the same, or set `cropRotateFlip` to `false` to remove the buttons.
- `cropAspectRatio` and `cropper` now require `crop`; either one without it throws `InvalidConfigException`.
- In encoded mode, kept seeded entries post their `value`. Set `allowValues` on `EncodedFileValidator` and split the
  request value with `EncodedFile::partition()` instead of discarding the stored identifier before validation.
- Remove calls to `FilePond::getOptions()` and `FilePond::getPlugins()`.
- Remove references to the deleted classes `asset\Plugin`, `asset\AbstractLocalAsset`, `asset\AbstractNpmAsset`,
  `asset\AbstractPluginAsset`, `asset\CropperAsset`, `asset\FilePondCropperAsset`, `asset\FilePondWidgetAsset`, and
  every bundle in `asset\plugin`, including asset manager `bundles` overrides. `FilePondAsset` now delivers FilePond,
  Cropper.js, and the runtime in one bundle; its `cdn` and `cdnUrl` properties are gone, while `minified` remains.
- The application no longer needs Foxy, npm packages, or the `@npm` alias for this extension. Remove `filepond`,
  `filepond-plugin-*`, and `cropperjs` from the application's frontend dependencies unless it uses them elsewhere.
- The widget renders `<file-pond>` around the file input, and FilePond moves the input's `id` and `name` to it and
  removes the input. `options['class']` applies to `<file-pond>` without `form-control`. Replace CSS for FilePond 4
  `.filepond--*` classes with the custom properties and `::part()` selectors described in the configuration guide.
- Replace `yii2FilePond.create(id, plugins, options)` with `yii2FilePond.create(id, config)`. `yii2FilePond.get()` now
  returns the `<file-pond>` element instead of a FilePond 4 instance, and `yii2FilePond.cropper` and the globals
  `FilePond`, `FilePondPlugin*`, and `Cropper` no longer exist.
- Rename `Message::CROPPER_REQUIRES_IMAGE_EDIT` to `Message::CROPPER_REQUIRES_CROP`, and remove uses of
  `Message::PACKAGE_VERSION_UNAVAILABLE`.
- FilePond texts no longer come from the `yii.filepond` category: the widget loads the bundled FilePond 5 locale for the
  application language. Move translations of the removed FilePond 4 label messages, such as
  `Drag & Drop your files or ...`, `File is too large` or `Maximum file size is {filesize}`, to `locale` keys, per
  widget or through `Yii::$container->set(FilePond::class, ['locale' => [...]])`. The category holds the crop editor
  labels, the PDF preview label, and the `EncodedFileValidator` message.
- Supported browsers are about Chrome 110, Firefox 115, Safari 16.4, or later. Under a Content Security Policy, allow
  `img-src blob:`, and either allow `worker-src blob:` or point `workersUrl` at the published `workers` directory. With
  `pdfPreview`, allow `frame-src blob:` instead of `object-src blob:`.

## 0.2.0

- Replace `ImageCropper` calls with positive named `maxPixels`, `maxDimension`, and `maxInputBytes` limits, and move
  positional quality arguments to `quality`. Configure these limits from the upload worker's measured memory allowance.
- Clear previously published FilePond asset directories once so they include both readable and minified variants.
