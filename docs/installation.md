# Installation guide

## Requirements

- PHP 8.3 or later with the `fileinfo` extension.
- Yii2 `2.0.55` or later, or the Yii2 `22.x` development line.
- The `gd` extension when images are cropped on the server with `ImageCropper`. With the `exif` extension,
  `ImageCropper` also honors the orientation of JPEG images.
- A browser that runs FilePond 5: about Chrome 110, Firefox 115, Safari 16.4, or later. The bundle relies on custom
  elements, form-associated elements, constructable stylesheets, `structuredClone()`, and `OffscreenCanvas`. The
  package's browser tests run in current Chromium and Firefox; Safari and mobile browsers are not tested. Until the
  bundle upgrades the element, or without JavaScript, the rendered file input still posts a regular upload, with the
  `disabled` state and the `form` association set in the widget `options`.

Yii2 `2.0.x` also needs its Bower asset packages. If the application's root `composer.json` does not already configure
an asset repository, add Asset Packagist:

```json
{
  "repositories": [{ "type": "composer", "url": "https://asset-packagist.org" }]
}
```

This setting belongs to the application root; Composer does not load repository settings from dependencies.

Asset Packagist installs Bower packages, such as the `bower-asset/jquery` that Yii2 `2.0.x` requires, under
`vendor/bower-asset`, while Yii2 `2.0.x` resolves `@bower` to `vendor/bower`. Point the alias at the Asset Packagist
directory; otherwise Yii's jQuery-based bundles, such as `JqueryAsset` and the `ActiveForm` client script that depends
on it, fail to publish:

```php
// config/web.php
return [
    'aliases' => [
        '@bower' => '@vendor/bower-asset',
    ],
];
```

## Install the extension

```bash
composer require yii2-extensions/filepond:^0.3
```

The package ships a prebuilt bundle in `src/asset/dist`: FilePond 5, the extensions the widget uses, Cropper.js, and the
widget runtime as one script and one stylesheet, plus the FilePond worker scripts. `FilePondAsset` publishes that
directory through the application's asset manager. The application needs no Node.js, npm, Foxy, or `@npm` alias for this
package, and no FilePond packages in its own `package.json`. FilePond and Cropper.js are MIT licensed; their license
texts ship in `src/asset/dist/THIRD-PARTY-NOTICES.txt`, which the asset manager publishes with the bundle.

`FilePondAsset` serves the minified files outside debug mode (`YII_DEBUG` is `false`) and the readable files otherwise.
Force either variant for the whole application through the asset manager:

```php
// config/web.php
return [
    'components' => [
        'assetManager' => [
            'bundles' => [
                \yii2\extensions\filepond\asset\FilePondAsset::class => ['minified' => true],
            ],
        ],
    ],
];
```

## Register the bootstrap

The package declares `yii2\extensions\filepond\Bootstrap` in its Composer metadata, so applications that load
`@vendor/yiisoft/extensions.php` register the `yii.filepond` message source automatically. Applications that disable
extension loading register it explicitly:

```php
// config/web.php
return [
    'bootstrap' => [\yii2\extensions\filepond\Bootstrap::class],
];
```

The bootstrap never overrides a `yii.filepond` translation source configured by the application. The category holds the
crop editor labels, the PDF preview label, and the `EncodedFileValidator` message. The widget and `EncodedFileValidator`
need it; without it, both throw.

## Translations

The widget loads the bundled FilePond locale closest to `Yii::$app->language`: the 25 upstream FilePond 5 locales, plus
Russian and Armenian locales maintained by the package. Other languages use English. The crop editor labels, the PDF
preview label, and the validator message ship in the `yii.filepond` category for Armenian, Chinese, French, German,
Polish, Portuguese, Russian, and Spanish. See [locale](configuration.md#locale) for the resolution rules and overrides.

## Content Security Policy

The widget registers its initialization script inline with `View::registerJs()` at `View::POS_END`, so a policy without
`'unsafe-inline'` for scripts must allow Yii's inline scripts the way the application already does.

FilePond reads files and transforms images in Web Workers. By default it creates them from `blob:` URLs, which needs
`worker-src blob:`. Image previews and the crop editor display the selected files through `blob:` object URLs, so a
policy that restricts `img-src` must also allow `blob:`, and the hosts of any poster URLs given in `entries`, or `data:`
for data URI posters.

`pdfPreview` shows PDF files in an `<iframe>`: a policy that restricts `frame-src`, or `child-src` or `default-src`
without `frame-src`, must allow `blob:` for chosen files and the origin of any `pdf` URLs given in `entries`, usually
`'self'`. The preview uses no `<object>` or `<embed>`, so `object-src 'none'` can stay. Where `blob:` frames are
refused, chosen files keep the plain entry; see [PDF preview](configuration.md#pdf-preview).

Under a policy such as `worker-src 'self'`, point `workersUrl` at the published `workers` directory of the bundle
instead:

```php
use yii2\extensions\filepond\asset\FilePondAsset;
use yii2\extensions\filepond\FilePond;

$bundle = FilePondAsset::register($this);

echo FilePond::widget(
    [
        'name' => 'photo',
        'workersUrl' => $bundle->baseUrl . '/workers',
    ],
);
```

FilePond then loads `readFileWorker.js` and `transformImageWorker.js` from that URL.

[Back to documentation](../README.md#documentation)
