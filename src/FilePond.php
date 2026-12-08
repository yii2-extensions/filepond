<?php

declare(strict_types=1);

namespace yii2\extensions\filepond;

use RuntimeException;
use stdClass;
use UIAwesome\Html\Form\{InputFile, InputHidden};
use UIAwesome\Html\Helper\{Attributes, CSSClass};
use Yii;
use yii\base\{InvalidConfigException, Model};
use yii\helpers\{Html, Json, Url};
use yii\web\{JsExpression, View};
use yii\widgets\InputWidget;
use yii2\extensions\filepond\asset\FilePondAsset;
use yii2\extensions\filepond\exception\Message;
use yii2\extensions\filepond\i18n\FilePondLocale;

use function array_diff;
use function array_filter;
use function array_map;
use function array_replace;
use function implode;
use function is_array;
use function is_string;
use function preg_match;
use function preg_split;
use function str_ends_with;
use function substr;

/**
 * Renders a FilePond 5 file input with validation extensions, a localized interface, optional Cropper.js crop editing,
 * and an optional PDF preview in the browser's built-in viewer.
 *
 * The widget renders a `<file-pond>` element around a native file input, registers {@see FilePondAsset}, and creates
 * the instance with `yii2FilePond.create(id, config)` at {@see View::POS_END}. By default the form posts regular
 * multipart uploads; {@see $encoded} posts one JSON payload per file instead. Typed properties configure FilePond
 * extensions only when set, and {@see $extensions} passes options to any extension, merged last, with
 * {@see JsExpression} values for callbacks.
 *
 * The interface uses the bundled FilePond locale closest to the application language, loaded by {@see FilePondLocale},
 * with {@see $locale} overriding it per key. The crop editor labels and the PDF preview title use the `yii.filepond`
 * message category.
 *
 * @see https://filepond.com/docs/
 */
final class FilePond extends InputWidget
{
    /**
     * Message category of the crop editor labels, the PDF preview title and the validator messages.
     */
    public const string TRANSLATION_CATEGORY = 'yii.filepond';

