<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\file;

use InvalidArgumentException;
use JsonException;
use PHPUnit\Framework\Attributes\{DataProviderExternal, Group};
use RuntimeException;
use yii\web\UploadedFile;
use yii2\extensions\filepond\exception\Message;
use yii2\extensions\filepond\file\EncodedFile;
use yii2\extensions\filepond\tests\provider\EncodedFileUploadProvider;
use yii2\extensions\filepond\tests\support\TestCase;

use function array_map;
use function file_put_contents;
use function is_dir;
use function json_decode;
use function json_encode;
use function json_last_error_msg;
use function mkdir;
use function strlen;

/**
 * Unit tests for {@see EncodedFile} creation from multipart uploads and the companion crop input.
 *
 * {@see EncodedFileUploadProvider} for test case data providers.
 */
#[Group('file')]
final class EncodedFileUploadTest extends TestCase
{
    private const array CROP = [
        'rect' => [
            'x' => 1,
            'y' => 2,
            'width' => 3,
            'height' => 4,
        ],
        'aspectRatio' => 1,
    ];

    public function testFromUploadedFileReadsTemporaryFile(): void
    {
        $file = EncodedFile::fromUploadedFile(self::upload('Photo.JPG', 'abc', 'image/jpeg'));

        self::assertSame(
            'Photo.JPG',
            $file->name,
            'Client name must be kept.',
        );
        self::assertSame(
            'image/jpeg',
            $file->type,
            'Client type must be kept.',
        );
        self::assertSame(
            'abc',
            $file->getData(),
            'Content must come from the temporary file.',
        );
        self::assertSame(
            [],
            $file->metadata,
            'Metadata must default to empty.',
        );
    }

    public function testFromUploadedFilesAssignsDuplicateEntriesInOrder(): void
    {
        $second = self::CROP;
        $second['rect']['x'] = 9;

        $files = EncodedFile::fromUploadedFiles(
            [
                self::upload('a.png', 'abc', name: 'first'),
                self::upload('a.png', 'xyz', name: 'second'),
            ],
            self::json(
                [
                    [
                        'name' => 'a.png',
                        'size' => 3,
                        'crop' => self::CROP,
                    ],
                    [
                        'name' => 'a.png',
                        'size' => 3,
                        'crop' => $second,
                    ],
                ],
            ),
        );

        self::assertSame(
            [['crop' => self::CROP], ['crop' => $second]],
            array_map(static fn(EncodedFile $file): array => $file->metadata, $files),
            'Each entry must be used once, in order.',
        );
    }

    public function testFromUploadedFilesAttachesCropToSecondDuplicateAfterUncroppedEntry(): void
    {
        $files = EncodedFile::fromUploadedFiles(
            [
                self::upload('a.png', 'abc', name: 'first'),
                self::upload('a.png', 'xyz', name: 'second'),
            ],
            self::json(
                [
                    [
                        'name' => 'a.png',
                        'size' => 3,
                        'crop' => null,
                    ],
                    [
                        'name' => 'a.png',
                        'size' => 3,
                        'crop' => self::CROP,
                    ],
                ],
            ),
        );

        self::assertSame(
            [[], ['crop' => self::CROP]],
            array_map(static fn(EncodedFile $file): array => $file->metadata, $files),
            'Only the second upload may carry the crop.',
        );
        self::assertSame(
            ['abc', 'xyz'],
            array_map(static fn(EncodedFile $file): string => $file->getData(), $files),
            'Files must keep the upload order.',
        );
    }

    public function testFromUploadedFilesMatchesCropByNameAndSize(): void
    {
        $files = EncodedFile::fromUploadedFiles(
            [
                self::upload('a.png', 'abc', name: 'a'),
                self::upload('b.png', 'abcd', name: 'b'),
                self::upload('c.png', 'abc', name: 'c'),
                self::upload('d.png', 'abc', name: 'd'),
            ],
            self::json(
                [
                    [
                        'name' => 'kept.png',
                        'size' => 3,
                        'crop' => self::CROP,
                    ],
                    [
                        'name' => 'b.png',
                        'size' => 3,
                        'crop' => self::CROP,
                    ],
                    [
                        'name' => 'c.png',
                        'size' => 3,
                        'crop' => null,
                    ],
                    [
                        'name' => 'd.png',
                        'size' => 3,
                    ],
                    [
                        'name' => 'a.png',
                        'size' => 3,
                        'crop' => self::CROP,
                    ],
                ],
            ),
        );

        self::assertSame(
            ['a.png', 'b.png', 'c.png', 'd.png'],
            array_map(static fn(EncodedFile $file): string => $file->name, $files),
            'Files must keep the upload order.',
        );
        self::assertSame(
            [['crop' => self::CROP], [], [], []],
            array_map(static fn(EncodedFile $file): array => $file->metadata, $files),
            'Only entries matching name and size may attach a crop.',
        );
    }

