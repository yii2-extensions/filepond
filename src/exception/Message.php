<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\exception;

use function sprintf;

/**
 * Represents error message templates for exceptions thrown by the extension.
 *
 * Use {@see Message::getMessage()} to format a template with `sprintf()` arguments.
 */
enum Message: string
{
    /**
     * Error when a crop aspect ratio is configured without enabling the crop editor.
     *
     * Format: "The 'cropAspectRatio' option requires 'crop' to be enabled."
     */
    case CROP_ASPECT_RATIO_REQUIRES_CROP = "The 'cropAspectRatio' option requires 'crop' to be enabled.";
    /**
     * Error when the crop input lists a different number of files than the uploads it is paired with.
     *
     * Format: "Crop input lists %d files, but %d uploads were given."
     */
    case CROP_INPUT_COUNT_MISMATCH = 'Crop input lists %d files, but %d uploads were given.';

    /**
     * Error when a crop input entry is not a JSON object.
     *
     * Format: "Crop input entry %d must be a JSON object; received '%s'."
     */
    case CROP_INPUT_INVALID_ENTRY = "Crop input entry %d must be a JSON object; received '%s'.";

    /**
     * Error when the crop input cannot be decoded as JSON.
     *
     * Format: "Crop input is not valid JSON: '%s'."
     */
    case CROP_INPUT_INVALID_JSON = "Crop input is not valid JSON: '%s'.";

    /**
     * Error when a key of a crop input entry has an unexpected type.
     *
     * Format: "Crop input entry %d key '%s' must be of type '%s'."
     */
    case CROP_INPUT_INVALID_KEY = "Crop input entry %d key '%s' must be of type '%s'.";

    /**
     * Error when the crop input is not a JSON array of entries.
     *
     * Format: "Crop input must be a JSON array of entries."
     */
    case CROP_INPUT_INVALID_PAYLOAD = 'Crop input must be a JSON array of entries.';

    /**
     * Error when a crop input entry describes a file of another size than the upload at the same position.
     *
     * Format: "Crop input entry %d describes %d bytes, but upload '%s' at that position has %d bytes."
     */
    case CROP_INPUT_SIZE_MISMATCH = "Crop input entry %d describes %d bytes, but upload '%s' at that position has %d "
        . 'bytes.';

    /**
     * Error when cropper options are configured without enabling the crop editor.
     *
     * Format: "The 'cropper' options require 'crop' to be enabled."
     */
    case CROPPER_REQUIRES_CROP = "The 'cropper' options require 'crop' to be enabled.";

    /**
     * Error when the target directory cannot be created or written to.
     *
     * Format: "Directory '%s' is not writable."
     */
    case DIRECTORY_NOT_WRITABLE = "Directory '%s' is not writable.";

    /**
     * Error when the `data` key of an encoded file is not valid base64.
     *
     * Format: "Encoded file 'data' is not valid base64."
     */
    case ENCODED_FILE_INVALID_BASE64 = "Encoded file 'data' is not valid base64.";

    /**
     * Error when an encoded file payload cannot be decoded as JSON.
     *
     * Format: "Encoded file payload is not valid JSON: '%s'."
     */
    case ENCODED_FILE_INVALID_JSON = "Encoded file payload is not valid JSON: '%s'.";

    /**
     * Error when a required key of an encoded file has an unexpected type.
     *
     * Format: "Encoded file key '%s' must be of type '%s'."
     */
    case ENCODED_FILE_INVALID_KEY = "Encoded file key '%s' must be of type '%s'.";

    /**
     * Error when an encoded file payload is neither a JSON object nor an array.
     *
     * Format: "Encoded file payload must be a JSON object or an array; received '%s'."
     */
    case ENCODED_FILE_INVALID_PAYLOAD = "Encoded file payload must be a JSON object or an array; received '%s'.";

    /**
     * Error when a file cannot be written to disk.
     *
     * Format: "Unable to write file '%s'."
     */
    case FILE_WRITE_FAILED = "Unable to write file '%s'.";