    /**
     * Default Cropper.js aspect ratio presets.
     */
    private const array ASPECT_RATIOS = [
        'free',
        '1:1',
        '16:9',
        '4:3',
        '3:2',
    ];
    /**
     * @var list<string> Accepted MIME types or wildcards such as `image/*`, rendered as the `accept` attribute and
     * enforced by the `FileMimeTypeValidator` extension.
     */
    public array $acceptedFileTypes = [];
    /**
     * Whether to enable the Cropper.js crop editor for image entries.
     *
     * The editor stores a `crop` state, `{rect: {x, y, width, height}, aspectRatio}`, plus `rotate`, `flipX`, and
     * `flipY` when the image was rotated or flipped with the {@see $cropRotateFlip} tools; `rect` is in pixels of the
     * image as the editor showed it. The image itself is posted unchanged. In multipart mode the state is posted in
     * the hidden input named by {@see $cropInputName}; in encoded mode it travels in the payload `metadata.crop`. Apply
     * it on the server with {@see \yii2\extensions\filepond\file\ImageCropper}.
     */
    public bool $crop = false;
    /**
     * @var string|null Initial crop aspect ratio in `width:height` format, for example `1:1`, or `null` for a free
     * selection; requires {@see $crop}.
     */
    public string|null $cropAspectRatio = null;
    /**
     * @var string|null Name of the hidden crop input rendered in multipart mode, or `null` to derive it from the input
     * name: `Upload[file]` becomes `Upload[file_crop]` and `avatar` becomes `avatar_crop`.
     */
    public string|null $cropInputName = null;
    /**
     * Cropper.js editor options; requires {@see $crop}.
     *
     * - `aspectRatios`: preset buttons; defaults to `['free', '1:1', '16:9', '4:3', '3:2']`, where `free` renders the
     *   translated label.
     * - `labels`: texts replacing the translated `title`, `apply`, `cancel`, `reset`, `zoomIn`, `zoomOut`,
     *   `rotateLeft`, `rotateRight`, `flipHorizontal`, `flipVertical`, and `free`.
     * - `options`: options passed to the Cropper.js constructor, such as `template` or `container`.
     *
     * @var array<string, mixed>
     */
    public array $cropper = [];
    /**
     * Whether the crop editor offers the rotate left, rotate right, flip horizontal, and flip vertical buttons; applies
     * with {@see $crop}.
     *
     * The buttons turn the image in 90-degree steps and mirror it, and the crop state records them in `rotate`,
     * `flipX`, and `flipY` only when the image is not in its original orientation. With `false`, the editor shows no
     * such button and the crop state never carries those keys.
     */
    public bool $cropRotateFlip = true;
    /**
     * Whether to post each file as a JSON payload, `{name, type, data, metadata}`, instead of a multipart upload.
     *
     * Decode the payloads with {@see \yii2\extensions\filepond\file\EncodedFile::fromInput()} and validate them with
     * {@see \yii2\extensions\filepond\validator\EncodedFileValidator}.
     */
    public bool $encoded = false;
    /**
     * Existing files shown when the widget loads, for example on update forms.
     *
     * Each entry is an object with `name`, `size`, `type`, an optional `poster` image URL, an optional `pdf` URL of the
     * document that {@see $pdfPreview} shows for an `application/pdf` entry, and an optional `value` string posted as
     * given in place of a file so the form can keep it. Relative `poster` and `pdf` URLs are converted to absolute
     * URLs; URLs with a scheme, including `data:` URIs, and protocol-relative URLs are kept as given. The PDF preview
     * loads only `http:` and `https:` URLs. Without {@see $multiple}, a file the user chooses, drops, or pastes replaces
     * the seeded entry.
     *
     * @var list<array<string, mixed>>
     */
    public array $entries = [];
    /**
     * @var array<string, mixed> FilePond extension options keyed by extension name, merged last over the options
     * derived from the typed properties.
     */
    public array $extensions = [];
    /**
     * @var array<string, mixed> `MediaResolutionValidator` options, such as `minWidth`, `maxHeight`,
     * `minResolution`, `minAspectRatio`, or `maxAspectRatio`; empty to disable the validator.
     */
    public array $imageResolution = [];
    /**
     * `ImageBitmapTransform` options, such as `width`, `height`, `type`, or `compression`; empty to disable the
     * transform.
     *
     * When configured, every image is re-encoded in the browser before it is posted. When the output type differs from
     * the type of the source, the posted file name takes the extension of the output type, for example `photo.png`
     * re-encoded as WebP is posted as `photo.webp`.
     *
     * @var array<string, mixed>
     */
    public array $imageTransform = [];
    /**
     * @var array<string, mixed> FilePond locale strings keyed by message name, merged last over the resolved locale,
     * for example `['descriptionBrowseDrop' => 'Drop images or [browse]']`.
     */
    public array $locale = [];
    /**
     * @var int|null Maximum number of files, or `null` for no limit.
     */
    public int|null $maxFiles = null;
    /**
     * @var int|string|null Maximum file size in bytes or as a FilePond size string such as `5MB`, or `null` for no
     * limit.
     */
    public int|string|null $maxFileSize = null;
    /**
     * @var int|string|null Maximum total size of all files in bytes or as a FilePond size string, enforced by the
     * `ListSizeValidator` extension as `maxListSize`, or `null` for no limit.
     */
    public int|string|null $maxTotalFileSize = null;
    /**
     * @var int|null Minimum number of files, or `null` for no limit.
     */
    public int|null $minFiles = null;
    /**
     * @var int|string|null Minimum file size in bytes or as a FilePond size string, or `null` for no limit.
     */
    public int|string|null $minFileSize = null;
    /**
     * Whether to accept multiple files; the input name receives the `[]` suffix.
     */
    public bool $multiple = false;
    /**
     * Whether to hide the FilePond attribution link.
     */
    public bool $noAttribution = false;
    /**
     * Whether files pasted from the clipboard are added while the widget has the keyboard focus.
     *
     * The user focuses the widget by clicking it or its label, or by moving to one of its buttons with Tab, and pastes
     * with Ctrl+V or Cmd+V. Only the focused widget receives the files; a paste while another control, or nothing, has
     * the focus, and a paste without files, are left to the page. A pasted file is handled like a chosen file: it is
     * validated, transformed, editable, replaces the entry without {@see $multiple}, and counts toward
     * {@see $maxFiles}. A disabled widget ignores paste, and with `false` the widget does not listen for it.
     */
    public bool $paste = true;
    /**
     * Whether to show `application/pdf` entries in the browser's built-in PDF viewer, below the file name.
     *
     * A file the user chooses is shown from a `blob:` object URL of the local file, revoked when the entry goes away; a
     * seeded entry is shown from its `pdf` URL in {@see $entries}. The type decides, not the file name. Browsers that
     * cannot show PDF files inline, such as mobile browsers, keep the plain file entry. Under a Content Security
     * Policy, allow `frame-src blob:` and the origin of the seeded `pdf` URLs.
     */
    public bool $pdfPreview = false;
    /**
     * Height of the PDF preview in CSS pixels; applies with {@see $pdfPreview}.
     */
    public int $pdfPreviewHeight = 320;
    /**
     * @var array<string, mixed>|null `FileNameTransform` options, such as `sanitizeName`, or `null` to disable the
     * transform.
     */
    public array|null $rename = null;
    /**
     * Whether the input is required for form submission.
     */
    public bool $required = false;
    /**
     * @var string|null Base URL of the published FilePond worker scripts, required under a Content Security Policy
     * without `worker-src blob:`, or `null` to use inline `blob:` workers.
     */
    public string|null $workersUrl = null;

