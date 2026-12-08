<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\provider;

use yii2\extensions\filepond\exception\Message;
use yii2\extensions\filepond\tests\file\EncodedFileUploadTest;

/**
 * Data provider for {@see EncodedFileUploadTest} test cases.
 */
final class EncodedFileUploadProvider
{
    /**
     * @return iterable<string, array{int, int}>
     */
    public static function countMismatches(): iterable
    {
        yield 'more entries than uploads' => [
            2,
            1,
        ];
        yield 'fewer entries than uploads' => [
            1,
            2,
        ];
        yield 'entries without uploads' => [
            1,
            0,
        ];
    }

    /**
     * @return iterable<string, array{string|null}>
     */
    public static function emptyCropInputs(): iterable
    {
        yield 'null' => [null];
        yield 'empty string' => [''];
        yield 'empty array' => ['[]'];
        yield 'empty object' => ['{}'];
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function invalidCropInputs(): iterable
    {
        yield 'scalar payload' => [
            '1',
            Message::CROP_INPUT_INVALID_PAYLOAD->getMessage(),
        ];
        yield 'string payload' => [
            '"a.png"',
            Message::CROP_INPUT_INVALID_PAYLOAD->getMessage(),
        ];
        yield 'object payload' => [
            '{"name":"a.png"}',
            Message::CROP_INPUT_INVALID_PAYLOAD->getMessage(),
        ];
        yield 'scalar entry' => [
            '[1]',
            Message::CROP_INPUT_INVALID_ENTRY->getMessage(0, 'int'),
        ];
        yield 'null entry' => [
            '[null]',
            Message::CROP_INPUT_INVALID_ENTRY->getMessage(0, 'null'),
        ];
        yield 'missing name' => [
            '[{"size":3}]',
            Message::CROP_INPUT_INVALID_KEY->getMessage(0, 'name', 'string'),
        ];
        yield 'non-string name' => [
            '[{"name":1,"size":3}]',
            Message::CROP_INPUT_INVALID_KEY->getMessage(0, 'name', 'string'),
        ];
        yield 'missing size' => [
            '[{"name":"a.png"}]',
            Message::CROP_INPUT_INVALID_KEY->getMessage(0, 'size', 'int'),
        ];
        yield 'string size' => [
            '[{"name":"a.png","size":"3"}]',
            Message::CROP_INPUT_INVALID_KEY->getMessage(0, 'size', 'int'),
        ];
        yield 'float size' => [
            '[{"name":"a.png","size":3.5}]',
            Message::CROP_INPUT_INVALID_KEY->getMessage(0, 'size', 'int'),
        ];
        yield 'string crop' => [
            '[{"name":"a.png","size":3,"crop":"x"}]',
            Message::CROP_INPUT_INVALID_KEY->getMessage(0, 'crop', 'object|null'),
        ];
        yield 'second entry' => [
            '[{"name":"a.png","size":3,"crop":null},{"name":"b.png","size":false}]',
            Message::CROP_INPUT_INVALID_KEY->getMessage(1, 'size', 'int'),
        ];
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function normalizedNames(): iterable
    {
        yield 'unchanged name' => [
            'avatar.png',
            'avatar.png',
        ];
        yield 'quote encoded by the browser' => [
            'portrait"2026.png',
            'portrait%222026.png',
        ];
        yield 'backslash treated as a path by PHP' => [
            'summer\\2026.png',
            '2026.png',
        ];
    }
}