    /**
     * Error when server-side cropping is requested without the GD extension.
     *
     * Format: "The 'gd' extension is required for server-side image cropping."
     */
    case GD_EXTENSION_REQUIRED = "The 'gd' extension is required for server-side image cropping.";

    /**
     * Error when source bytes exceed the processing budget before header parsing.
     *
     * Format: "Image '%s' exceeds the input byte limit of %d."
     */
    case IMAGE_BYTE_LIMIT_EXCEEDED = "Image '%s' exceeds the input byte limit of %d.";

    /**
     * Error when image data cannot be decoded by GD.
     *
     * Format: "Unable to decode image data of file '%s'."
     */
    case IMAGE_DECODE_FAILED = "Unable to decode image data of file '%s'.";

    /**
     * Error when either source axis exceeds the processing budget.
     *
     * Format: "Image '%s' exceeds the source dimension limit of %d."
     */
    case IMAGE_DIMENSION_LIMIT_EXCEEDED = "Image '%s' exceeds the source dimension limit of %d.";

    /**
     * Error when a cropped image cannot be encoded to the requested MIME type.
     *
     * Format: "Unable to encode image data of file '%s' as '%s'."
     */
    case IMAGE_ENCODE_FAILED = "Unable to encode image data of file '%s' as '%s'.";

    /**
     * Error when source area exceeds the processing budget before decoding.
     *
     * Format: "Image '%s' exceeds the source pixel limit of %d."
     */
    case IMAGE_PIXEL_LIMIT_EXCEEDED = "Image '%s' exceeds the source pixel limit of %d.";

    /**
     * Error when GD cannot turn a decoded image to its EXIF orientation and the crop state's rotation.
     *
     * Format: "Unable to rotate image data of file '%s'."
     */
    case IMAGE_ROTATE_FAILED = "Unable to rotate image data of file '%s'.";

    /**
     * Error when a crop aspect ratio does not follow the `width:height` format.
     *
     * Format: "Crop aspect ratio must use the 'width:height' format with positive numbers; received '%s'."
     */
    case INVALID_CROP_ASPECT_RATIO = "Crop aspect ratio must use the 'width:height' format with positive numbers; "
        . "received '%s'.";

    /**
     * Error when a required image-processing budget is zero or negative.
     *
     * Format: "Image processing limit '%s' must be a positive integer."
     */
    case INVALID_IMAGE_PROCESSING_LIMIT = "Image processing limit '%s' must be a positive integer.";

    /**
     * Error when the PDF preview height is zero or negative.
     *
     * Format: "PDF preview height must be a positive number of pixels; received %d."
     */
    case INVALID_PDF_PREVIEW_HEIGHT = 'PDF preview height must be a positive number of pixels; received %d.';

    /**
     * Error when a FilePond locale file does not return an array keyed by message name.
     *
     * Format: "FilePond locale file '%s' must return an array keyed by message name."
     */
    case LOCALE_FILE_INVALID = "FilePond locale file '%s' must return an array keyed by message name.";

    /**
     * Error when a FilePond locale file cannot be read.
     *
     * Format: "Unable to read FilePond locale file '%s'."
     */
    case LOCALE_FILE_UNREADABLE = "Unable to read FilePond locale file '%s'.";

    /**
     * Error when an uploaded file reports a PHP upload error.
     *
     * Format: "Uploaded file '%s' failed with upload error code %d."
     */
    case UPLOADED_FILE_ERROR = "Uploaded file '%s' failed with upload error code %d.";

    /**
     * Error when the temporary file of an upload cannot be read.
     *
     * Format: "Unable to read uploaded file '%s'."
     */
    case UPLOADED_FILE_UNREADABLE = "Unable to read uploaded file '%s'.";

    /**
     * Returns the formatted message string for the error case.
     *
     * @param int|string ...$argument Values to insert into the message template.
     *
     * @return string Formatted error message with interpolated arguments.
     */
    public function getMessage(int|string ...$argument): string
    {
        return sprintf($this->value, ...$argument);
    }
}