    /**
     * Input ID used for the FilePond instance.
     */
    private string $inputId = '';

    /**
     * Initializes the input ID and validates the crop and PDF preview configuration.
     *
     * @throws InvalidConfigException if {@see $cropAspectRatio} is malformed, {@see $cropAspectRatio} or
     * {@see $cropper} is set without {@see $crop}, or {@see $pdfPreviewHeight} is not positive.
     */
    public function init(): void
    {
        parent::init();

        $id = $this->options['id'] ?? null;

        $this->inputId = is_string($id) ? $id : ($this->getId() ?? '');

        if ($this->cropAspectRatio !== null) {
            self::assertAspectRatio($this->cropAspectRatio);

            if ($this->crop === false) {
                throw new InvalidConfigException(
                    Message::CROP_ASPECT_RATIO_REQUIRES_CROP->getMessage(),
                );
            }
        }

        if ($this->cropper !== [] && $this->crop === false) {
            throw new InvalidConfigException(
                Message::CROPPER_REQUIRES_CROP->getMessage(),
            );
        }

        if ($this->pdfPreviewHeight < 1) {
            throw new InvalidConfigException(
                Message::INVALID_PDF_PREVIEW_HEIGHT->getMessage($this->pdfPreviewHeight),
            );
        }
    }

    /**
     * Registers the asset bundle and the initialization script, and renders the `<file-pond>` element.
     *
     * @throws RuntimeException if the bundled FilePond locale cannot be loaded.
     *
     * @return string Rendered `<file-pond>` element, followed by the hidden crop input in multipart crop mode.
     */
    public function run(): string
    {
        $view = $this->getView();

        FilePondAsset::register($view);

        $view->registerJs(
            'yii2FilePond.create(' . Json::htmlEncode($this->inputId) . ', ' . Json::htmlEncode($this->getConfig()) . ');',
            View::POS_END,
        );

        return $this->renderElement();
    }

    /**
     * Validates the crop aspect ratio format.
     *
     * @param string $value Crop aspect ratio in `width:height` format.
     *
     * @throws InvalidConfigException if the value is not a `width:height` pair of positive numbers.
     */
    private static function assertAspectRatio(string $value): void
    {
        if (
            preg_match('/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/', $value, $matches) !== 1
            || $matches[1] <= 0
            || $matches[2] <= 0
        ) {
            throw new InvalidConfigException(
                Message::INVALID_CROP_ASPECT_RATIO->getMessage($value),
            );
        }
    }

    /**
     * Returns the options without `null` values, or `null` when none remains.
     *
     * @param array<string, mixed> $options Extension options.
     *
     * @return array<string, mixed>|null Options with a value, or `null` to omit the extension.
     */
    private static function filled(array $options): array|null
    {
        $options = array_filter($options, static fn(mixed $value): bool => $value !== null);

        return $options === []
            ? null
            : $options;
    }

