<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\provider;

use yii2\extensions\filepond\tests\i18n\MessageTranslationTest;

/**
 * Data provider for {@see MessageTranslationTest} test cases.
 *
 * Provides the shipped translation languages and the sorted source messages of the `yii.filepond` category.
 */
final class MessageTranslationProvider
{
    /**
     * Source messages of the `yii.filepond` category, sorted.
     */
    public const array MESSAGES = [
        'Apply',
        'Cancel',
        'Edit image',
        'Flip horizontal',
        'Flip vertical',
        'Free',
        'PDF preview',
        'Reset',
        'Rotate left',
        'Rotate right',
        'The uploaded file is not a valid FilePond payload.',
        'Zoom in',
        'Zoom out',
    ];

    /**
     * @return iterable<string, array{string}>
     */
    public static function languages(): iterable
    {
        $languages = [
            'de',
            'es',
            'fr',
            'hy',
            'pl',
            'pt',
            'ru',
            'zh',
        ];

        foreach ($languages as $language) {
            yield $language => [$language];
        }
    }
}
