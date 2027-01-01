<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\file;

use Closure;
use GdImage;
use InvalidArgumentException;
use RuntimeException;
use yii\helpers\FileHelper;
use yii2\extensions\filepond\exception\Message;

use function array_find_key;
use function array_key_exists;
use function fclose;
use function fwrite;
use function imagecolorat;
use function imagecolortransparent;
use function imageflip;
use function imagegif;
use function imageistruecolor;
use function imagejpeg;
use function imagepalettecopy;
use function imagepng;
use function imagesavealpha;
use function imagesetpixel;
use function imagesx;
use function imagesy;
use function in_array;
use function intdiv;
use function is_array;
use function is_bool;
use function is_float;
use function is_infinite;
use function is_int;
use function max;
use function min;
use function ob_get_clean;
use function ob_start;
use function pathinfo;
use function round;

/**
 * Applies the crop state stored by the Cropper.js editor to an image on the server with GD.
 *
 * The browser posts the original image with its crop state, and the server produces the cropped file from
 * `metadata.crop`, for encoded payloads and multipart uploads alike. The state describes the image as the editor showed
 * it: the posted image with its JPEG EXIF orientation applied (honored when the `exif` extension is available, as
 * browsers do), mirrored left to right when `flipX` is `true`, then top to bottom when `flipY` is `true`, then rotated
 * clockwise by `rotate` degrees, one of `0`, `90`, `180`, or `270`. `rect` is in pixels of that image, and the crop is
 * taken last. Missing `rotate`, `flipX`, and `flipY` keys mean no rotation and no mirror. Mirrors and right-angle
 * rotations copy pixels exactly, keep the alpha channel, and keep palette images, such as GIF, on their palette and
 * transparent color. Source byte, axis, and pixel limits are required; configure them from the application's processing
 * budget. They do not impose a hard process-memory cap.
 */
