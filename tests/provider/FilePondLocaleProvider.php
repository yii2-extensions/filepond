<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\provider;

use yii2\extensions\filepond\i18n\FilePondLocale;
use yii2\extensions\filepond\tests\i18n\FilePondLocaleTest;

use function in_array;

/**
 * Data provider for {@see FilePondLocaleTest} test cases.
 */
final class FilePondLocaleProvider
{
    /**
     * Locale codes maintained by the package instead of generated from FilePond.
     */
    public const array PACKAGE_CODES = ['hy-am', 'ru-ru'];

    /**
     * @return iterable<string, array{string}>
     */
    public static function codes(): iterable
    {
        foreach (FilePondLocale::CODES as $code) {
            yield $code => [$code];
        }
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function invalidFiles(): iterable
    {
        $path = __DIR__ . '/../support/locale';

        yield 'scalar' => ["{$path}/scalar.php"];
        yield 'list' => ["{$path}/list.php"];
        yield 'empty array' => ["{$path}/empty.php"];
        yield 'no return value' => ["{$path}/no-return.php"];
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function languages(): iterable
    {
        yield 'exact code' => ['es-es', 'es-es'];
        yield 'exact code with uppercase region' => ['es-ES', 'es-es'];
        yield 'exact code with underscore' => ['zh_CN', 'zh-cn'];
        yield 'uppercase primary subtag' => ['PT-BR', 'pt-pt'];
        yield 'primary subtag' => ['es', 'es-es'];
        yield 'other region' => ['es-AR', 'es-es'];
        yield 'brazilian portuguese' => ['pt-BR', 'pt-pt'];
        yield 'traditional chinese' => ['zh-TW', 'zh-cn'];
        yield 'script and region' => ['zh-Hant-TW', 'zh-cn'];
        yield 'american english' => ['en-US', 'en-gb'];
        yield 'norwegian bokmal' => ['nb', 'nb-no'];
        yield 'last code' => ['zh', 'zh-cn'];
        yield 'russian' => ['ru', 'ru-ru'];
        yield 'russian with region' => ['ru-RU', 'ru-ru'];
        yield 'russian with other region and underscore' => ['RU_by', 'ru-ru'];
        yield 'armenian' => ['hy', 'hy-am'];
        yield 'armenian with region' => ['hy-AM', 'hy-am'];
        yield 'armenian uppercase with underscore' => ['HY_AM', 'hy-am'];
        yield 'language without bundled locale' => ['ka', 'en-gb'];
        yield 'primary subtag prefix only' => ['e', 'en-gb'];
        yield 'empty language' => ['', 'en-gb'];
    }

    /**
     * @return iterable<string, array{string, bool}>
     */
    public static function origins(): iterable
    {
        foreach (FilePondLocale::CODES as $code) {
            yield $code => [$code, in_array($code, self::PACKAGE_CODES, true)];
        }
    }
}
