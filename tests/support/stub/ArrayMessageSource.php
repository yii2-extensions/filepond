<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\support\stub;

use yii\i18n\MessageSource;

/**
 * Message source serving configured translations for every language, for partial translation tests.
 */
final class ArrayMessageSource extends MessageSource
{
    /**
     * @var array<string, string> Translations keyed by source message.
     */
    public array $messages = [];

    /**
     * @return array<string, string>
     */
    protected function loadMessages($category, $language): array
    {
        return $this->messages;
    }
}
