<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests;

use PHPUnit\Framework\Attributes\{DataProviderExternal, Group};
use yii\base\InvalidConfigException;
use yii\helpers\Json;
use yii\web\{JsExpression, View};
use yii2\extensions\filepond\asset\FilePondAsset;
use yii2\extensions\filepond\exception\Message;
use yii2\extensions\filepond\FilePond;
use yii2\extensions\filepond\tests\provider\FilePondProvider;
use yii2\extensions\filepond\tests\support\stub\{ArrayMessageSource, TestForm};
use yii2\extensions\filepond\tests\support\TestCase;

use function array_filter;
use function array_keys;
use function array_map;
use function end;
use function file_get_contents;
use function implode;
use function is_array;
use function is_string;
use function json_decode;
use function strlen;
use function substr;

/**
 * Unit tests for {@see FilePond} markup rendering, runtime configuration, and locale resolution.
 *
 * {@see FilePondProvider} for test case data providers.
 */
#[Group('widget')]
final class FilePondTest extends TestCase
{
    private const string LOCALE_PATH = __DIR__ . '/../src/i18n/locale';
    private const string OPTION_KEYS_PATH = __DIR__ . '/support/extension-option-keys.json';

    public function testAcceptsDecimalAspectRatio(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'crop' => true,
                'cropAspectRatio' => '1.5:1',
                'view' => $view,
            ],
        );

        $cropper = self::config($view)['cropper'] ?? null;

        self::assertIsArray(
            $cropper,
            'Cropper configuration must be an object.',
        );
        self::assertSame(
            '1.5:1',
            $cropper['aspectRatio'] ?? null,
            'Decimal ratio must be accepted.',
        );
    }

    /**
     * @param array<string, mixed> $options
     */
    #[DataProviderExternal(FilePondProvider::class, 'cropFormOptions')]
    public function testCropInputFollowsFormOption(array $options, string $expected): void
    {
        $this->mockWebApplication();

        $html = FilePond::widget(
            [
                'name' => 'avatar',
                'crop' => true,
                'options' => $options,
                'view' => $this->view(),
            ],
        );

        self::assertSame(
            $expected,
            $html,
            'Crop input must belong to the same form as the host.',
        );
    }

    /**
     * @param array<string, mixed> $config
     */
    #[DataProviderExternal(FilePondProvider::class, 'cropInputNames')]
    public function testCropInputName(array $config, string $expected): void
    {
        $this->mockWebApplication();

        $html = FilePond::widget(
            [
                ...$config,
                'crop' => true,
                'view' => $this->view(),
            ],
        );

        self::assertStringEndsWith(
            "\n</file-pond>\n" . '<input id="w0-crop" name="' . $expected . '" type="hidden">',
            $html,
            'Hidden crop input must follow the host element.',
        );
    }

    public function testCropInputNameDerivesFromModelAttribute(): void
    {
        $this->mockWebApplication();

        $html = FilePond::widget(
            [
                'model' => new TestForm(),
                'attribute' => 'avatar',
                'crop' => true,
                'view' => $this->view(),
            ],
        );

        self::assertStringEndsWith(
            '<input id="testform-avatar-crop" name="TestForm[avatar_crop]" type="hidden">',
            $html,
            'Crop input must follow the model input name.',
        );
    }

    public function testCropperMergesCustomOptions(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'crop' => true,
                'cropAspectRatio' => '4:3',
                'cropper' => [
                    'aspectRatios' => ['free', '4:3'],
                    'labels' => ['apply' => 'Crop'],
                    'options' => ['container' => '#editor'],
                ],
                'view' => $view,
            ],
        );

        self::assertStringContainsString(
            '"cropper":{"aspectRatio":"4:3","aspectRatios":["free","4:3"],"rotateFlip":true,"labels":{"apply":"Crop",'
            . '"cancel":"Cancel","flipHorizontal":"Flip horizontal","flipVertical":"Flip vertical","free":"Free",'
            . '"reset":"Reset","rotateLeft":"Rotate left","rotateRight":"Rotate right","title":"Edit image",'
            . '"zoomIn":"Zoom in","zoomOut":"Zoom out"},"options":{"container":"#editor"},"inputId":"w0-crop"},'
            . '"pdfPreview":null});',
            self::script($view),
            'Custom presets, labels, and options must be merged over the defaults.',
        );
    }

    public function testCropperRendersDefaultsAndIgnoresNonArrayLabels(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'crop' => true,
                'cropper' => ['labels' => 'x'],
                'view' => $view,
            ],
        );

        self::assertStringContainsString(
            '"cropper":{"aspectRatio":null,"aspectRatios":["free","1:1","16:9","4:3","3:2"],"rotateFlip":true,'
            . '"labels":{"apply":"Apply","cancel":"Cancel","flipHorizontal":"Flip horizontal",'
            . '"flipVertical":"Flip vertical","free":"Free","reset":"Reset","rotateLeft":"Rotate left",'
            . '"rotateRight":"Rotate right","title":"Edit image","zoomIn":"Zoom in","zoomOut":"Zoom out"},'
            . '"options":{},"inputId":"w0-crop"},"pdfPreview":null});',
            self::script($view),
            'Defaults must be emitted with an empty options object.',
        );
    }

    public function testCropRotateFlipTurnsOffEditorTools(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'crop' => true,
                'cropRotateFlip' => false,
                'view' => $view,
            ],
        );

        $cropper = self::config($view)['cropper'] ?? null;

        self::assertIsArray(
            $cropper,
            'Cropper configuration must be an object.',
        );
        self::assertFalse(
            $cropper['rotateFlip'] ?? null,
            "Editor must receive 'rotateFlip' as 'false'.",
        );
    }

    public function testCropRotateFlipWithoutCropRendersNoCropper(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        $html = FilePond::widget(
            [
                'name' => 'file',
                'cropRotateFlip' => false,
                'view' => $view,
            ],
        );

        self::assertNull(
            self::config($view)['cropper'] ?? null,
            'Turning the tools off without the editor must not add one.',
        );
        self::assertStringNotContainsString(
            '-crop',
            $html,
            'No crop input must be rendered.',
        );
    }

    public function testDerivedExtensionOptionKeysMatchSharedFixture(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'acceptedFileTypes' => ['image/*'],
                'minFileSize' => 1,
                'maxFileSize' => 2,
                'minFiles' => 1,
                'maxFiles' => 2,
                'maxTotalFileSize' => 3,
                'view' => $view,
            ],
        );

        $extensions = self::config($view)['extensions'] ?? null;

        self::assertIsArray(
            $extensions,
            'Extensions must be an object.',
        );
        self::assertSame(
            json_decode((string) file_get_contents(self::OPTION_KEYS_PATH), true),
            array_map(static fn(mixed $options): array => is_array($options) ? array_keys($options) : [], $extensions),
            'Derived option keys must match the fixture that the JavaScript suite checks against FilePond.',
        );
    }

    public function testEncodedCropKeepsStateInPayload(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        $html = FilePond::widget(
            [
                'name' => 'avatar',
                'crop' => true,
                'encoded' => true,
                'view' => $view,
            ],
        );

        self::assertSame(
            "<file-pond class=\"filepond\">\n<input id=\"w0\" name=\"avatar\" type=\"file\">\n</file-pond>",
            $html,
            'Encoded mode must not render the hidden crop input.',
        );
        self::assertStringStartsWith(
            'yii2FilePond.create("w0", {"encoded":true,',
            self::script($view),
            'Encoded mode must be enabled.',
        );
        self::assertStringEndsWith(
            '"options":{},"inputId":null},"pdfPreview":null});',
            self::script($view),
            'Crop input ID must be null in encoded mode.',
        );
    }

    /**
     * @param array<string, mixed> $entry
     * @param array<string, mixed> $expected
     */
    #[DataProviderExternal(FilePondProvider::class, 'pdfUrls')]
    public function testEntriesConvertRelativePdfUrls(array $entry, array $expected): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'pdfPreview' => true,
                'entries' => [$entry],
                'view' => $view,
            ],
        );

        self::assertSame(
            [$expected],
            self::config($view)['entries'] ?? null,
            'Only relative PDF URLs must be made absolute.',
        );
    }

    /**
     * @param array<string, mixed> $entry
     * @param array<string, mixed> $expected
     */
    #[DataProviderExternal(FilePondProvider::class, 'posters')]
    public function testEntriesConvertRelativePosterUrls(array $entry, array $expected): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'entries' => ['first' => $entry],
                'view' => $view,
            ],
        );

        self::assertStringContainsString(
            ',"entries":[' . Json::htmlEncode($expected) . '],"cropper":null,"pdfPreview":null});',
            self::script($view),
            'Only relative poster URLs must be made absolute.',
        );
    }

    public function testEntriesKeepEveryEntryInConfiguredOrder(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'files',
                'multiple' => true,
                'entries' => [
                    'first' => [
                        'name' => 'a.png',
                        'poster' => '/a.png',
                        'value' => 'a',
                    ],
                    'second' => [
                        'name' => 'b.png',
                        'poster' => '/b.png',
                        'value' => 'b',
                    ],
                ],
                'view' => $view,
            ],
        );

        self::assertStringContainsString(
            ',"entries":[{"name":"a.png","poster":"https:\/\/example.com\/a.png","value":"a"},'
            . '{"name":"b.png","poster":"https:\/\/example.com\/b.png","value":"b"}],'
            . '"cropper":null,"pdfPreview":null});',
            self::script($view),
            'Every seeded entry must be emitted as a list in its configured order.',
        );
    }

    public function testExtensionsMergeLastPerExtension(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'minFileSize' => 1,
                'maxFileSize' => 10,
                'maxFiles' => 2,
                'rename' => [],
                'extensions' => [
                    'FileSizeValidator' => ['maxSize' => 20],
                    'ListCountValidator' => new JsExpression('window.listCount'),
                    'URLLoader' => [],
                    'Custom' => ['callback' => new JsExpression('(entry) => entry')],
                ],
                'view' => $view,
            ],
        );

        self::assertStringContainsString(
            ',"extensions":{"FileSizeValidator":{"minSize":1,"maxSize":20},"ListCountValidator":window.listCount,'
            . '"FileNameTransform":{},"URLLoader":{},"Custom":{"callback":(entry) => entry}},"entries":[],',
            self::script($view),
            'Extension options must be merged per extension, with empty options as objects.',
        );
    }

    public function testHostReceivesClassesAndAttributes(): void
    {
        $this->mockWebApplication();

        $html = FilePond::widget(
            [
                'name' => 'file',
                'options' => [
                    'class' => 'form-control custom',
                    'data-role' => 'upload',
                    'id' => 'upload',
                    'multiple' => true,
                    'name' => 'other',
                    'placeholder' => 'x',
                    'required' => true,
                    'value' => 'x',
                ],
                'view' => $this->view(),
            ],
        );

        self::assertSame(
            "<file-pond class=\"filepond custom\" data-role=\"upload\">\n"
            . "<input id=\"upload\" name=\"file\" type=\"file\">\n</file-pond>",
            $html,
            'Host must carry the classes and remaining attributes without form-control.',
        );
    }

    public function testImageResolutionPassesAspectRatioLimits(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'imageResolution' => [
                    'minWidth' => 200,
                    'minAspectRatio' => 1,
                    'maxAspectRatio' => 1.7778,
                ],
                'view' => $view,
            ],
        );

        self::assertStringContainsString(
            ',"extensions":{"MediaResolutionValidator":{"minWidth":200,"minAspectRatio":1,"maxAspectRatio":1.7778}},',
            self::script($view),
            'Aspect ratio limits must reach the MediaResolutionValidator unchanged.',
        );
    }

    public function testLocaleIgnoresPackageMessageSource(): void
    {
        $this->mockWebApplication(
            [
                'language' => 'xx',
                'components' => [
                    'i18n' => [
                        'translations' => [
                            FilePond::TRANSLATION_CATEGORY => [
                                'class' => ArrayMessageSource::class,
                                'messages' => [
                                    'Remove' => 'Discard',
                                    'Edit' => 'Modify',
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        );

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'view' => $view,
            ],
        );

        self::assertSame(
            self::bundledLocale('en-gb'),
            self::config($view)['locale'] ?? null,
            'FilePond texts must come from the bundled locale only.',
        );
    }

    #[DataProviderExternal(FilePondProvider::class, 'localeLanguages')]
    public function testLocaleMatchesBundledLocaleFile(string $language, string $code): void
    {
        $this->mockWebApplication(['language' => $language]);

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'view' => $view,
            ],
        );

        self::assertSame(
            self::bundledLocale($code),
            self::config($view)['locale'] ?? null,
            "Locale must equal the '{$code}' file.",
        );
    }

    public function testLocalePropertyIsMergedLast(): void
    {
        $this->mockWebApplication(['language' => 'es']);

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'file',
                'locale' => [
                    'descriptionBrowseDrop' => 'Suelta tus imágenes o [examina]',
                    'custom' => 'x',
                ],
                'view' => $view,
            ],
        );

        self::assertSame(
            [
                ...self::bundledLocale('es-es'),
                'descriptionBrowseDrop' => 'Suelta tus imágenes o [examina]',
                'custom' => 'x',
            ],
            self::config($view)['locale'] ?? null,
            'Overrides must replace keys in place and append new keys.',
        );
    }

    public function testModelWithoutAttributeFallsBackToName(): void
    {
        $this->mockWebApplication();

        $html = FilePond::widget(
            [
                'model' => new TestForm(),
                'name' => 'custom',
                'view' => $this->view(),
            ],
        );

        self::assertStringContainsString(
            'name="custom"',
            $html,
            'Name must be used without an attribute.',
        );
    }

    /**
     * @param array<string, mixed> $options
     */
    #[DataProviderExternal(FilePondProvider::class, 'nativeInputFormOptions')]
    public function testNativeInputFollowsDisabledAndFormOptions(array $options, string $expected): void
    {
        $this->mockWebApplication();

        $html = FilePond::widget(
            [
                'name' => 'avatar',
                'options' => $options,
                'view' => $this->view(),
            ],
        );

        self::assertSame(
            $expected,
            $html,
            'Native input must carry the disabled state and the form of the host.',
        );
    }

    public function testNonStringOptionIdFallsBackToWidgetId(): void
    {
        $this->mockWebApplication();

        $html = FilePond::widget(
            [
                'name' => 'file',
                'options' => ['id' => 42],
                'view' => $this->view(),
            ],
        );

        self::assertStringContainsString(
            '<input id="w0" name="file" type="file">',
            $html,
            'Widget id must be used when the option is not a string.',
        );
    }

    public function testPasteFalseTurnsOffPasteWithoutChangingMarkup(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        $html = FilePond::widget(
            [
                'name' => 'attachment',
                'paste' => false,
                'view' => $view,
            ],
        );

        self::assertSame(
            "<file-pond class=\"filepond\">\n<input id=\"w0\" name=\"attachment\" type=\"file\">\n</file-pond>",
            $html,
            'Markup must not change.',
        );
        self::assertFalse(
            self::config($view)['paste'] ?? null,
            "Paste must be emitted as 'false'.",
        );
    }

    public function testPdfPreviewEmitsDefaultHeightAndTitle(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        $html = FilePond::widget(
            [
                'name' => 'documents',
                'pdfPreview' => true,
                'view' => $view,
            ],
        );

        self::assertSame(
            "<file-pond class=\"filepond\">\n<input id=\"w0\" name=\"documents\" type=\"file\">\n</file-pond>",
            $html,
            'The preview must not change the markup.',
        );
        self::assertStringEndsWith(
            ',"cropper":null,"pdfPreview":{"height":320,"labels":{"title":"PDF preview"}}});',
            self::script($view),
            'Default height and title expected.',
        );
        self::assertSame(
            [],
            self::config($view)['extensions'] ?? null,
            'The runtime installs the preview extension itself.',
        );
    }

    public function testPdfPreviewEmitsHeightAndTranslatedTitle(): void
    {
        $this->mockWebApplication(['language' => 'es']);

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'documents',
                'pdfPreview' => true,
                'pdfPreviewHeight' => 1,
                'view' => $view,
            ],
        );

        self::assertSame(
            [
                'height' => 1,
                'labels' => ['title' => 'Vista previa del PDF'],
            ],
            self::config($view)['pdfPreview'] ?? null,
            'Configured height and translated title expected.',
        );
    }

    public function testPdfPreviewHeightWithoutPdfPreviewEmitsNoPreview(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'documents',
                'pdfPreviewHeight' => 480,
                'view' => $view,
            ],
        );

        self::assertArrayHasKey(
            'pdfPreview',
            self::config($view),
            'The key must always be emitted.',
        );
        self::assertNull(
            self::config($view)['pdfPreview'],
            'The preview stays off without pdfPreview.',
        );
    }

    public function testRegistersAssetAndDefaultConfigAtEndPosition(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        $html = FilePond::widget(
            [
                'name' => 'avatar',
                'view' => $view,
            ],
        );

        self::assertSame(
            "<file-pond class=\"filepond\">\n<input id=\"w0\" name=\"avatar\" type=\"file\">\n</file-pond>",
            $html,
            'Host must wrap the native input.',
        );
        self::assertArrayHasKey(
            FilePondAsset::class,
            $view->assetBundles,
            'Asset bundle must be registered.',
        );
        self::assertSame(
            'yii2FilePond.create("w0", {"encoded":false,"noAttribution":false,"paste":true,"workersUrl":null,"locale":'
            . Json::htmlEncode(self::bundledLocale('en-gb'))
            . ',"extensions":{},"entries":[],"cropper":null,"pdfPreview":null});',
            self::script($view),
            'Default configuration must match the runtime contract.',
        );
    }

    public function testRenderInputWithModel(): void
    {
        $this->mockWebApplication();

        $html = FilePond::widget(
            [
                'model' => new TestForm(),
                'attribute' => 'avatar',
                'view' => $this->view(),
            ],
        );

        self::assertSame(
            "<file-pond class=\"filepond\">\n<input id=\"testform-avatar\" name=\"TestForm[avatar]\" type=\"file\">\n"
            . '</file-pond>',
            $html,
            'Id and name must derive from the model.',
        );
    }

    public function testRendersRepresentativeConfiguration(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        $html = FilePond::widget(
            [
                'name' => 'Upload[files]',
                'multiple' => true,
                'required' => true,
                'acceptedFileTypes' => ['image/*', 'application/pdf'],
                'minFileSize' => 1024,
                'maxFileSize' => '5MB',
                'minFiles' => 1,
                'maxFiles' => 3,
                'maxTotalFileSize' => 10485760,
                'rename' => ['renameEntry' => new JsExpression('(entry) => entry.name')],
                'imageTransform' => ['width' => 1600, 'type' => 'image/webp'],
                'imageResolution' => ['minWidth' => 200],
                'crop' => true,
                'cropAspectRatio' => '1:1',
                'entries' => [
                    ['name' => 'a.jpg', 'size' => 1234, 'type' => 'image/jpeg', 'poster' => '/a.jpg', 'value' => 'a.jpg'],
                ],
                'noAttribution' => true,
                'workersUrl' => '/assets/dist/workers',
                'options' => ['class' => 'custom'],
                'view' => $view,
            ],
        );

        self::assertSame(
            "<file-pond class=\"filepond custom\">\n"
            . '<input id="w0" name="Upload[files][]" type="file" multiple accept="image/*,application/pdf" required>'
            . "\n</file-pond>\n"
            . '<input id="w0-crop" name="Upload[files_crop]" type="hidden">',
            $html,
            'Markup must match the runtime contract.',
        );
        self::assertSame(
            'yii2FilePond.create("w0", {"encoded":false,"noAttribution":true,"paste":true,'
            . '"workersUrl":"\/assets\/dist\/workers",'
            . '"locale":' . Json::htmlEncode(self::bundledLocale('en-gb')) . ',"extensions":{'
            . '"FileSizeValidator":{"minSize":1024,"maxSize":"5MB"},'
            . '"FileMimeTypeValidator":{"accept":["image\/*","application\/pdf"]},'
            . '"ListCountValidator":{"minFiles":1,"maxFiles":3},'
            . '"ListSizeValidator":{"maxListSize":10485760},'
            . '"FileNameTransform":{"renameEntry":(entry) => entry.name},'
            . '"ImageBitmapTransform":{"width":1600,"type":"image\/webp"},'
            . '"MediaResolutionValidator":{"minWidth":200}},'
            . '"entries":[{"name":"a.jpg","size":1234,"type":"image\/jpeg",'
            . '"poster":"https:\/\/example.com\/a.jpg","value":"a.jpg"}],'
            . '"cropper":{"aspectRatio":"1:1","aspectRatios":["free","1:1","16:9","4:3","3:2"],"rotateFlip":true,'
            . '"labels":{"apply":"Apply","cancel":"Cancel","flipHorizontal":"Flip horizontal",'
            . '"flipVertical":"Flip vertical","free":"Free","reset":"Reset","rotateLeft":"Rotate left",'
            . '"rotateRight":"Rotate right","title":"Edit image","zoomIn":"Zoom in","zoomOut":"Zoom out"},'
            . '"options":{},"inputId":"w0-crop"},"pdfPreview":null});',
            self::script($view),
            'Configuration must match the runtime contract.',
        );
    }

    #[DataProviderExternal(FilePondProvider::class, 'invalidAspectRatios')]
    public function testThrowInvalidConfigExceptionForMalformedAspectRatio(string $ratio): void
    {
        $this->mockWebApplication();

        $this->expectException(InvalidConfigException::class);
        $this->expectExceptionMessage(
            Message::INVALID_CROP_ASPECT_RATIO->getMessage($ratio),
        );

        new FilePond(
            [
                'name' => 'file',
                'crop' => true,
                'cropAspectRatio' => $ratio,
            ],
        );
    }

    #[DataProviderExternal(FilePondProvider::class, 'invalidPdfPreviewHeights')]
    public function testThrowInvalidConfigExceptionForNonPositivePdfPreviewHeight(int $height): void
    {
        $this->mockWebApplication();

        $this->expectException(InvalidConfigException::class);
        $this->expectExceptionMessage(
            Message::INVALID_PDF_PREVIEW_HEIGHT->getMessage($height),
        );

        new FilePond(
            [
                'name' => 'file',
                'pdfPreview' => true,
                'pdfPreviewHeight' => $height,
            ],
        );
    }

    public function testThrowInvalidConfigExceptionWhenCropAspectRatioWithoutCrop(): void
    {
        $this->mockWebApplication();

        $this->expectException(InvalidConfigException::class);
        $this->expectExceptionMessage(
            Message::CROP_ASPECT_RATIO_REQUIRES_CROP->getMessage(),
        );

        new FilePond(
            [
                'name' => 'file',
                'cropAspectRatio' => '1:1',
            ],
        );
    }

    public function testThrowInvalidConfigExceptionWhenCropperOptionsWithoutCrop(): void
    {
        $this->mockWebApplication();

        $this->expectException(InvalidConfigException::class);
        $this->expectExceptionMessage(
            Message::CROPPER_REQUIRES_CROP->getMessage(),
        );

        new FilePond(
            [
                'name' => 'file',
                'cropper' => ['aspectRatios' => ['1:1']],
            ],
        );
    }

    public function testTwoWidgetsRegisterIndependentScripts(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        FilePond::widget(
            [
                'name' => 'first',
                'maxFiles' => 1,
                'view' => $view,
            ],
        );
        FilePond::widget(
            [
                'name' => 'second',
                'maxFiles' => 3,
                'view' => $view,
            ],
        );

        $registered = $view->js[View::POS_END] ?? [];

        $scripts = implode("\n", array_filter(is_array($registered) ? $registered : [], is_string(...)));

        self::assertStringContainsString(
            'yii2FilePond.create("w0", {',
            $scripts,
            'First widget script expected.',
        );
        self::assertStringContainsString(
            '"ListCountValidator":{"maxFiles":1}',
            $scripts,
            'First options must be isolated.',
        );
        self::assertStringContainsString(
            'yii2FilePond.create("w1", {',
            $scripts,
            'Second widget script expected.',
        );
        self::assertStringContainsString(
            '"ListCountValidator":{"maxFiles":3}',
            $scripts,
            'Second options must be isolated.',
        );
    }

    /**
     * @return array<array-key, mixed>
     */
    private static function bundledLocale(string $code): array
    {
        $locale = require self::LOCALE_PATH . "/{$code}.php";

        return is_array($locale)
            ? $locale
            : [];
    }

    /**
     * @return array<array-key, mixed>
     */
    private static function config(View $view): array
    {
        $script = self::script($view);

        $prefix = 'yii2FilePond.create("w0", ';

        $config = json_decode(substr($script, strlen($prefix), -2), true);

        return is_array($config)
            ? $config
            : [];
    }

    private static function script(View $view): string
    {
        $registered = $view->js[View::POS_END] ?? [];

        $script = is_array($registered) ? end($registered) : false;

        return is_string($script)
            ? $script
            : '';
    }
}