    /**
     * Returns the runtime configuration passed to `yii2FilePond.create()`.
     *
     * @throws RuntimeException if the bundled FilePond locale cannot be loaded.
     *
     * @return array<string, mixed> Configuration in the order of the runtime contract.
     */
    private function getConfig(): array
    {
        return [
            'encoded' => $this->encoded,
            'noAttribution' => $this->noAttribution,
            'paste' => $this->paste,
            'workersUrl' => $this->workersUrl,
            'locale' => $this->getLocale(),
            'extensions' => $this->getExtensions(),
            'entries' => $this->getEntries(),
            'cropper' => $this->crop ? $this->getCropperConfig() : null,
            'pdfPreview' => $this->pdfPreview ? $this->getPdfPreviewConfig() : null,
        ];
    }

    /**
     * Returns the name of the hidden crop input.
     *
     * @return string {@see $cropInputName}, or the input name without `[]` with `_crop` appended inside its last
     * brackets.
     */
    private function getCropInputName(): string
    {
        if ($this->cropInputName !== null) {
            return $this->cropInputName;
        }

        $name = $this->getInputName();

        if (str_ends_with($name, '[]')) {
            $name = substr($name, 0, -2);
        }

        return str_ends_with($name, ']')
            ? substr($name, 0, -1) . '_crop]'
            : "{$name}_crop";
    }

    /**
     * Returns the Cropper.js editor configuration, merging {@see $cropper} over the defaults and localized labels.
     *
     * @return array<string, mixed> Editor configuration with the ID of the hidden crop input, or `null` as `inputId`
     * in encoded mode.
     */
    private function getCropperConfig(): array
    {
        $labels = [
            'apply' => Yii::t(self::TRANSLATION_CATEGORY, 'Apply'),
            'cancel' => Yii::t(self::TRANSLATION_CATEGORY, 'Cancel'),
            'flipHorizontal' => Yii::t(self::TRANSLATION_CATEGORY, 'Flip horizontal'),
            'flipVertical' => Yii::t(self::TRANSLATION_CATEGORY, 'Flip vertical'),
            'free' => Yii::t(self::TRANSLATION_CATEGORY, 'Free'),
            'reset' => Yii::t(self::TRANSLATION_CATEGORY, 'Reset'),
            'rotateLeft' => Yii::t(self::TRANSLATION_CATEGORY, 'Rotate left'),
            'rotateRight' => Yii::t(self::TRANSLATION_CATEGORY, 'Rotate right'),
            'title' => Yii::t(self::TRANSLATION_CATEGORY, 'Edit image'),
            'zoomIn' => Yii::t(self::TRANSLATION_CATEGORY, 'Zoom in'),
            'zoomOut' => Yii::t(self::TRANSLATION_CATEGORY, 'Zoom out'),
        ];

        $custom = $this->cropper['labels'] ?? [];

        $config = array_replace(
            [
                'aspectRatio' => $this->cropAspectRatio,
                'aspectRatios' => self::ASPECT_RATIOS,
                'rotateFlip' => $this->cropRotateFlip,
                'labels' => [],
                'options' => [],
            ],
            $this->cropper,
        );

        $config['labels'] = array_replace($labels, is_array($custom) ? $custom : []);
        $config['options'] = self::object($config['options']);
        $config['inputId'] = $this->encoded ? null : "{$this->inputId}-crop";

        return $config;
    }

    /**
     * Returns the seeded entries with relative `poster` and `pdf` URLs converted to absolute URLs.
     *
     * A URL with a URI scheme, such as `https:`, `data:` or `blob:`, and a protocol-relative URL are kept as given.
     *
     * @return list<array<string, mixed>> Entries in their configured order.
     */
    private function getEntries(): array
    {
        $entries = [];

        foreach ($this->entries as $entry) {
            foreach (['poster', 'pdf'] as $key) {
                $url = $entry[$key] ?? null;

                if (is_string($url) && $url !== '' && preg_match('/^[a-z][a-z\d+.-]*:/i', $url) !== 1) {
                    $entry[$key] = Url::to($url, true);
                }
            }

            $entries[] = $entry;
        }

        return $entries;
    }