    public function testFromUploadedFileStoresMetadata(): void
    {
        $file = EncodedFile::fromUploadedFile(
            self::upload('a.png', 'abc'),
            ['crop' => self::CROP],
        );

        self::assertSame(
            ['x' => 1, 'y' => 2, 'width' => 3, 'height' => 4],
            $file->getCropRectangle(),
            'Crop metadata must be readable.',
        );
    }

    #[DataProviderExternal(EncodedFileUploadProvider::class, 'emptyCropInputs')]
    public function testFromUploadedFilesWithoutCropInput(string|null $cropJson): void
    {
        $files = EncodedFile::fromUploadedFiles(
            [self::upload('a.png', 'abc')],
            $cropJson,
        );

        self::assertCount(
            1,
            $files,
            'Every upload must be returned.',
        );
        self::assertSame(
            [],
            $files[0]->metadata,
            'Uploads without crop input carry no metadata.',
        );
    }

    #[DataProviderExternal(EncodedFileUploadProvider::class, 'invalidCropInputs')]
    public function testThrowInvalidArgumentExceptionForInvalidCropInput(string $cropJson, string $message): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage($message);

        EncodedFile::fromUploadedFiles(
            [self::upload('a.png', 'abc')],
            $cropJson,
        );
    }

    public function testThrowInvalidArgumentExceptionForMalformedCropJson(): void
    {
        json_decode('[{');

        $error = json_last_error_msg();

        try {
            EncodedFile::fromUploadedFiles([], '[{');

            self::fail('Malformed JSON must be rejected.');
        } catch (InvalidArgumentException $exception) {
            self::assertSame(
                Message::CROP_INPUT_INVALID_JSON->getMessage($error),
                $exception->getMessage(),
                'Message must carry the JSON error.',
            );
            self::assertSame(
                4,
                $exception->getCode(),
                'Code must be the JSON error code.',
            );
            self::assertInstanceOf(
                JsonException::class,
                $exception->getPrevious(),
                'JSON exception must be chained.',
            );
        }
    }

    public function testThrowInvalidArgumentExceptionWhenUploadFailed(): void
    {
        $upload = self::upload('a.png', 'abc');

        $upload->error = UPLOAD_ERR_PARTIAL;

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage(
            Message::UPLOADED_FILE_ERROR->getMessage('a.png', UPLOAD_ERR_PARTIAL),
        );

        EncodedFile::fromUploadedFile($upload);
    }

    public function testThrowRuntimeExceptionWhenTemporaryFileIsMissing(): void
    {
        $upload = self::upload('a.png', 'abc');
        $upload->tempName = self::RUNTIME_PATH . '/missing.tmp';

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::UPLOADED_FILE_UNREADABLE->getMessage('a.png'),
        );

        EncodedFile::fromUploadedFile($upload);
    }

    public function testThrowRuntimeExceptionWhenTemporaryNameIsEmpty(): void
    {
        $upload = self::upload('a.png', 'abc');
        $upload->tempName = '';

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::UPLOADED_FILE_UNREADABLE->getMessage('a.png'),
        );

        EncodedFile::fromUploadedFile($upload);
    }

    /**
     * @param list<array<string, mixed>> $entries
     */
    private static function json(array $entries): string
    {
        return json_encode($entries, JSON_THROW_ON_ERROR);
    }

    private static function upload(
        string $clientName,
        string $content,
        string $type = 'image/png',
        string $name = 'upload',
    ): UploadedFile {
        $directory = self::RUNTIME_PATH . '/uploads';

        if (!is_dir($directory)) {
            mkdir($directory, 0o777, true);
        }

        $path = "{$directory}/{$name}.tmp";

        file_put_contents($path, $content);

        return new UploadedFile(
            [
                'name' => $clientName,
                'tempName' => $path,
                'type' => $type,
                'size' => strlen($content),
                'error' => UPLOAD_ERR_OK,
            ],
        );
    }
}
