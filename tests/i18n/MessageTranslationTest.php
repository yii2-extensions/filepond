<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\i18n;

use FilesystemIterator;
use PHPUnit\Framework\Attributes\{DataProviderExternal, Group};
use PHPUnit\Framework\TestCase;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use SplFileInfo;
use yii2\extensions\filepond\tests\provider\MessageTranslationProvider;

use function array_diff;
use function array_keys;
use function array_unique;
use function array_values;
use function file_get_contents;
use function preg_match_all;
use function sort;

/**
 * Unit tests for the `yii.filepond` message translation files shipped in `messages/` and their source messages.
 *
 * {@see MessageTranslationProvider} for test case data providers.
 */
#[Group('i18n')]
final class MessageTranslationTest extends TestCase
{
    public function testMessagesMatchTranslationCallsInSource(): void
    {
        $messages = [];

        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator(__DIR__ . '/../../src', FilesystemIterator::SKIP_DOTS),
        );

        foreach ($files as $file) {
            if ($file instanceof SplFileInfo && $file->getExtension() === 'php') {
                preg_match_all(
                    "/Yii::t\\(\\s*(?:self|FilePond)::TRANSLATION_CATEGORY,\\s*'([^']+)'/",
                    (string) file_get_contents($file->getPathname()),
                    $matches,
                );

                $messages = [...$messages, ...$matches[1]];
            }
        }

        $messages = array_values(array_unique($messages));

        sort($messages);

        self::assertSame(
            MessageTranslationProvider::MESSAGES,
            $messages,
            'Package messages must match the category translation calls.',
        );
    }

    #[DataProviderExternal(MessageTranslationProvider::class, 'languages')]
    public function testTranslationFileHasEveryMessage(string $language): void
    {
        $messages = require __DIR__ . "/../../messages/{$language}/yii.filepond.php";

        self::assertIsArray(
            $messages,
            'Translation file must return an array.',
        );

        $keys = array_keys($messages);

        sort($keys);

        self::assertSame(
            MessageTranslationProvider::MESSAGES,
            $keys,
            'Key set must match the package messages.',
        );

        foreach ($messages as $message => $translation) {
            self::assertIsString(
                $translation,
                "Translation of '{$message}' must be a string.",
            );
            self::assertNotSame(
                '',
                $translation,
                "Translation of '{$message}' must not be empty.",
            );
            self::assertStringNotContainsString(
                '{{',
                $translation,
                "Translation of '{$message}' must not contain FilePond placeholders.",
            );
            self::assertSame(
                [],
                array_diff(self::placeholders($translation), self::placeholders((string) $message)),
                "Translation of '{$message}' must only use the source placeholders.",
            );
        }
    }

    /**
     * @return list<string>
     */
    private static function placeholders(string $message): array
    {
        preg_match_all('/\{(\w+)}/', $message, $matches);

        return $matches[1];
    }
}
