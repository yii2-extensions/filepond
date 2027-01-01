<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\support\stub;

use GdImage;

use function array_key_exists;
use function get_debug_type;
use function is_int;
use function is_resource;
use function is_string;
use function max;

/**
 * Stateful stub for internal functions mocked in the `file` and `i18n` namespaces.
 *
 * Each function delegates to the native implementation unless a test registers an override through
 * {@see MockerFunctions::override()}.
 */
final class MockerFunctions
{
    /**
     * @var array<string, string> Debug type of the first argument of the last call, keyed by function name.
     */
    private static array $arguments = [];
    /**
     * @var array<string, int> Number of calls, keyed by function name.
     */
    private static array $calls = [];
    /**
     * @var array<string, mixed> Return values keyed by function name.
     */
    private static array $overrides = [];

    /**
     * Returns the debug type of the first argument passed to the last call of a mocked function.
     */
    public static function argumentType(string $function): string|null
    {
        return self::$arguments[$function] ?? null;
    }

    /**
     * Returns the number of calls of a mocked function since the last reset.
     */
    public static function calls(string $function): int
    {
        return self::$calls[$function] ?? 0;
    }

    /**
     * @return array<string, mixed>|false
     */
    public static function exif_read_data(mixed $file): array|false
    {
        self::$arguments['exif_read_data'] = get_debug_type($file);

        if (array_key_exists('exif_read_data', self::$overrides)) {
            /**
             * @var array<string, mixed>|false
             */
            return self::$overrides['exif_read_data'];
        }

        /**
         * @var array<string, mixed>|false
         */
        return is_string($file) || is_resource($file) ? @\exif_read_data($file) : false;
    }

    public static function extension_loaded(string $extension): bool
    {
        if (array_key_exists('extension_loaded', self::$overrides)) {
            return (bool) self::$overrides['extension_loaded'];
        }

        return \extension_loaded($extension);
    }

    public static function file_put_contents(string $filename, mixed $data, int $flags): int|false
    {
        if (array_key_exists('file_put_contents', self::$overrides)) {
            /**
             * @var false|int
             */
            return self::$overrides['file_put_contents'];
        }

        return \file_put_contents($filename, $data, $flags);
    }

    /**
     * @return false|resource
     */
    public static function fopen(string $filename, string $mode): mixed
    {
        if (array_key_exists('fopen', self::$overrides)) {
            return false;
        }

        return \fopen($filename, $mode);
    }

    public static function function_exists(string $function): bool
    {
        $key = "function_exists:{$function}";

        if (array_key_exists($key, self::$overrides)) {
            return (bool) self::$overrides[$key];
        }

        return \function_exists($function);
    }

    /**
     * @return array<array-key, mixed>|false
     */
    public static function getimagesizefromstring(string $data): array|false
    {
        self::$arguments['getimagesizefromstring'] = get_debug_type($data);

        if (array_key_exists('getimagesizefromstring', self::$overrides)) {
            /**
             * @var array<array-key, mixed>|false
             */
            return self::$overrides['getimagesizefromstring'];
        }

        return @\getimagesizefromstring($data);
    }

    public static function imagecreate(int $width, int $height): GdImage|false
    {
        if (array_key_exists('imagecreate', self::$overrides)) {
            /**
             * @var false|GdImage
             */
            return self::$overrides['imagecreate'];
        }

        return \imagecreate(max(1, $width), max(1, $height));
    }

    public static function imagecreatefromstring(string $data): GdImage|false
    {
        self::$arguments['imagecreatefromstring'] = get_debug_type($data);

        if (array_key_exists('imagecreatefromstring', self::$overrides)) {
            /**
             * @var false|GdImage
             */
            return self::$overrides['imagecreatefromstring'];
        }

        return @\imagecreatefromstring($data);
    }

    /**
     * @param array<array-key, mixed> $rectangle
     */
    public static function imagecrop(GdImage $image, array $rectangle): GdImage|false
    {
        if (array_key_exists('imagecrop', self::$overrides)) {
            /**
             * @var false|GdImage
             */
            return self::$overrides['imagecrop'];
        }

        return \imagecrop(
            $image,
            [
                'x' => self::int($rectangle['x'] ?? 0),
                'y' => self::int($rectangle['y'] ?? 0),
                'width' => self::int($rectangle['width'] ?? 0),
                'height' => self::int($rectangle['height'] ?? 0),
            ],
        );
    }

    public static function imagerotate(GdImage $image, float $angle, int $backgroundColor): GdImage|false
    {
        if (array_key_exists('imagerotate', self::$overrides)) {
            /**
             * @var false|GdImage
             */
            return self::$overrides['imagerotate'];
        }

        return \imagerotate($image, $angle, $backgroundColor);
    }

    public static function imagewebp(GdImage $image, mixed $file, int $quality): bool
    {
        if (array_key_exists('imagewebp', self::$overrides)) {
            return (bool) self::$overrides['imagewebp'];
        }

        return \imagewebp($image, is_string($file) ? $file : null, $quality);
    }

    public static function is_writable(string $filename): bool
    {
        if (array_key_exists('is_writable', self::$overrides)) {
            return (bool) self::$overrides['is_writable'];
        }

        return \is_writable($filename);
    }

    /**
     * Registers a fixed return value for a mocked function.
     *
     * Use `function_exists:<name>` to override the existence check of one specific function.
     */
    public static function override(string $function, mixed $value): void
    {
        self::$overrides[$function] = $value;
    }

    public static function realpath(string $path): string|false
    {
        self::$calls['realpath'] = self::calls('realpath') + 1;

        if (array_key_exists('realpath', self::$overrides)) {
            /**
             * @var false|string
             */
            return self::$overrides['realpath'];
        }

        return \realpath($path);
    }

    /**
     * Removes every registered override.
     */
    public static function reset(): void
    {
        self::$arguments = [];
        self::$calls = [];
        self::$overrides = [];
    }

    private static function int(mixed $value): int
    {
        return is_int($value) ? $value : 0;
    }
}
