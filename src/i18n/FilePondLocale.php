<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\i18n;

use RuntimeException;
use yii2\extensions\filepond\exception\Message;

use function array_is_list;
use function explode;
use function is_array;
use function str_starts_with;
use function strtolower;
use function strtr;

/**
 * Resolves an application language to one of the FilePond 5 locales bundled in `src/i18n/locale` and loads it.
 *
 * Each locale is a PHP file returning FilePond's locale array, with its keys, `{{placeholders}}`, template objects and
 * unit maps. The upstream locales are generated from the FilePond package; `hy-am` and `ru-ru` are maintained by this
 * package. A locale is loaded at most once per request.
 */
final class FilePondLocale
{
    /**
     * Bundled locale codes, one file each.
     */
    public const array CODES = [
        'ar-ar',
        'bn-bd',
        'cs-cz',
        'da-dk',
        'de-de',
        'el-gr',
        'en-gb',
        'es-es',
        'fi-fi',
        'fr-fr',
        'hi-in',
        'hu-hu',
        'hy-am',
        'is-is',
        'it-it',
        'ja-jp',
        'ko-kr',
        'nb-no',
        'nl-nl',
        'pl-pl',
        'pt-pt',
        'ru-ru',
        'sv-se',
        'tr-tr',
        'uk-ua',
        'vi-vn',
        'zh-cn',
    ];
    /**
     * Locale code used when no bundled locale matches the language.
     */
    public const string FALLBACK = 'en-gb';

    /**
     * @var array<string, array<array-key, mixed>> Loaded locales keyed by locale code.
     */
    private static array $locales = [];

    /**
     * Returns the FilePond locale for the language.
     *
     * @param string $language Application language, such as `es`, `pt-BR`, or `zh_CN`.
     *
     * @throws RuntimeException if the locale file is missing or does not return an array keyed by message name.
     *
     * @return array<array-key, mixed> FilePond locale keyed by message name.
     */
    public static function load(string $language): array
    {
        $code = self::resolve($language);

        return self::$locales[$code] ??= self::read($code);
    }

    /**
     * Returns the bundled locale code closest to the language.
     *
     * The language is matched by its primary subtag, case-insensitively and with `_` treated as `-`: `es`, `es-ES`, and
     * `es-AR` resolve to `es-es`, `pt-BR` to `pt-pt`, `zh_TW` to `zh-cn`, and `ru` to `ru-ru`. Each bundled locale
     * has a distinct primary subtag. Languages without a bundled locale resolve to {@see FALLBACK}.
     *
     * @param string $language Application language.
     *
     * @return string Bundled locale code from {@see CODES}.
     */
    public static function resolve(string $language): string
    {
        $primary = explode('-', strtolower(strtr($language, '_', '-')))[0] . '-';

        foreach (self::CODES as $code) {
            if (str_starts_with($code, $primary)) {
                return $code;
            }
        }

        return self::FALLBACK;
    }

    /**
     * Loads one locale file.
     *
     * @param string $code Locale code from {@see CODES}.
     *
     * @throws RuntimeException if the file is missing or does not return an array keyed by message name.
     *
     * @return array<array-key, mixed> Locale keyed by message name.
     */
    private static function read(string $code): array
    {
        $file = __DIR__ . "/locale/{$code}.php";

        $path = realpath($file);

        if ($path === false) {
            throw new RuntimeException(
                Message::LOCALE_FILE_UNREADABLE->getMessage($file),
            );
        }

        $locale = require $path;

        if (!is_array($locale) || array_is_list($locale)) {
            throw new RuntimeException(
                Message::LOCALE_FILE_INVALID->getMessage($path),
            );
        }

        return $locale;
    }
}
