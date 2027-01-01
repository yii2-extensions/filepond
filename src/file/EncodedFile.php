<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\file;

use finfo;
use InvalidArgumentException;
use JsonException;
use RuntimeException;
use yii\web\UploadedFile;
use yii2\extensions\filepond\exception\Message;

use function array_is_list;
use function array_map;
use function array_values;
use function base64_decode;
use function count;
use function file_get_contents;
use function get_debug_type;
use function is_array;
use function is_float;
use function is_int;
use function is_string;
use function json_decode;
use function pathinfo;
use function round;
use function str_starts_with;
use function strlen;
use function strtolower;
use function trim;

/**
 * Represents a file submitted through the FilePond widget, either as an encoded JSON payload or as a multipart upload.
 *
 * Encoded mode posts one JSON object per file, `{name, type, data, metadata}`, where `data` is the base64 content and
 * `metadata.crop` the optional crop state; {@see fromInput()} decodes it, and {@see partition()} also separates the
 * plain `value` strings posted for kept seeded entries. Multipart mode posts regular uploads plus a
 * companion crop input; {@see fromUploadedFiles()} reads them. Both produce the same object, so
 * {@see ImageCropper} and {@see FileSaver} handle either mode.
 */
final readonly class EncodedFile
{
    /**
     * Creates a file from validated payload values.
     */
    private function __construct(
        /**
         * Client file name.
         */
        public string $name,
        /**
         * Client MIME type as reported by the browser.
         */
        public string $type,
        /**
         * File metadata, such as the `crop` state written by the crop editor.
         *
         * @var array<string, mixed>
         */
        public array $metadata,
        /**
         * Decoded binary content.
         */
        private string $data,
    ) {}

    /**
     * Creates a file from a decoded encoded-mode payload.
     *
     * @param array<array-key, mixed> $payload Payload with `name` and base64 `data`, plus optional `type` and
     * `metadata`.
     *
     * @throws InvalidArgumentException if a key has an unexpected type or `data` is not valid base64.
     *
     * @return self File with decoded content.
     */
    public static function fromArray(array $payload): self
    {
        $name = $payload['name'] ?? null;
        $type = $payload['type'] ?? '';
        $data = $payload['data'] ?? null;
        $metadata = $payload['metadata'] ?? [];

        if (!is_string($name)) {
            throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_KEY->getMessage('name', 'string'),
            );
        }

        if (!is_string($type)) {
            throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_KEY->getMessage('type', 'string'),
            );
        }

        if (!is_string($data)) {
            throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_KEY->getMessage('data', 'string'),
            );
        }

        if (!is_array($metadata)) {
            throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_KEY->getMessage('metadata', 'array'),
            );
        }

        $binary = base64_decode($data, true);

        if ($binary === false) {
            throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_BASE64->getMessage(),
            );
        }

        /**
         * @var array<string, mixed> $metadata
         */
        return new self($name, $type, $metadata, $binary);
    }

    /**
     * Creates the files submitted by one FilePond input.
     *
     * Accepts the raw request value: a JSON string for single inputs, a list of JSON strings or decoded payloads
     * for multiple inputs, and `null` or empty values when nothing was selected. Kept files of seeded entries, which
     * post their plain `value` string, are rejected; use {@see partition()} for inputs that may contain them.
     *
     * @param mixed $input Request value of the FilePond input.
     *
     * @throws InvalidArgumentException if the value or one of its entries is not a valid payload.
     *
     * @return list<self> Decoded files, empty when nothing was submitted.
     */
    public static function fromInput(mixed $input): array
    {
        $files = [];

        foreach (self::items($input) as $item) {
            $files[] = self::fromItem($item);
        }

        return $files;
    }

    /**
     * Creates a file from the JSON string submitted for one file in encoded mode.
     *
     * @param string $json JSON object with `name`, `type`, `data`, and optional `metadata`.
     *
     * @throws InvalidArgumentException if the JSON is malformed or is not an object.
     *
     * @return self File with decoded content.
     */
    public static function fromJson(string $json): self
    {
        try {
            $payload = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_JSON->getMessage($exception->getMessage()),
                $exception->getCode(),
                $exception,
            );
        }

        if (!is_array($payload)) {
            throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_PAYLOAD->getMessage(get_debug_type($payload)),
            );
        }

        return self::fromArray($payload);
    }

    /**
     * Creates a file from a multipart upload, reading its temporary file.
     *
     * @param UploadedFile $file Uploaded file, for example from {@see UploadedFile::getInstance()}.
     * @param array<string, mixed> $metadata File metadata, such as `['crop' => ['rect' => [...], 'aspectRatio' => 1]]`.
     *
     * @throws InvalidArgumentException if the upload reports a PHP upload error.
     * @throws RuntimeException if the temporary file cannot be read.
     *
     * @return self File with the uploaded content, client name, and client MIME type.
     */
    public static function fromUploadedFile(UploadedFile $file, array $metadata = []): self
    {
        if ($file->error !== UPLOAD_ERR_OK) {
            throw new InvalidArgumentException(
                Message::UPLOADED_FILE_ERROR->getMessage($file->name, $file->error),
            );
        }

        $data = $file->tempName === '' ? false : @file_get_contents($file->tempName);

        if ($data === false) {
            throw new RuntimeException(
                Message::UPLOADED_FILE_UNREADABLE->getMessage($file->name),
            );
        }

        return new self($file->name, $file->type, $metadata, $data);
    }

    /**
     * Creates the files of one multipart FilePond input, attaching the crop state posted in its companion crop input.
     *
     * The crop input holds a JSON array of `{name, size, crop}` entries, one per file the widget posted, in the order
     * of the uploads, where `crop` is the crop state, `{rect: {x, y, width, height}, aspectRatio}` plus `rotate`,
     * `flipX`, and `flipY` when the image was rotated or flipped, or `null`; it is empty when no file was cropped. The
     * entries are paired with the uploads by position, because PHP may change the client name of an upload, for
     * example `"` becomes `%22` and a `\` keeps only the part after it, so `name` only describes the file. Pass every
     * upload of the input, in the order PHP received them. A crop input with another number of entries than uploads,
     * or an entry whose `size` differs from the upload at its position, throws instead of attaching a crop to the wrong
     * file or dropping it.
     *
     * @param array<array-key, UploadedFile> $files Uploaded files, for example from {@see UploadedFile::getInstances()}.
     * @param string|null $cropJson Value of the companion crop input, or `null` or an empty string when absent.
     *
     * @throws InvalidArgumentException if an upload reports a PHP upload error, the crop input is malformed, or its
     * entries do not match the uploads in number or size.
     * @throws RuntimeException if a temporary file cannot be read.
     *
     * @return list<self> Files in upload order.
     */
    public static function fromUploadedFiles(array $files, string|null $cropJson): array
    {
        $entries = self::parseCropEntries($cropJson);
        $files = array_values($files);

        if ($entries === []) {
            return array_map(self::fromUploadedFile(...), $files);
        }

        if (count($files) > count($entries)) {
            throw self::countMismatch($entries, $files);
        }

        $result = [];

        foreach ($entries as $index => ['size' => $size, 'crop' => $crop]) {
            $file = $files[$index] ?? throw self::countMismatch($entries, $files);

            $upload = self::fromUploadedFile($file, $crop === null ? [] : ['crop' => $crop]);

            if ($upload->getSize() !== $size) {
                throw new InvalidArgumentException(
                    Message::CROP_INPUT_SIZE_MISMATCH->getMessage($index, $size, $upload->name, $upload->getSize()),
                );
            }

            $result[] = $upload;
        }

        return $result;
    }

    /**
     * Returns the crop rectangle stored by the Cropper.js editor, rounded to whole pixels.
     *
     * The rectangle is in pixels of the image as the editor showed it: the file with its EXIF orientation applied, then
     * mirrored by the crop state's `flipX` and `flipY` and rotated clockwise by its `rotate` degrees, when present.
     * Without those keys that is the file in its EXIF orientation. {@see ImageCropper::crop()} applies the whole state;
     * code that crops with another library must apply the flips and rotation before this rectangle.
     *
     * @return array{x: int, y: int, width: int, height: int}|null Rectangle, or `null` when the file was not cropped.
     */
    public function getCropRectangle(): array|null
    {
        $crop = $this->metadata['crop'] ?? null;

        $rect = is_array($crop) ? ($crop['rect'] ?? null) : null;

        $values = [];

        foreach (['x', 'y', 'width', 'height'] as $key) {
            $value = is_array($rect) ? ($rect[$key] ?? null) : null;

            if (!is_int($value) && !is_float($value)) {
                return null;
            }

            $values[$key] = (int) round($value);
        }

        if ($values['width'] <= 0 || $values['height'] <= 0) {
            return null;
        }

        return $values;
    }

    /**
     * Returns the decoded binary content.
     *
     * @return string File content.
     */
    public function getData(): string
    {
        return $this->data;
    }

    /**
     * Returns the lowercase extension of the client file name.
     *
     * @return string Extension without the dot, or an empty string.
     */
    public function getExtension(): string
    {
        return strtolower(pathinfo($this->name, PATHINFO_EXTENSION));
    }

    /**
     * Returns the MIME type detected from the content rather than the client-reported {@see $type}.
     *
     * @return string Detected MIME type, or `application/octet-stream` when detection fails.
     */
    public function getMimeType(): string
    {
        $mimeType = new finfo(FILEINFO_MIME_TYPE)->buffer($this->data);

        return is_string($mimeType) ? $mimeType : 'application/octet-stream';
    }

    /**
     * Returns the content size in bytes.
     *
     * @return int Size in bytes.
     */
    public function getSize(): int
    {
        return strlen($this->data);
    }

    /**
     * Splits the request value of one FilePond input into new files and the values of kept files.
     *
     * In encoded mode the widget posts one JSON object payload per new file and, for each seeded entry still in the
     * list, its plain `value` string, such as a stored file name. A string is a kept value when, after trimming, it
     * does not start with `{`; every other item is parsed exactly as {@see fromInput()} does, and `null` or
     * empty-string items are skipped.
     *
     * @param mixed $input Request value of the FilePond input.
     *
     * @throws InvalidArgumentException if the value or one of its payloads is not valid.
     *
     * @return array{files: list<self>, values: list<string>} Decoded files and kept values, each in submission order.
     */
    public static function partition(mixed $input): array
    {
        $files = [];
        $values = [];

        foreach (self::items($input) as $item) {
            if (is_string($item) && str_starts_with(trim($item), '{') === false) {
                $values[] = $item;
            } else {
                $files[] = self::fromItem($item);
            }
        }

        return [
            'files' => $files,
            'values' => $values,
        ];
    }

    /**
     * Returns a copy with different content, for example after server-side processing.
     *
     * @param string $data New binary content.
     * @param string|null $type New client MIME type, or `null` to keep the current one.
     * @param string|null $name New client file name, or `null` to keep the current one.
     *
     * @return self Copy with the replaced values.
     */
    public function withData(string $data, string|null $type = null, string|null $name = null): self
    {
        return new self($name ?? $this->name, $type ?? $this->type, $this->metadata, $data);
    }

    /**
     * Creates the exception for a crop input that lists another number of files than the uploads.
     *
     * @param list<mixed> $entries Crop input entries.
     * @param list<UploadedFile> $files Uploaded files.
     *
     * @return InvalidArgumentException Exception reporting both counts.
     */
    private static function countMismatch(array $entries, array $files): InvalidArgumentException
    {
        return new InvalidArgumentException(
            Message::CROP_INPUT_COUNT_MISMATCH->getMessage(count($entries), count($files)),
        );
    }

    /**
     * Creates a file from one item of the request value.
     *
     * @param mixed $item JSON string or decoded payload.
     *
     * @throws InvalidArgumentException if the item is neither a string nor an array, or is not a valid payload.
     *
     * @return self Decoded file.
     */
    private static function fromItem(mixed $item): self
    {
        return match (true) {
            is_string($item) => self::fromJson($item),
            is_array($item) => self::fromArray($item),
            default => throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_PAYLOAD->getMessage(get_debug_type($item)),
            ),
        };
    }

    /**
     * Returns the submitted items of the request value, skipping `null` and empty-string items.
     *
     * @param mixed $input Request value of the FilePond input.
     *
     * @throws InvalidArgumentException if the value is neither `null`, a string, nor an array.
     *
     * @return list<mixed> Items in submission order.
     */
    private static function items(mixed $input): array
    {
        if ($input === null || $input === '') {
            return [];
        }

        if (is_string($input)) {
            return [$input];
        }

        if (!is_array($input)) {
            throw new InvalidArgumentException(
                Message::ENCODED_FILE_INVALID_PAYLOAD->getMessage(get_debug_type($input)),
            );
        }

        $items = [];

        foreach ($input as $item) {
            if ($item !== null && $item !== '') {
                $items[] = $item;
            }
        }

        return $items;
    }

    /**
     * Decodes and validates the companion crop input.
     *
     * @param string|null $cropJson JSON array of `{name, size, crop}` entries, or `null` or an empty string.
     *
     * @throws InvalidArgumentException if the JSON is malformed, is not an array, or an entry has an invalid shape.
     *
     * @return list<array{size: int, crop: array<array-key, mixed>|null}> Validated entries, without the `name` that
     * only describes the file.
     */
    private static function parseCropEntries(string|null $cropJson): array
    {
        if ($cropJson === null || $cropJson === '') {
            return [];
        }

        try {
            $payload = json_decode($cropJson, true, flags: JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            throw new InvalidArgumentException(
                Message::CROP_INPUT_INVALID_JSON->getMessage($exception->getMessage()),
                $exception->getCode(),
                $exception,
            );
        }

        if (!is_array($payload) || !array_is_list($payload)) {
            throw new InvalidArgumentException(
                Message::CROP_INPUT_INVALID_PAYLOAD->getMessage(),
            );
        }

        $entries = [];

        foreach ($payload as $index => $entry) {
            if (!is_array($entry)) {
                throw new InvalidArgumentException(
                    Message::CROP_INPUT_INVALID_ENTRY->getMessage($index, get_debug_type($entry)),
                );
            }

            $name = $entry['name'] ?? null;
            $size = $entry['size'] ?? null;
            $crop = $entry['crop'] ?? null;

            if (!is_string($name)) {
                throw new InvalidArgumentException(
                    Message::CROP_INPUT_INVALID_KEY->getMessage($index, 'name', 'string'),
                );
            }

            if (!is_int($size)) {
                throw new InvalidArgumentException(
                    Message::CROP_INPUT_INVALID_KEY->getMessage($index, 'size', 'int'),
                );
            }

            if ($crop !== null && !is_array($crop)) {
                throw new InvalidArgumentException(
                    Message::CROP_INPUT_INVALID_KEY->getMessage($index, 'crop', 'object|null'),
                );
            }

            $entries[] = ['size' => $size, 'crop' => $crop];
        }

        return $entries;
    }
}
