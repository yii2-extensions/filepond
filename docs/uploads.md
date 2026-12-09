# Receive and store uploads

By default the widget submits files as regular multipart uploads, so the controller reads them with
`yii\web\UploadedFile`. The crop state chosen in the editor, a rectangle plus any rotation and flips, arrives in a
companion hidden field, and `EncodedFile::fromUploadedFiles()` joins both, so `ImageCropper` and `FileSaver` process the
upload. The [encoded mode](#encoded-mode) posts JSON payloads in the model attribute instead and uses the same helpers.

The example accepts one avatar, validates it, crops it on the server, saves it outside the web root, and redirects after
success. Use the application's existing authentication and namespace layout; the paths below follow a Yii 22 application
with `src/` and `resources/views/`.

## Validate the model attributes

Create `src/models/AvatarUploadForm.php`:

```php
<?php

declare(strict_types=1);

namespace app\models;

use yii\base\Model;

final class AvatarUploadForm extends Model
{
    public mixed $avatar = null;
    public string|null $avatarCrop = null;

    public function rules(): array
    {
        return [
            [
                ['avatar'],
                'image',
                'skipOnEmpty' => false,
                'extensions' => ['jpg', 'jpeg', 'png', 'webp'],
                'mimeTypes' => ['image/jpeg', 'image/png', 'image/webp'],
                'maxSize' => 2_000_000,
            ],
            [['avatarCrop'], 'string'],
        ];
    }

    public function attributeLabels(): array
    {
        return ['avatar' => 'Avatar'];
    }
}
```

Yii's `image` validator checks the uploaded bytes on the server: `mimeTypes` uses `finfo` on the temporary file, and the
extension must match the detected type. Client widget limits do not replace it. FilePond interprets `2MB` as 2,000,000
bytes; `maxSize` uses bytes, so the example sets the same decimal limit on both sides. Use an explicit raster allow-list
when images will be served from your origin: `image/*` also admits SVG.

When the form's client script is enabled, Yii's client-side `file` and `image` validation also runs on the widget: the
`<file-pond>` element exposes the files the user added as its `files` list and dispatches `change` whenever the list
changes. Seeded entries are not part of that list; see [update forms](#update-forms-and-kept-files). FilePond validates
the selection with its own extensions as well.

`avatarCrop` receives the crop field. The view names it with `cropInputName`, so `Model::load()` assigns it like any
other attribute.

## Load, validate, crop, then save

Configure the image processing policy in the application's parameters. This example accepts at most 1,048,576 source
pixels, no dimension above 2048, and the same 2,000,000-byte limit as the model; see
[image processing limits](#image-processing-limits):

```php
'uploads' => [
    'maxPixels' => 1_048_576,
    'maxDimension' => 2048,
    'maxInputBytes' => 2_000_000,
],
```

Create `src/controllers/AvatarController.php`:

```php
<?php

declare(strict_types=1);

namespace app\controllers;

use app\models\AvatarUploadForm;
use InvalidArgumentException;
use RuntimeException;
use Yii;
use yii\filters\{AccessControl, VerbFilter};
use yii\web\{Controller, Response, UploadedFile};
use yii2\extensions\filepond\file\{EncodedFile, FileSaver, ImageCropper};

final class AvatarController extends Controller
{
    public function behaviors(): array
    {
        return [
            'access' => [
                'class' => AccessControl::class,
                'only' => ['index'],
                'rules' => [['actions' => ['index'], 'allow' => true, 'roles' => ['@']]],
            ],
            'verbs' => [
                'class' => VerbFilter::class,
                'actions' => ['index' => ['get', 'post']],
            ],
        ];
    }

    public function actionIndex(): Response|string
    {
        $model = new AvatarUploadForm();
        $request = Yii::$app->request;

        if ($request->isPost) {
            $model->load($request->post());
            $model->avatar = UploadedFile::getInstance($model, 'avatar');

            if ($model->validate()) {
                $limits = Yii::$app->params['uploads'];
                $name = 'avatar-' . bin2hex(random_bytes(16));

                try {
                    $file = EncodedFile::fromUploadedFiles([$model->avatar], $model->avatarCrop)[0];
                    $cropper = new ImageCropper(
                        maxPixels: $limits['maxPixels'],
                        maxDimension: $limits['maxDimension'],
                        maxInputBytes: $limits['maxInputBytes'],
                        quality: 85,
                    );
                    $path = (new FileSaver('@runtime/uploads/avatars'))->save($cropper->crop($file), $name);

                    Yii::$app->session->setFlash('success', 'Avatar saved as ' . basename($path) . '.');

                    return $this->redirect(['index']);
                } catch (InvalidArgumentException|RuntimeException $exception) {
                    Yii::error($exception, __METHOD__);
                    $model->addError('avatar', 'The avatar could not be processed or stored. Please try again.');
                }
            }
        }

        return $this->render('index', ['model' => $model]);
    }
}
```

`Model::load()` assigns the crop field; `UploadedFile::getInstance()` then replaces the posted `avatar` value with the
upload. The required validator guarantees one valid upload before it is used. `EncodedFile::fromUploadedFiles()` reads
the temporary file and attaches its crop from the crop field, which lists every file the form posts, in upload order,
with its `crop` or `null`. It pairs the list with the uploads by position, because PHP may change client names (`"`
arrives as `%22`, and a name with `\` keeps only the part after it), so pass every upload of the field in the order
received. It throws `InvalidArgumentException` for a malformed crop field, and for one that lists another number of
files than the uploads or another size than the upload at the same position, instead of cropping the wrong file or
dropping the crop. `ImageCropper::crop()` returns the file unchanged when the user did not crop it. `FileSaver` creates
the target directory and derives the extension from the detected MIME type. Passing a generated base name avoids using
the client name as the stored identifier; saving to the same path would replace the file.

In a profile application, persist the returned path or storage identifier against the authenticated user's record before
redirecting. Handle any database failure and remove the new file if the record cannot be saved; keep the previous avatar
until its replacement is committed. The example above only stores the file and reports its name.

## Render the form

Create `resources/views/avatar/index.php`:

```php
<?php

declare(strict_types=1);

use yii\helpers\Html;
use yii\widgets\ActiveForm;
use yii2\extensions\filepond\FilePond;

/** @var app\models\AvatarUploadForm $model */
?>
<h1>Upload an avatar</h1>

<?php if (Yii::$app->session->hasFlash('success')): ?>
    <p><?= Html::encode(Yii::$app->session->getFlash('success')) ?></p>
<?php endif; ?>

<?php $form = ActiveForm::begin(['enableClientScript' => false, 'options' => ['enctype' => 'multipart/form-data']]); ?>
    <?= Html::errorSummary($model) ?>
    <?= $form->field($model, 'avatar')->widget(
        FilePond::class,
        [
            'acceptedFileTypes' => ['image/jpeg', 'image/png', 'image/webp'],
            'crop' => true,
            'cropAspectRatio' => '1:1',
            'cropper' => ['aspectRatios' => ['1:1']],
            'cropInputName' => Html::getInputName($model, 'avatarCrop'),
            'maxFileSize' => '2MB',
        ],
    ) ?>
    <?= Html::submitButton('Save avatar') ?>
<?php ActiveForm::end(); ?>
```

Open the `avatar/index` route while signed in, add an image, and use the edit button of its preview to choose the
square. The form retains Yii's CSRF input and uses server validation; its client script is disabled so this example
needs no jQuery form-validation layer. The `multipart/form-data` encoding is required for the upload. The FilePond
widget initializes its own runtime; see [installation](installation.md) for the requirements.

This avatar form offers only a square crop. Other uploads can offer several ratios; see
[crop editor](configuration.md#crop-editor).

## Image processing limits

`ImageCropper` requires `gd` and positive limits that reject excessive input bytes, source dimensions, and source pixel
count before GD decoding. There is no unlimited default.

The example policy admits a 1024x1024 or 2048x512 original and rejects larger originals before decoding. It represents
an avatar policy, not a universal memory limit. For example, a 256 MiB worker allocation could reserve 100 MiB for a
measured application baseline, 16 MiB for byte buffers, 64 MiB for image processing, and 76 MiB of headroom. Confirm
that allocation by profiling the complete application with its accepted formats, aspect ratios, EXIF rotations,
full-size crops, and encoding. Retune the policy before accepting larger originals. Budget all concurrent workers within
the deployment's available memory.

Use process RSS or peak resident memory when profiling; native GD allocations may be absent from PHP's memory
accounting. Enforce process or container memory limits separately when a failed image-processing worker must not exhaust
the serving application. These predecode checks are not a hard limit on the whole process. Request body limits remain
necessary before creating an `EncodedFile`.

The editor supplies the crop state described in the [crop editor](configuration.md#crop-editor) guide: the rectangle in
pixels of the image as it was shown, plus `rotate`, `flipX`, and `flipY` when the user turned or mirrored the image.
`ImageCropper` rebuilds that image before it crops, in this order: it decodes the file, applies the JPEG EXIF
orientation when `exif` is available, mirrors the image left to right for `flipX` and top to bottom for `flipY`, rotates
it clockwise by `rotate`, and only then intersects the rectangle with the image bounds. With a fixed preset, such as the
square above, the editor keeps the preset ratio even when the selection extends past the image after zooming out; when
the intersection changes the rectangle and the crop carries an `aspectRatio`, the cropper reduces the intersection to
the largest centered rectangle with that ratio.

Mirrors and right-angle rotations copy pixels exactly, without resampling or background fill: PNG and WebP keep their
alpha channel, and GIF and other palette images keep their palette and transparent color. The limits apply to the source
before decoding, and a rotation does not change the pixel count; a quarter turn holds a second copy of the image in
memory while it runs, as the EXIF rotation of a JPEG does. GD decodes only the first frame of an animated GIF, so the
saved file is a still image of that frame.

The cropper returns an unchanged file without decoding if no usable rectangle exists, also when the state carries a
rotation or flips, which apply only together with a rectangle; the editor always posts one. A state whose `rotate` is
not `0`, `90`, `180`, or `270`, or whose `flipX` or `flipY` is not a boolean, is ignored as a whole, like a malformed
rectangle, so a rectangle is never applied to an image in another orientation. This no-op does not validate the image.
Limit, decode, or rotation failures throw `RuntimeException`, handled by the catch block above. If the application
requires square output or fixed dimensions, enforce that requirement on the resulting image rather than relying on the
client rectangle. Code that crops with another image library reads the state from `$file->metadata['crop']` and must
apply the flips and rotation before `getCropRectangle()`.

When the widget also sets `imageTransform`, the browser re-encodes the image before it is posted and the rectangle
refers to those transformed bytes. A transform that changes the format also changes the extension of the posted name,
for example `photo.png` re-encoded with `'type' => 'image/webp'` is posted as `photo.webp`, so list the output format in
the rule's `extensions` and `mimeTypes`. Validate the transformed upload like any other, and do not expect the original
file or its EXIF data on the server.

## Encoded mode

With `'encoded' => true`, the widget posts each file as a JSON string in the model attribute instead of a multipart
upload, with the crop in `metadata.crop`. Load the value with `Model::load()`, validate it with `EncodedFileValidator`,
and decode it with `EncodedFile::fromInput()`. In the model, replace the `image` rule:

```php
use yii2\extensions\filepond\validator\EncodedFileValidator;

// AvatarUploadForm::rules()
return [
    [
        ['avatar'],
        EncodedFileValidator::class,
        'skipOnEmpty' => false,
        'extensions' => ['jpg', 'jpeg', 'png', 'webp'],
        'mimeTypes' => ['image/jpeg', 'image/png', 'image/webp'],
        'maxFiles' => 1,
        'maxSize' => 2_000_000,
    ],
];
```

In the controller, load the request and decode the validated payload; cropping and saving stay the same:

```php
if ($model->load(Yii::$app->request->post()) && $model->validate()) {
    $file = EncodedFile::fromInput($model->avatar)[0];
    // ImageCropper::crop() and FileSaver::save() as in the multipart controller.
}
```

`EncodedFileValidator` decodes the payload and checks the content with `finfo`, the size of the decoded bytes, and the
extension of the client name. The form needs no `multipart/form-data` encoding and no crop field, so `cropInputName` and
`avatarCrop` are unnecessary. Base64 adds roughly one third to the file size; see
[request limits](#request-limits-and-delivery).

The payloads and kept values are posted through hidden inputs next to the widget, so ActiveForm AJAX validation receives
them as well. It runs in the form's client script, which the avatar form above disables: remove
`'enableClientScript' => false` and set `'enableAjaxValidation' => true` in `ActiveForm::begin()`. The client script is
jQuery-based:

- Yii2 `2.0.x` registers it with its own assets, which need jQuery from the Bower packages; with Asset Packagist, set
  the `@bower` alias as described in [installation](installation.md#requirements).
- Yii2 `22.x` registers it only through `ActiveForm::$clientScript`, which is `null` by default. Require
  `yiisoft/yii2-jquery` and add `yii\jquery\Bootstrap` to the application's `bootstrap`, which sets
  `yii\jquery\widgets\ActiveFormClientScript` for `yii\widgets\ActiveForm`; a subclass, such as a Bootstrap
  `ActiveForm`, needs the same `clientScript` in its own `Yii::$container` definition. jQuery is published from
  `@npm/jquery/dist`.

Answer the AJAX request before validating the submission; `ActiveForm::validate()` runs the same rules on the payloads:

```php
// AvatarController::actionIndex(), with `use yii\widgets\ActiveForm;`
if ($request->isAjax && $model->load($request->post())) {
    return $this->asJson(ActiveForm::validate($model));
}
```

Multipart uploads cannot take part in AJAX validation, because the request it sends carries no files. See
[submission modes](configuration.md#submission-modes).

## Update forms and kept files

To show the stored file on an update form, seed it with `entries`. Its `value` is posted in place of a file while the
entry stays in the list:

```php
'entries' => [
    [
        'name' => 'avatar.png',
        'size' => 48213,
        'type' => 'image/png',
        'poster' => '/avatars/user-42',
        'value' => $currentAvatarId,
    ],
],
```

Here `/avatars/user-42` stands for an authorized application action that serves the stored image. A stored PDF takes a
`pdf` URL instead, which `pdfPreview` shows in the browser's PDF viewer; serve it inline from an authorized action, see
[PDF preview](configuration.md#pdf-preview). In single-file mode a file the user chooses, drops, or pastes replaces the
kept entry, whose value is then no longer posted; resetting the form lists it again.

The kept value arrives as a plain string. In multipart mode it is the posted value of the attribute, read before
`UploadedFile::getInstance()` replaces it. Make the upload optional by removing `skipOnEmpty: false` from the rule.
Yii's client-side validation counts only new files, so a required rule would also report a missing upload in the browser
while the kept entry is listed. Then accept the kept value only when it matches the identifier of the record the
authenticated user may edit:

```php
$model->load($request->post());

// $currentAvatarId comes from the authorized record, never from the request.
$keepCurrent = $currentAvatarId !== null && $model->avatar === $currentAvatarId;
$model->avatar = UploadedFile::getInstance($model, 'avatar');

if ($model->validate() && $model->avatar === null && !$keepCurrent) {
    $model->addError('avatar', 'Please upload an avatar.');
}
```

Save only when `$model->avatar` holds an upload and no error was added. In encoded mode, set `allowValues` on
`EncodedFileValidator` and split the request value with `EncodedFile::partition()`: kept values count toward the
validator's `maxFiles` and satisfy a required attribute, and only the payloads are validated. Compare every kept value
with the authorized identifiers before using it; the validator does not. A removed entry is simply missing from the
request; do not treat an omitted upload as a deletion instruction. Handle deletion through a separate authorized
application action.

## Multiple files

Set `multiple` and `maxFiles` on the widget. The input name receives a `[]` suffix. In multipart mode the crop field is
empty when no file is cropped; otherwise it lists every posted file, with `crop` set to `null` for a file that was not
cropped. Encoded mode has no crop field: each payload carries its crop in `metadata.crop`.

- Multipart: raise the `file` or `image` rule's `maxFiles`, read `UploadedFile::getInstances($model, 'photos')`, and
  pass the validated list with the crop field to `EncodedFile::fromUploadedFiles()`.
- Encoded: raise `EncodedFileValidator::$maxFiles`, which defaults to `1`, and decode the list with
  `EncodedFile::fromInput()`.

`FileSaver::saveAll()` writes the resulting files. `maxSize` limits each file, so enforce any aggregate application
quota separately.

## Request limits and delivery

Multipart uploads are bounded by PHP `upload_max_filesize` per file, `max_file_uploads`, and `post_max_size` for the
whole request, plus the web server's body limit. Encoded uploads are ordinary POST fields: base64 adds roughly one third
to the binary size, plus JSON and form overhead, and `upload_max_filesize` does not bound them. Keep the model's size
and count limits independently of the request limits.

Files under `@runtime/uploads` have no public URL. Serve them through an authorized application action, or move approved
public assets to a dedicated storage location and save their generated identifier. Set delivery headers from the stored
content and encode client names whenever displaying them. `FileSaver` returns a filesystem path, not a URL.

## Verify the flow

- Submit without a file: the model renders an error and writes nothing.
- Submit a valid raster image: the action redirects and a generated filename appears under `runtime/uploads/avatars`.
- Submit a renamed or oversized file: server validation rejects it even if client checks are bypassed.
- Crop an image: inspect the saved image's dimensions; submit without cropping and confirm the original dimensions.
- Rotate an image a quarter turn in the editor: the saved image is turned and, with the `1:1` preset, still square.
- Test storage failure: the form shows an error; no success redirect is reported.

The [API reference](https://yii2-framework.github.io/docs/extensions/filepond/reference/) documents exact helper
signatures, property types, defaults, and exceptions.

[Back to documentation](../README.md#documentation)