final readonly class ImageCropper
{
    /**
     * Whether to mirror the image left to right first, and the clockwise rotation in degrees applied after it, for
     * each EXIF orientation other than `1`.
     */
    private const array EXIF_TRANSFORMS = [
        2 => [true, 0],
        3 => [false, 180],
        4 => [true, 180],
        5 => [true, 270],
        6 => [false, 90],
        7 => [true, 90],
        8 => [false, 270],
    ];
    /**
     * Transform that neither mirrors nor rotates the image.
     */
    private const array IDENTITY = [false, 0];
    /**
     * Extension given to the output file for each encodable MIME type; other types are encoded as PNG.
     */
    private const array OUTPUT_EXTENSIONS = [
        'image/gif' => 'gif',
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    /**
     * Clockwise rotations, in degrees, that the `rotate` key of a crop state may hold.
     */
    private const array ROTATIONS = [0, 90, 180, 270];

    /**
     * Creates a cropper with the source processing limits and output quality.
     *
     * @param int $maxPixels Maximum source pixel count before decoding.
     * @param int $maxDimension Maximum source width or height, in pixels.
     * @param int $maxInputBytes Maximum source byte count before header parsing.
     * @param int $quality Output quality for lossy formats, from `0` to `100`.
     *
     * @throws InvalidArgumentException if any processing limit is not positive.
     * @throws RuntimeException if the `gd` extension is not loaded.
     */
    public function __construct(
        private int $maxPixels,
        private int $maxDimension,
        private int $maxInputBytes,
        private int $quality = 90,
    ) {
        $limits = [
            'maxPixels' => $maxPixels,
            'maxDimension' => $maxDimension,
            'maxInputBytes' => $maxInputBytes,
        ];

        $invalid = array_find_key($limits, static fn(int $limit): bool => $limit < 1);

        if ($invalid !== null) {
            throw new InvalidArgumentException(
                Message::INVALID_IMAGE_PROCESSING_LIMIT->getMessage($invalid),
            );
        }

        if (!extension_loaded('gd')) {
            throw new RuntimeException(
                Message::GD_EXTENSION_REQUIRED->getMessage(),
            );
        }
    }

    /**
     * Returns a copy of the file mirrored, rotated, and cropped as its crop state describes.
     *
     * The image takes its EXIF orientation and the state's flips and rotation, then the
     * {@see EncodedFile::getCropRectangle()} rectangle, expressed in pixels of the transformed image, is intersected
     * with its bounds, keeping at least the nearest edge pixel when they do not overlap. When that changes the
     * rectangle and the crop state carries a positive `aspectRatio`, the fixed preset of the editor as width divided by
     * height, the intersection is reduced to the largest rectangle with that ratio, to the nearest pixel, centered on
     * it, so the crop keeps the ratio; a rectangle inside the image is used as posted. GIF, JPEG, PNG, and WebP keep
     * their format; other formats, such as BMP, are encoded as PNG and the copy receives the `image/png` type and a
     * `.png` extension. Palette images keep their palette and transparent color. GD decodes the first frame of an
     * animated GIF only, so the copy is a still image of that frame.
     *
     * Files without a rectangle are returned unchanged without decoding, also when their state carries a rotation or
     * flips, which apply only together with a rectangle. A state whose `rotate` is not one of `0`, `90`, `180`, or
     * `270`, as an integer, or whose `flipX` or `flipY` is not a boolean, is malformed and ignored as a whole, like a
     * malformed rectangle: the file is returned unchanged, so its rectangle is never applied to an image in another
     * orientation.
     *
     * @param EncodedFile $file Image file carrying crop metadata.
     *
     * @throws RuntimeException if the source exceeds a processing limit or cannot be decoded, rotated, or encoded.
     *
     * @return EncodedFile Cropped copy, or the same instance when no valid crop state is present.
     */
    public function crop(EncodedFile $file): EncodedFile
    {
        $rect = $file->getCropRectangle();
        $transform = self::transform($file->metadata['crop'] ?? null);

        if ($rect === null || $transform === null) {
            return $file;
        }

        $this->assertSourceLimits($file);

        $image = @imagecreatefromstring($file->getData());

        if ($image === false) {
            throw new RuntimeException(
                Message::IMAGE_DECODE_FAILED->getMessage($file->name),
            );
        }

        $this->assertDimensions([imagesx($image), imagesy($image)], $file->name);

        $mimeType = $file->getMimeType();

        $image = self::orient(
            $image,
            self::compose(self::exifTransform($file->getData(), $mimeType), $transform),
            $file->name,
        );

        $width = imagesx($image);
        $height = imagesy($image);
        $x = max(0, min($rect['x'], $width - 1));
        $y = max(0, min($rect['y'], $height - 1));

        $bounds = [
            'x' => $x,
            'y' => $y,
            'width' => max(1, min($rect['x'] + $rect['width'], $width) - $x),
            'height' => max(1, min($rect['y'] + $rect['height'], $height) - $y),
        ];

        $aspectRatio = self::aspectRatio($file);

        if ($aspectRatio !== null && $bounds !== $rect) {
            $bounds = self::fitAspectRatio($bounds, $aspectRatio);
        }

        $cropped = imageistruecolor($image)
            ? imagecrop($image, $bounds)
            : self::repaint(
                $image,
                $bounds['width'],
                $bounds['height'],
                static fn(int $x, int $y): array => [$bounds['x'] + $x, $bounds['y'] + $y],
            );

        if ($cropped === false) {
            throw new RuntimeException(
                Message::IMAGE_DECODE_FAILED->getMessage($file->name),
            );
        }

        unset($image);

        $extension = self::OUTPUT_EXTENSIONS[$mimeType] ?? 'png';
        $outputType = $extension === 'png' ? 'image/png' : $mimeType;

        return $file->withData(
            $this->encode($cropped, $outputType, $file->name),
            $outputType,
            self::outputName($file, $outputType, $extension),
        );
    }

    /**
     * Returns the fixed aspect ratio of the crop state.
     *
     * @param EncodedFile $file Image file carrying crop metadata.
     *
     * @return float|null Width divided by height, or `null` for a free selection or a value that is not a positive
     * finite number.
     */
    private static function aspectRatio(EncodedFile $file): float|null
    {
        $crop = $file->metadata['crop'] ?? null;

        $ratio = is_array($crop) ? ($crop['aspectRatio'] ?? null) : null;

        if ((!is_int($ratio) && !is_float($ratio)) || $ratio <= 0 || is_infinite($ratio)) {
            return null;
        }

        return $ratio;
    }

    /**
     * Checks axis and area limits without multiplying possibly overflowing dimensions.
     *
     * @param array<array-key, mixed> $dimensions Dimensions from the parser or decoded image.
     * @param string $name Client file name, used in error messages.
     *
     * @throws RuntimeException if the dimensions are invalid or exceed the axis or pixel limit.
     */
    private function assertDimensions(array $dimensions, string $name): void
    {
        $width = $dimensions[0] ?? null;
        $height = $dimensions[1] ?? null;

        if (!is_int($width) || !is_int($height) || $width < 1 || $height < 1) {
            throw new RuntimeException(
                Message::IMAGE_DECODE_FAILED->getMessage($name),
            );
        }

        if ($width > $this->maxDimension || $height > $this->maxDimension) {
            throw new RuntimeException(
                Message::IMAGE_DIMENSION_LIMIT_EXCEEDED->getMessage($name, $this->maxDimension),
            );
        }

        if ($width > intdiv($this->maxPixels, $height)) {
            throw new RuntimeException(
                Message::IMAGE_PIXEL_LIMIT_EXCEEDED->getMessage($name, $this->maxPixels),
            );
        }
    }

    /**
     * Rejects excessive byte counts before parsing dimensions or allocating a GD image.
     *
     * @param EncodedFile $file Image file to inspect.
     *
     * @throws RuntimeException if the source exceeds a processing limit or its header cannot be parsed.
     */
    private function assertSourceLimits(EncodedFile $file): void
    {
        if ($file->getSize() > $this->maxInputBytes) {
            throw new RuntimeException(
                Message::IMAGE_BYTE_LIMIT_EXCEEDED->getMessage($file->name, $this->maxInputBytes),
            );
        }

        $dimensions = @getimagesizefromstring($file->getData());

        if ($dimensions === false) {
            throw new RuntimeException(
                Message::IMAGE_DECODE_FAILED->getMessage($file->name),
            );
        }

        $this->assertDimensions($dimensions, $file->name);
    }

    /**
     * Returns the single transform equal to applying one transform and then another.
     *
     * Each transform mirrors the image left to right first when its flag is set, then rotates it clockwise. A mirror
     * applied after a rotation equals the mirror applied first followed by the opposite rotation, so the second mirror
     * moves in front of the first rotation by reversing it.
     *
     * @param array{bool, int} $first Transform applied first, such as the EXIF orientation.
     * @param array{bool, int} $then Transform applied next, such as the crop state's flips and rotation.
     *
     * @return array{bool, int} Whether to mirror left to right first, and the clockwise rotation in degrees after it.
     */
    private static function compose(array $first, array $then): array
    {
        [$mirrorFirst, $rotationFirst] = $first;
        [$mirrorThen, $rotationThen] = $then;

        return [
            $mirrorFirst !== $mirrorThen,
            ($rotationThen + ($mirrorThen ? 360 - $rotationFirst : $rotationFirst)) % 360,
        ];
    }

    /**
     * Encodes the image as GIF, JPEG, or WebP when the MIME type requests it, and as PNG otherwise.
     *
     * @param GdImage $image Image to encode.
     * @param string $mimeType Requested output MIME type.
     * @param string $name Client file name, used in error messages.
     *
     * @throws RuntimeException if the image cannot be encoded as the given MIME type.
     *
     * @return string Encoded binary content.
     */
    private function encode(GdImage $image, string $mimeType, string $name): string
    {
        ob_start();

        $encoded = match ($mimeType) {
            'image/gif' => imagegif($image),
            'image/jpeg' => imagejpeg($image, null, $this->quality),
            'image/webp' => function_exists('imagewebp') && imagewebp($image, null, $this->quality),
            default => self::encodePng($image),
        };

        $output = ob_get_clean();

        if ($encoded === false || $output === false) {
            throw new RuntimeException(
                Message::IMAGE_ENCODE_FAILED->getMessage($name, $mimeType),
            );
        }

        return $output;
    }

    /**
     * Writes the image to the output buffer as PNG, preserving its alpha channel.
     *
     * @param GdImage $image Image to encode.
     *
     * @return bool `true` on success, `false` on failure.
     */
    private static function encodePng(GdImage $image): bool
    {
        imagesavealpha($image, true);

        return imagepng($image);
    }

    /**
     * Returns the transform of the EXIF orientation tag of a JPEG image.
     *
     * @param string $data Original binary content, used to read the EXIF orientation.
     * @param string $mimeType MIME type detected from the content.
     *
     * @return array{bool, int} Whether to mirror left to right first, and the clockwise rotation in degrees after it;
     * no transform for other formats, a missing or unknown tag, or when the `exif` extension is not available.
     */
    private static function exifTransform(string $data, string $mimeType): array
    {
        if ($mimeType !== 'image/jpeg' || !function_exists('exif_read_data')) {
            return self::IDENTITY;
        }

        // A memory stream keeps EXIF reading independent of `allow_url_fopen`, which disables `data://` URLs.
        $stream = fopen('php://memory', 'r+b');

        if ($stream === false) {
            return self::IDENTITY;
        }

        fwrite($stream, $data);

        $exif = @exif_read_data($stream);

        fclose($stream);

        $orientation = is_array($exif) ? ($exif['Orientation'] ?? null) : null;

        return is_int($orientation)
            ? self::EXIF_TRANSFORMS[$orientation] ?? self::IDENTITY
            : self::IDENTITY;
    }

    /**
     * Reduces a rectangle to the largest rectangle with the aspect ratio, to the nearest pixel, centered on it.
     *
     * @param array{x: int, y: int, width: int<1, max>, height: int<1, max>} $bounds Rectangle inside the image.
     * @param float $aspectRatio Width divided by height.
     *
     * @return array{x: int, y: int, width: int<1, max>, height: int<1, max>} Rectangle of at least one pixel.
     */
    private static function fitAspectRatio(array $bounds, float $aspectRatio): array
    {
        $width = max(1, min($bounds['width'], (int) round($bounds['height'] * $aspectRatio)));
        $height = max(1, min($bounds['height'], (int) round($bounds['width'] / $aspectRatio)));

        return [
            'x' => $bounds['x'] + intdiv($bounds['width'] - $width, 2),
            'y' => $bounds['y'] + intdiv($bounds['height'] - $height, 2),
            'width' => $width,
            'height' => $height,
        ];
    }

    /**
     * Mirrors the image left to right when requested, then rotates it clockwise, with exact pixel copies.
     *
     * Mirrors and a half turn, which mirrors the image in both directions, change the image in place. A quarter turn of
     * a true color image uses GD's exact right-angle rotation, which keeps the alpha channel; a palette image is turned
     * by {@see repaint()}, because GD's rotation converts it to true color and the GIF encoder would then reduce the
     * colors again.
     *
     * @param GdImage $image Decoded image.
     * @param array{bool, int} $transform Whether to mirror left to right first, and the clockwise rotation in degrees.
     * @param string $name Client file name, used in error messages.
     *
     * @throws RuntimeException if GD cannot create the turned image.
     *
     * @return GdImage Transformed image, which may be the same instance.
     */
    private static function orient(GdImage $image, array $transform, string $name): GdImage
    {
        [$mirror, $rotation] = $transform;

        if ($mirror) {
            imageflip($image, IMG_FLIP_HORIZONTAL);
        }

        if ($rotation === 180) {
            imageflip($image, IMG_FLIP_BOTH);
        }

        if ($rotation !== 90 && $rotation !== 270) {
            return $image;
        }

        $width = imagesx($image);
        $height = imagesy($image);

        // Right-angle rotations never expose the background color. @infection-ignore-all
        $background = 0;

        // GD rotates counterclockwise; each pixel of the turned palette image copies the pixel it came from.
        $turned = match (true) {
            imageistruecolor($image) => imagerotate($image, 360 - $rotation, $background),
            $rotation === 90 => self::repaint(
                $image,
                $height,
                $width,
                static fn(int $x, int $y): array => [$y, $height - 1 - $x],
            ),
            default => self::repaint(
                $image,
                $height,
                $width,
                static fn(int $x, int $y): array => [$width - 1 - $y, $x],
            ),
        };

        if ($turned === false) {
            throw new RuntimeException(
                Message::IMAGE_ROTATE_FAILED->getMessage($name),
            );
        }

        return $turned;
    }

    /**
     * Keeps the client name when its extension is registered for the output type, otherwise replaces the extension.
     *
     * @param EncodedFile $file Source file.
     * @param string $outputType Output MIME type.
     * @param string $extension Output extension without the dot.
     *
     * @return string Output file name.
     */
    private static function outputName(EncodedFile $file, string $outputType, string $extension): string
    {
        if (in_array($file->getExtension(), FileHelper::getExtensionsByMimeType($outputType), true)) {
            return $file->name;
        }

        return pathinfo($file->name, PATHINFO_FILENAME) . ".{$extension}";
    }

    /**
     * Creates a palette image with the colors and transparent color of a palette image, copying one of its pixels into
     * each new pixel.
     *
     * GD's own crop of a palette image keeps neither the transparent color nor the colors of transparent pixels with
     * some libgd releases, and its rotation converts the image to true color, so palette images are copied pixel by
     * pixel instead.
     *
     * @param GdImage $image Palette image.
     * @param int<1, max> $width Width of the new image.
     * @param int<1, max> $height Height of the new image.
     * @param Closure(int, int): array{int, int} $source Returns the coordinates of the pixel of `$image` that the new
     * pixel at the given coordinates copies.
     *
     * @return false|GdImage New image, or `false` when GD cannot create it.
     */
    private static function repaint(GdImage $image, int $width, int $height, Closure $source): GdImage|false
    {
        $painted = imagecreate($width, $height);

        if ($painted === false) {
            return false;
        }

        imagepalettecopy($painted, $image);

        $transparent = imagecolortransparent($image);

        for ($y = 0; $y < $height; $y++) {
            for ($x = 0; $x < $width; $x++) {
                $color = imagecolorat($image, ...$source($x, $y));

                // `imagecolorat()` returns `false` only for a pixel outside the image, which `$source` never returns.
                imagesetpixel($painted, $x, $y, is_int($color) ? $color : $transparent);
            }
        }

        imagecolortransparent($painted, $transparent);

        return $painted;
    }

    /**
     * Returns the flips and rotation of a crop state as one transform.
     *
     * A missing `rotate`, `flipX`, or `flipY` key means no rotation or mirror. A vertical mirror equals a mirror left
     * to right followed by a half turn, so it is folded into the rotation.
     *
     * @param mixed $crop Crop state from the file metadata.
     *
     * @return array{bool, int}|null Whether to mirror left to right first, and the clockwise rotation in degrees after
     * it, or `null` when the state is not an array, `rotate` is not one of `0`, `90`, `180`, or `270`, as an integer,
     * or `flipX` or `flipY` is not a boolean.
     */
    private static function transform(mixed $crop): array|null
    {
        if (!is_array($crop)) {
            return null;
        }

        $rotate = array_key_exists('rotate', $crop) ? $crop['rotate'] : 0;
        $flipX = array_key_exists('flipX', $crop) ? $crop['flipX'] : false;
        $flipY = array_key_exists('flipY', $crop) ? $crop['flipY'] : false;

        if (!in_array($rotate, self::ROTATIONS, true) || !is_bool($flipX) || !is_bool($flipY)) {
            return null;
        }

        return [
            $flipX !== $flipY,
            ($rotate + ($flipY ? 180 : 0)) % 360,
        ];
    }
}
