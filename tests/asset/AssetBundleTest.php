<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\asset;

use PHPUnit\Framework\Attributes\Group;
use ReflectionClass;
use Yii;
use yii2\extensions\filepond\asset\FilePondAsset;
use yii2\extensions\filepond\tests\support\TestCase;

use function dirname;

/**
 * Unit tests for {@see FilePondAsset} file selection and publishing.
 */
#[Group('asset')]
final class AssetBundleTest extends TestCase
{
    public function testMinifiedDefaultsToDebugMode(): void
    {
        $this->mockWebApplication();

        $bundle = new FilePondAsset();

        self::assertFalse(
            $bundle->minified,
            'Debug mode must disable minification.',
        );
        self::assertSame(
            ['yii2-filepond.css'],
            $bundle->css,
            'Readable stylesheet expected.',
        );
        self::assertSame(
            ['yii2-filepond.js'],
            $bundle->js,
            'Readable script expected.',
        );
    }

    public function testMinifiedSelectsMinFiles(): void
    {
        $this->mockWebApplication();

        $bundle = new FilePondAsset(['minified' => true]);

        self::assertSame(
            ['yii2-filepond.min.css'],
            $bundle->css,
            'Minified stylesheet expected.',
        );
        self::assertSame(
            ['yii2-filepond.min.js'],
            $bundle->js,
            'Minified script expected.',
        );
    }

    public function testPublishesBuildDirectory(): void
    {
        $this->mockWebApplication();

        $view = $this->view();

        $bundle = FilePondAsset::register($view);

        self::assertSame(
            '/assets/dist',
            $bundle->baseUrl,
            'Build directory must be published.',
        );
        self::assertFileExists(
            "{$bundle->basePath}/yii2-filepond.js",
            'Bundle script must be published.',
        );
        self::assertFileExists(
            "{$bundle->basePath}/yii2-filepond.min.css",
            'Both variants must be published.',
        );
        self::assertSame(
            [],
            $bundle->depends,
            'The bundle must be self-contained.',
        );
    }

    public function testSourcePathAliasIsResolved(): void
    {
        $this->mockWebApplication();

        $bundle = new FilePondAsset(['sourcePath' => '@runtime/dist/']);

        self::assertSame(
            Yii::getAlias('@runtime') . '/dist',
            $bundle->sourcePath,
            'Alias must be resolved without a trailing slash.',
        );
    }

    public function testSourcePathPointsToBuildDirectory(): void
    {
        $this->mockWebApplication();

        $bundle = new FilePondAsset();

        self::assertSame(
            dirname((string) (new ReflectionClass(FilePondAsset::class))->getFileName()) . '/dist',
            $bundle->sourcePath,
            'Source path must be the build directory.',
        );
    }
}
