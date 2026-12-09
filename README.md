<!-- markdownlint-disable MD041 -->
<p align="center">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://www.yiiframework.com/image/design/logo/yii3_full_for_dark.svg">
        <source media="(prefers-color-scheme: light)" srcset="https://www.yiiframework.com/image/design/logo/yii3_full_for_light.svg">
        <img src="https://www.yiiframework.com/image/design/logo/yii3_full_for_light.svg" alt="Yii Framework" width="80%">
    </picture>
    <h1 align="center">FilePond</h1>
    <br>
</p>
<!-- markdownlint-enable MD041 -->

<p align="center">
    <a href="https://github.com/yii2-extensions/filepond/actions/workflows/build.yml" target="_blank">
        <img src="https://img.shields.io/github/actions/workflow/status/yii2-extensions/filepond/build.yml?style=for-the-badge&label=PHPUnit&logo=github" alt="PHPUnit">
    </a>
    <a href="https://codecov.io/github/yii2-extensions/filepond" target="_blank">
        <img src="https://img.shields.io/codecov/c/github/yii2-extensions/filepond.svg?style=for-the-badge&logo=codecov&logoColor=white&label=Coverage" alt="Coverage">
    </a>
    <a href="https://dashboard.stryker-mutator.io/reports/github.com/yii2-extensions/filepond/main" target="_blank">
        <img src="https://img.shields.io/endpoint?style=for-the-badge&url=https%3A%2F%2Fbadge-api.stryker-mutator.io%2Fgithub.com%2Fyii2-extensions%2Ffilepond%2Fmain" alt="Mutation Testing">
    </a>
    <a href="https://github.com/yii2-extensions/filepond/actions/workflows/static.yml" target="_blank">
        <img src="https://img.shields.io/github/actions/workflow/status/yii2-extensions/filepond/static.yml?style=for-the-badge&label=PHPStan&logo=github" alt="PHPStan">
    </a>
</p>

<p align="center">
    <strong>FilePond file uploads for Yii2 forms</strong><br>
    <em>Cropper.js image editing, previews, client and server validation, no jQuery</em>
</p>

File uploads built on FilePond 5, with image and PDF previews, pasting from the clipboard, a Cropper.js crop editor with
rotation and flips, and server-side validation, cropping, and storage helpers. The widget ships one prebuilt script and
stylesheet, needs no jQuery, npm, or Foxy, and posts regular multipart uploads by default.

![FilePond widget with the Cropper.js editor](docs/images/filepond.png)

## Features

<picture>
    <source media="(min-width: 768px)" srcset="https://raw.githubusercontent.com/yii2-extensions/filepond/main/docs/svgs/features.svg">
    <img src="https://raw.githubusercontent.com/yii2-extensions/filepond/main/docs/svgs/features-mobile.svg" alt="Feature Overview" style="width: 100%;">
</picture>

## Quick start

### Installation

Requires the `fileinfo` extension. FilePond 5 runs in current browsers, about Chrome 110, Firefox 115, Safari 16.4, or
later.

```bash
composer require yii2-extensions/filepond:^0.3
```

