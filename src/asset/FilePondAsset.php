<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\asset;

use yii\web\AssetBundle;

/**
 * Delivers the bundled FilePond 5 runtime, its extensions, Cropper.js, and the widget styles as one script and one
 * stylesheet.
 *
 * The files are built into the `dist` directory at release time, so applications need no npm packages at runtime. The
 * whole directory is published, including the `workers` scripts that the `workersUrl` widget option can point to under
 * a strict Content Security Policy, and `THIRD-PARTY-NOTICES.txt` with the license texts of the bundled packages.
 */
final class FilePondAsset extends AssetBundle
{
    /**
     * Whether to serve the minified files, or `null` to serve them outside debug mode.
     */
    public bool|null $minified = null;
    /**
     * Published source directory of the built bundle.
     */
    public $sourcePath = __DIR__ . '/dist';

    /**
     * Selects the readable or minified script and stylesheet.
     */
    public function init(): void
    {
        $this->minified ??= !YII_DEBUG;

        $suffix = $this->minified ? '.min' : '';

        $this->css = ["yii2-filepond{$suffix}.css"];
        $this->js = ["yii2-filepond{$suffix}.js"];

        parent::init();
    }
}