    /**
     * Returns the extension options derived from the typed properties, with {@see $extensions} merged last.
     *
     * @return array<string, mixed>|stdClass Extension options keyed by extension name, or an empty object.
     */
    private function getExtensions(): array|stdClass
    {
        $derived = array_filter(
            [
                'FileSizeValidator' => self::filled(['minSize' => $this->minFileSize, 'maxSize' => $this->maxFileSize]),
                'FileMimeTypeValidator' => $this->acceptedFileTypes === [] ? null : ['accept' => $this->acceptedFileTypes],
                'ListCountValidator' => self::filled(['minFiles' => $this->minFiles, 'maxFiles' => $this->maxFiles]),
                'ListSizeValidator' => self::filled(['maxListSize' => $this->maxTotalFileSize]),
                'FileNameTransform' => $this->rename,
                'ImageBitmapTransform' => $this->imageTransform === [] ? null : $this->imageTransform,
                'MediaResolutionValidator' => $this->imageResolution === [] ? null : $this->imageResolution,
            ],
            static fn(array|null $options): bool => $options !== null,
        );

        $extensions = $derived;

        foreach ($this->extensions as $name => $options) {
            $extensions[$name] = is_array($options) ? array_replace($derived[$name] ?? [], $options) : $options;
        }

        return $extensions === []
            ? new stdClass()
            : array_map(self::object(...), $extensions);
    }

    /**
     * Returns the input name of the model attribute, or {@see $name} when the widget has no model.
     *
     * @return string Input name, or an empty string when neither a model attribute nor a name is set.
     */
    private function getInputName(): string
    {
        if ($this->model instanceof Model && is_string($this->attribute)) {
            return Html::getInputName($this->model, $this->attribute);
        }

        return is_string($this->name)
            ? $this->name
            : '';
    }

    /**
     * Returns the FilePond locale for the application language, with {@see $locale} merged last.
     *
     * @throws RuntimeException if the bundled FilePond locale cannot be loaded.
     *
     * @return array<array-key, mixed> Locale strings keyed by message name.
     */
    private function getLocale(): array
    {
        return [
            ...FilePondLocale::load(Yii::$app->language),
            ...$this->locale,
        ];
    }

    /**
     * Returns the PDF preview configuration: the height in CSS pixels and the translated accessible name of the
     * preview frame.
     *
     * @return array<string, mixed> PDF preview configuration.
     */
    private function getPdfPreviewConfig(): array
    {
        return [
            'height' => $this->pdfPreviewHeight,
            'labels' => [
                'title' => Yii::t(self::TRANSLATION_CATEGORY, 'PDF preview'),
            ],
        ];
    }

    /**
     * Returns an empty JSON object for an empty array, so options always encode as objects.
     *
     * @param mixed $value Option value.
     *
     * @return mixed The value, or an empty object when it is an empty array.
     */
    private static function object(mixed $value): mixed
    {
        return $value === []
            ? new stdClass()
            : $value;
    }

    /**
     * Renders the `<file-pond>` host with the native file input, plus the hidden crop input in multipart crop mode.
     *
     * Classes and other widget options go on the host, without `form-control`, because FilePond removes the native
     * input once it upgrades the element. The `disabled` and `form` options also go on the native input, so it is
     * disabled and posts with the named form before the upgrade and without JavaScript. A string `form` option also
     * goes on the crop input, so the crop is posted with the form that receives the files.
     *
     * @return string Rendered markup.
     */
    private function renderElement(): string
    {
        $attributes = $this->options;

        $class = $attributes['class'] ?? '';

        $classes = preg_split('/\s+/', is_string($class) ? $class : '', -1, PREG_SPLIT_NO_EMPTY);

        unset(
            $attributes['class'],
            $attributes['id'],
            $attributes['multiple'],
            $attributes['name'],
            $attributes['placeholder'],
            $attributes['required'],
            $attributes['value'],
        );

        CSSClass::add($attributes, ['filepond', ...array_diff($classes === false ? [] : $classes, ['form-control'])]);

        $input = InputFile::tag()
            ->id($this->inputId)
            ->name($this->getInputName())
            ->accept($this->acceptedFileTypes === [] ? null : implode(',', $this->acceptedFileTypes))
            ->multiple($this->multiple ? true : null)
            ->required($this->required ? true : null)
            ->attributes(
                [
                    'disabled' => $attributes['disabled'] ?? null,
                    'form' => $attributes['form'] ?? null,
                ],
            )
            ->render();

        $html = '<file-pond' . Attributes::render($attributes) . ">\n{$input}\n</file-pond>";

        if ($this->crop && $this->encoded === false) {
            $form = $attributes['form'] ?? null;

            $html .= "\n" . InputHidden::tag()
                ->id("{$this->inputId}-crop")
                ->name($this->getCropInputName())
                ->form(is_string($form) ? $form : null)
                ->render();
        }

        return $html;
    }
}
