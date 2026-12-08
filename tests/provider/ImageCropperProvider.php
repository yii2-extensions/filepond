<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\provider;

use yii2\extensions\filepond\tests\file\ImageCropperTest;

/**
 * Data provider for {@see ImageCropperTest} test cases.
 */
final class ImageCropperProvider
{
    /**
     * @return iterable<string, array{
     *     array{x: int, y: int, width: int, height: int},
     *     float|int,
     *     int,
     *     int,
     *     list<array{int, int}>,
     *     list<array{int, int}>,
     * }>
     */
    public static function aspectRatios(): iterable
    {
        yield 'square of a rectangle clamped to the image' => [
            ['x' => 0, 'y' => 0, 'width' => 100, 'height' => 100],
            1,
            8,
            8,
            [[0, 0], [3, 3]],
            [[4, 0], [0, 4]],
        ];
        yield 'square of a rectangle clamped on one side' => [
            ['x' => 0, 'y' => -4, 'width' => 12, 'height' => 12],
            1,
            8,
            8,
            [[0, 0], [5, 0]],
            [[6, 0]],
        ];
        yield 'rectangle inside the image kept as posted' => [
            ['x' => 0, 'y' => 0, 'width' => 12, 'height' => 8],
            1,
            12,
            8,
            [[0, 0], [7, 3]],
            [[8, 0], [0, 4]],
        ];
        yield 'wide ratio centered vertically' => [
            ['x' => 0, 'y' => 0, 'width' => 32, 'height' => 8],
            4,
            16,
            4,
            [[0, 0], [7, 1]],
            [[0, 2], [8, 0]],
        ];
        yield 'width rounded up' => [
            ['x' => 0, 'y' => 0, 'width' => 32, 'height' => 8],
            1.2,
            10,
            8,
            [[0, 0], [4, 3]],
            [[5, 0], [0, 4]],
        ];
        yield 'width rounded down' => [
            ['x' => 0, 'y' => 0, 'width' => 32, 'height' => 8],
            1.3,
            10,
            8,
            [[0, 0], [4, 3]],
            [[5, 0], [0, 4]],
        ];
        yield 'height rounded down' => [
            ['x' => 0, 'y' => 0, 'width' => 32, 'height' => 8],
            2.2,
            16,
            7,
            [[0, 0]],
            [[8, 0], [0, 4]],
        ];
        yield 'height rounded up' => [
            ['x' => 0, 'y' => 0, 'width' => 32, 'height' => 8],
            2.1,
            16,
            8,
            [[0, 0], [7, 3]],
            [[8, 0], [0, 7]],
        ];
        yield 'narrow ratio keeps one column' => [
            ['x' => 0, 'y' => 0, 'width' => 32, 'height' => 8],
            0.01,
            1,
            8,
            [[0, 0], [0, 3]],
            [[0, 4]],
        ];
        yield 'wide ratio keeps one row' => [
            ['x' => 0, 'y' => 0, 'width' => 32, 'height' => 8],
            100,
            16,
            1,
            [[0, 0], [7, 0]],
            [[8, 0]],
        ];
    }

    /**
     * @return iterable<string, array{mixed}>
     */
    public static function ignoredAspectRatios(): iterable
    {
        yield 'free selection' => [null];
        yield 'numeric string' => ['1'];
        yield 'zero' => [0];
        yield 'negative' => [-1];
        yield 'infinite' => [INF];
    }
}