The package publishes its own prebuilt FilePond 5 bundle, so no Node.js, npm, Foxy, or `@npm` alias is needed. See
[installation](https://github.com/yii2-extensions/filepond/blob/main/docs/installation.md) for the bootstrap,
translations, browser support, and Content Security Policy. When upgrading from 0.2 or earlier, read the
[upgrade guide](https://github.com/yii2-extensions/filepond/blob/main/UPGRADE.md).

### Usage

A profile page: the signed-in user uploads an avatar, crops it to a square in the browser, and can keep the current one
on later edits. The browser only records the crop rectangle and any rotation or flips; the server validates the original
bytes, crops and stores the result.

```php
use yii\base\Model;

final class AvatarForm extends Model
{
    public mixed $avatar = null;
    public string|null $avatarCrop = null;

    public function rules(): array
    {
        return [
            // Checked on the uploaded bytes with finfo. Optional, so the user can keep the current avatar.
            [
                ['avatar'],
                'image',
                'extensions' => [
                    'jpg',
                    'jpeg',
                    'png',
                    'webp',
                ],
                'mimeTypes' => [
                    'image/jpeg',
                    'image/png',
                    'image/webp',
                ],
                'maxSize' => 2_000_000,
            ],
            [
                ['avatarCrop'],
                'string',
            ],
        ];
    }
}
```

The view renders `<file-pond>` with a square crop editor and seeds the stored avatar, so the form opens with it listed:

```php
<?php

use yii\helpers\{Html, Url};
use yii\widgets\ActiveForm;
use yii2\extensions\filepond\FilePond;

?>
<?php $form = ActiveForm::begin(['options' => ['enctype' => 'multipart/form-data']]) ?>
    <?= $form->field($model, 'avatar')->widget(
        FilePond::class,
        [
            'acceptedFileTypes' => [
                'image/jpeg',
                'image/png',
                'image/webp',
            ],
            'maxFileSize' => '2MB',
            // The edit button of the preview opens Cropper.js; only the crop state is posted, in avatarCrop.
            'crop' => true,
            'cropAspectRatio' => '1:1',
            'cropper' => ['aspectRatios' => ['1:1']],
            'cropInputName' => Html::getInputName($model, 'avatarCrop'),
            // While listed, the stored avatar posts its identifier instead of a file.
            'entries' => $user->avatarId === null ? [] : [
                [
                    'name' => 'avatar.png',
                    'size' => $user->avatarSize,
                    'type' => 'image/png',
                    'poster' => Url::to(['avatar/view']),
                    'value' => $user->avatarId,
                ],
            ],
        ],
    ) ?>
    <?= Html::submitButton('Save') ?>
<?php ActiveForm::end() ?>
```

The controller action keeps the stored avatar, or validates, crops and saves the new one:

```php
use yii\web\UploadedFile;
use yii2\extensions\filepond\file\{EncodedFile, FileSaver, ImageCropper};

$model = new AvatarForm();

if ($model->load(Yii::$app->request->post())) {
    // The kept value is trusted only when it is the identifier of this user's record.
    $keepCurrent = $user->avatarId !== null && $model->avatar === $user->avatarId;

    $model->avatar = UploadedFile::getInstance($model, 'avatar');

    if ($model->validate() && $model->avatar instanceof UploadedFile) {
        // Attaches the crop state the crop field lists for the upload, paired by position.
        $file = EncodedFile::fromUploadedFiles([$model->avatar], $model->avatarCrop)[0];

        // Returns the file unchanged when the user did not crop it; the limits reject oversized sources.
        $cropped = (new ImageCropper(maxPixels: 1_048_576, maxDimension: 2048, maxInputBytes: 2_000_000))->crop($file);

        // Server-chosen base name; the extension follows the detected content.
        $path = (new FileSaver('@runtime/uploads/avatars'))->save($cropped, 'avatar-' . bin2hex(random_bytes(16)));
    } elseif (!$model->hasErrors() && !$keepCurrent) {
        $model->addError('avatar', 'Please upload an avatar.');
    }
}
```

`EncodedFile::fromUploadedFiles()` throws `InvalidArgumentException` for a malformed crop field or one that does not
match the uploads, and `ImageCropper` and `FileSaver` throw `RuntimeException` when an image cannot be read, cropped or
written; the [upload workflow](https://github.com/yii2-extensions/filepond/blob/main/docs/uploads.md) shows the complete
controller, with access control and error handling. Set `encoded` to post each file as a JSON payload validated by
`EncodedFileValidator` instead; the
[Usage Examples](https://github.com/yii2-extensions/filepond/blob/main/docs/examples.md) cover it, multiple files and
image transforms.

## Documentation

Practical guides and runnable examples for uploads, extensions, and image editing.

- 📚 [Installation Guide](https://github.com/yii2-extensions/filepond/blob/main/docs/installation.md): requirements,
  browser support, translations, and Content Security Policy.
- ⚙️ [Configuration Guide](https://github.com/yii2-extensions/filepond/blob/main/docs/configuration.md): property
  reference, FilePond 5 extensions, locale, styling, and the crop editor.
- 💡 [Usage Examples](https://github.com/yii2-extensions/filepond/blob/main/docs/examples.md): runnable widgets and
  helper demonstrations.
- 🧪 [Testing Guide](https://github.com/yii2-extensions/filepond/blob/main/docs/testing.md): development checks.
- 📤 [Upload Workflow](https://github.com/yii2-extensions/filepond/blob/main/docs/uploads.md): active form, multipart
  and encoded submission, server validation, cropping, and storage.

Client validation only improves feedback; validate every upload on the server. `EncodedFileValidator` inspects decoded
bytes rather than trusting the browser's MIME type. List raster MIME types explicitly when serving uploads from your
origin: `image/*` also accepts SVG. Encoded uploads increase request size; configure the application's request limits as
explained in the upload guide.

The guides and the [API reference](https://yii2-framework.github.io/docs/extensions/filepond/reference/) generated from
the PHPDoc in `src/` are published at <https://yii2-framework.github.io/docs/extensions/filepond/>.

## AI assistance

AI agents: read the [documentation index](https://yii2-framework.github.io/docs/llms.txt) and fetch the Markdown version
of a page by appending `index.md` to its URL. The
[AI agents guide](https://yii2-framework.github.io/docs/project/ai-agents/) covers skill installation, client setup and
verification.

- 🤖 [`yii2-filepond-uploads` skill](https://github.com/yii2-extensions/filepond/blob/main/docs/agents.md): FilePond
  widget options and crop editing, and server validation, cropping and storage of multipart and encoded uploads.
- 🧭 [`yii2-framework` skill](https://yii2-framework.github.io/docs/guide/skills/yii2-framework/): Yii 22.0 application
  conventions.

The hosted documentation covers Yii 22.0. If it does not match the installed revision or is unavailable, use the
[repository guides](#documentation), the [skill source](skills/yii2-filepond-uploads/SKILL.md), the source PHPDoc and
the [changelog](CHANGELOG.md).

## Package information

[![PHP](https://img.shields.io/badge/%3E%3D8.3-777BB4.svg?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net/releases/8.3/en.php)
[![Yii 2.0.55+](https://img.shields.io/badge/%3E%3D2.0.55-0073AA.svg?style=for-the-badge&logo=yii&logoColor=white)](https://github.com/yiisoft/yii2/releases/tag/2.0.55)
[![Yii 22.0.x](https://img.shields.io/badge/22.0.x-0073AA.svg?style=for-the-badge&logo=yii&logoColor=white)](https://github.com/yiisoft/yii2/tree/22.0)
[![Latest Stable Version](https://img.shields.io/packagist/v/yii2-extensions/filepond.svg?style=for-the-badge&logo=packagist&logoColor=white&label=Stable)](https://packagist.org/packages/yii2-extensions/filepond)
[![Total Downloads](https://img.shields.io/packagist/dt/yii2-extensions/filepond.svg?style=for-the-badge&logo=composer&logoColor=white&label=Downloads)](https://packagist.org/packages/yii2-extensions/filepond)

## Project status

[![PHPStan Level Max](https://img.shields.io/badge/PHPStan-Level%20Max-4F5D95.svg?style=for-the-badge&logo=github&logoColor=white)](https://github.com/yii2-extensions/filepond/actions/workflows/static.yml)
[![Quality](https://img.shields.io/github/actions/workflow/status/yii2-extensions/filepond/quality.yml?style=for-the-badge&label=Quality&logo=github)](https://github.com/yii2-extensions/filepond/actions/workflows/quality.yml)
[![StyleCI](https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fgithub.styleci.io%2Frepos%2F719070630%2Fshield%3Fbranch%3Dmain&query=%2F%2F*%5Blocal-name%28%29%3D%27text%27%5D%5B2%5D&label=StyleCI&style=for-the-badge&logo=github&logoColor=white&color=4F5D95)](https://github.styleci.io/repos/719070630?branch=main)

## Security

[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/yii2-extensions/filepond/badge?style=for-the-badge)](https://scorecard.dev/viewer/?uri=github.com/yii2-extensions/filepond)
[![Zizmor](https://img.shields.io/github/actions/workflow/status/yii2-extensions/filepond/security.yml?style=for-the-badge&label=Zizmor&logo=github)](https://github.com/yii2-extensions/filepond/actions/workflows/security.yml)

## Built with AI

[![Built with Claude Code](https://img.shields.io/badge/Built%20with-Claude%20Code-D97757.svg?style=for-the-badge&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![Built with Codex](https://img.shields.io/badge/Built%20with-Codex-10A37F.svg?style=for-the-badge&logo=openaigym&logoColor=white)](https://openai.com/codex)
[![Reviewed by CodeRabbit](https://img.shields.io/badge/Reviewed%20by-CodeRabbit-FF570A.svg?style=for-the-badge&logo=coderabbit&logoColor=white)](https://www.coderabbit.ai)

## Our social networks

[![Follow on X](https://img.shields.io/badge/-Follow%20on%20X-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white&labelColor=000000)](https://x.com/Terabytesoftw)
[![Follow on Facebook](https://img.shields.io/badge/-Follow%20on%20Facebook-1877F2.svg?style=for-the-badge&logo=facebook&logoColor=white&labelColor=000000)](https://www.facebook.com/wilmer.arambula.9)
[![Join our Subreddit](https://img.shields.io/badge/-Join%20our%20Subreddit-FF4500.svg?style=for-the-badge&logo=reddit&logoColor=white&labelColor=000000)](https://www.reddit.com/r/Yii2/)
[![Join on Telegram](https://img.shields.io/badge/-Join%20on%20Telegram-26A5E4.svg?style=for-the-badge&logo=telegram&logoColor=white&labelColor=000000)](https://t.me/yii_framework_in_english)

## License

[![License](https://img.shields.io/badge/License-BSD--3--Clause-brightgreen.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white&labelColor=555555)](LICENSE)
