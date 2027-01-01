<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\file;

use ErrorException;
use GdImage;
use PHPUnit\Framework\Attributes\{DataProviderExternal, Group, RequiresOperatingSystem, TestWith};
use RuntimeException;
use yii2\extensions\filepond\exception\Message;
use yii2\extensions\filepond\file\{EncodedFile, ImageCropper};
use yii2\extensions\filepond\tests\provider\ImageCropperProvider;
use yii2\extensions\filepond\tests\support\stub\MockerFunctions;
use yii2\extensions\filepond\tests\support\TestCase;

use function array_slice;
use function base64_encode;
use function count;
use function imagebmp;
use function imagecolorallocate;
use function imagecolorallocatealpha;
use function imagecolorat;
use function imagecolorsforindex;
use function imagecolorstotal;
use function imagecolortransparent;
use function imagecreate;
use function imagecreatefromstring;
use function imagecreatetruecolor;
use function imagecrop;
use function imagefill;
use function imagefilledrectangle;
use function imageflip;
use function imagegif;
use function imageistruecolor;
use function imagejpeg;
use function imagepalettetotruecolor;
use function imagepng;
use function imagerotate;
use function imagesavealpha;
use function imagesetpixel;
use function imagesx;
use function imagesy;
use function imagewebp;
use function implode;
use function intdiv;
use function max;
use function ob_get_clean;
use function ob_start;
use function ord;
use function pack;
use function restore_error_handler;
use function set_error_handler;
use function strlen;
use function substr;
use function substr_count;

/**
 * Unit tests for {@see ImageCropper} server-side cropping, EXIF orientation, crop state flips and rotation, and
 * encoding with GD.
 *
 * {@see ImageCropperProvider} for test case data providers.
 */
#[Group('file')]
final class ImageCropperTest extends TestCase
{
    /**
     * Horizontal mirror, vertical mirror, and clockwise rotation that display each EXIF orientation, applied in that
     * order, as the TIFF specification defines them.
     *
     * @var array<int, array{bool, bool, int}>
     */
    private const array EXIF_STEPS = [
        1 => [false, false, 0],
        2 => [true, false, 0],
        3 => [false, false, 180],
        4 => [false, true, 0],
        5 => [true, false, 270],
        6 => [false, false, 90],
        7 => [true, false, 90],
        8 => [false, false, 270],
    ];
    private const int HEIGHT = 8;

    /**
     * Expected size and probe pixels after applying each EXIF orientation to the 16x8 fixture whose top-left
     * quadrant is red. Values match `magick -auto-orient` on the same fixture tagged with each orientation.
     *
     * @var array<int, array{int, int, array{int, int}, array{int, int}}>
     */
    private const array ORIENTATIONS = [
        1 => [16, 8, [2, 1], [13, 6]],
        2 => [16, 8, [13, 1], [2, 6]],
        3 => [16, 8, [13, 6], [2, 1]],
        4 => [16, 8, [2, 6], [13, 1]],
        5 => [8, 16, [1, 3], [6, 12]],
        6 => [8, 16, [6, 2], [1, 13]],
        7 => [8, 16, [6, 12], [1, 3]],
        8 => [8, 16, [1, 13], [6, 2]],
    ];

    /**
     * Colors of the quadrant fixture after JPEG encoding, which drops the alpha channel of the transparent quadrant.
     *
     * @var array<string, array{int, int, int}>
     */
    private const array QUADRANT_COLORS = [
        'red' => [255, 0, 0],
        'green' => [0, 200, 0],
        'blue' => [0, 0, 255],
        'black' => [0, 0, 0],
    ];
    private const int WIDTH = 16;

    #[RequiresOperatingSystem('Linux|Darwin')]
    public function testCropAppliesEachExifOrientation(): void
    {
        $cropper = self::cropper();

        foreach (self::ORIENTATIONS as $orientation => [$width, $height, $red, $dark]) {
            MockerFunctions::override('exif_read_data', ['Orientation' => $orientation]);

            $image = self::decode($cropper->crop(self::image('jpeg', self::fullRect())));

            self::assertSame(
                $width,
                imagesx($image),
                "Orientation {$orientation} must yield width {$width}.",
            );
            self::assertSame(
                $height,
                imagesy($image),
                "Orientation {$orientation} must yield height {$height}.",
            );
            self::assertRed(
                $image,
                $red[0],
                $red[1],
                "Orientation {$orientation} must move the red quadrant.",
            );
            self::assertDark(
                $image,
                $dark[0],
                $dark[1],
                "Orientation {$orientation} must move the dark area.",
            );
        }
    }

    /**
     * @param int<1, 8> $orientation EXIF orientation read from the JPEG fixture.
     */
    #[DataProviderExternal(ImageCropperProvider::class, 'exifOrientationsWithTransforms')]
    #[RequiresOperatingSystem('Linux|Darwin')]
    public function testCropAppliesFlipsAndRotationAfterExifOrientation(
        int $orientation,
        int $rotate,
        bool $flipX,
        bool $flipY,
    ): void {
        MockerFunctions::override('exif_read_data', ['Orientation' => $orientation]);

        $data = self::quadrants('jpeg');

        $cropped = self::transformCropper()->crop(
            self::transformed('jpeg', $data, self::fullRect(), $rotate, $flipX, $flipY),
        );

        [$exifFlipX, $exifFlipY, $exifRotate] = self::EXIF_STEPS[$orientation];

        $exifOriented = self::oriented(self::gd($data), $exifFlipX, $exifFlipY, $exifRotate);

        self::assertSameQuadrants(
            self::oriented($exifOriented, $flipX, $flipY, $rotate),
            self::decode($cropped),
            "Orientation {$orientation} must apply before the flips and rotation.",
        );
    }

    #[DataProviderExternal(ImageCropperProvider::class, 'flipsAndRotations')]
    public function testCropAppliesFlipsAndRotationBeforeRectangle(int $rotate, bool $flipX, bool $flipY): void
    {
        $rect = [
            'x' => 2,
            'y' => 3,
            'width' => 9,
            'height' => 5,
        ];

        $data = self::quadrants('png');

        $cropped = self::transformCropper()->crop(self::transformed('png', $data, $rect, $rotate, $flipX, $flipY));

        self::assertSamePixels(
            self::section(self::oriented(self::gd($data), $flipX, $flipY, $rotate), $rect),
            self::decode($cropped),
            'Rectangle must select pixels of the mirrored and rotated image, alpha included.',
        );
    }

    public function testCropClampsNegativeOriginToImageBounds(): void
    {
        $cropped = self::cropper()->crop(self::png(['x' => -4, 'y' => -2, 'width' => 10, 'height' => 5]));

        $image = self::decode($cropped);

        self::assertSame(
            6,
            imagesx($image),
            'Width must exclude the columns left of the image.',
        );
        self::assertSame(
            3,
            imagesy($image),
            'Height must exclude the rows above the image.',
        );
        self::assertRed(
            $image,
            0,
            0,
            'Origin pixel must come from the image, not from padding.',
        );
    }

    public function testCropClampsRectangleBeforeImageToFirstPixel(): void
    {
        $cropped = self::cropper()->crop(self::png(['x' => -20, 'y' => -20, 'width' => 5, 'height' => 5]));

        $image = self::decode($cropped);

        self::assertSame(
            1,
            imagesx($image),
            'Rectangle left of the image must keep the first column.',
        );
        self::assertSame(
            1,
            imagesy($image),
            'Rectangle above the image must keep the first row.',
        );
    }

    public function testCropClampsRectanglePositionToImageBounds(): void
    {
        $cropped = self::cropper()->crop(self::png(['x' => 20, 'y' => 20, 'width' => 10, 'height' => 10]));

        $image = self::decode($cropped);

        self::assertSame(
            1,
            imagesx($image),
            'Position past the right edge must keep the last column.',
        );
        self::assertSame(
            1,
            imagesy($image),
            'Position past the bottom edge must keep the last row.',
        );
        self::assertSame(
            127,
            (imagecolorat($image, 0, 0) >> 24) & 0x7F,
            'Kept pixel must be the transparent corner, not opaque padding.',
        );
    }

    public function testCropClampsRectangleSizeToImageBounds(): void
    {
        $cropped = self::cropper()->crop(self::png(['x' => 12, 'y' => 6, 'width' => 10, 'height' => 10]));

        $image = self::decode($cropped);

        self::assertSame(
            4,
            imagesx($image),
            'Width must stop at the right edge.',
        );
        self::assertSame(
            2,
            imagesy($image),
            'Height must stop at the bottom edge.',
        );
    }

    public function testCropEncodesGifJpegAndWebp(): void
    {
        $cropper = self::cropper(50);

        $rect = ['x' => 0, 'y' => 0, 'width' => 4, 'height' => 2];

        $gif = $cropper->crop(self::image('gif', $rect));
        $jpeg = $cropper->crop(self::image('jpeg', $rect));
        $webp = $cropper->crop(self::image('webp', $rect));

        self::assertSame(
            'image/gif',
            $gif->getMimeType(),
            'GIF must stay GIF.',
        );
        self::assertSame(
            'image/jpeg',
            $jpeg->getMimeType(),
            'JPEG must stay JPEG.',
        );
        self::assertSame(
            'image/webp',
            $webp->getMimeType(),
            'WebP must stay WebP.',
        );
        self::assertSame(
            4,
            imagesx(self::decode($gif)),
            'GIF must be cropped.',
        );
        self::assertSame(
            4,
            imagesx(self::decode($jpeg)),
            'JPEG must be cropped.',
        );
        self::assertSame(
            4,
            imagesx(self::decode($webp)),
            'WebP must be cropped.',
        );
    }

    public function testCropFallsBackToPngForUnknownTypes(): void
    {
        $cropped = self::cropper()->crop(self::image('bmp', ['x' => 0, 'y' => 0, 'width' => 1, 'height' => 1]));

        self::assertSame(
            'image/png',
            $cropped->getMimeType(),
            'Unsupported encoders must fall back to PNG.',
        );
        self::assertSame(
            'image/png',
            $cropped->type,
            'Type must describe the PNG bytes.',
        );
        self::assertSame(
            'image.png',
            $cropped->name,
            'Extension must describe the PNG bytes.',
        );
    }

    /**
     * @param array{x: int, y: int, width: int, height: int} $expected
     */
    #[DataProviderExternal(ImageCropperProvider::class, 'aspectRatiosAfterRotation')]
    public function testCropFitsAspectRatioInRotatedImage(int $rotate, array $expected): void
    {
        $data = self::quadrants('png');

        $file = EncodedFile::fromArray(
            [
                'name' => 'image.png',
                'data' => base64_encode($data),
                'metadata' => ['crop' => ['rect' => self::fullRect(), 'aspectRatio' => 1, 'rotate' => $rotate]],
            ],
        );

        self::assertSamePixels(
            self::section(self::oriented(self::gd($data), false, false, $rotate), $expected),
            self::decode(self::transformCropper()->crop($file)),
            'Clamped rectangle must take the ratio within the rotated image.',
        );
    }

    #[DataProviderExternal(ImageCropperProvider::class, 'ignoredAspectRatios')]
    public function testCropIgnoresAspectRatioThatIsNotPositiveFiniteNumber(mixed $aspectRatio): void
    {
        $image = self::decode(
            self::cropper()->crop(self::withAspectRatio(['x' => 0, 'y' => 0, 'width' => 100, 'height' => 100], $aspectRatio)),
        );

        self::assertSame(
            [self::WIDTH, self::HEIGHT],
            [imagesx($image), imagesy($image)],
            'Output must keep the clamped rectangle.',
        );
    }

    public function testCropIgnoresJpegWithoutExif(): void
    {
        $image = self::decode(self::cropper()->crop(self::image('jpeg', self::fullRect())));

        self::assertSame(
            self::WIDTH,
            imagesx($image),
            'Missing EXIF must keep the width.',
        );
        self::assertRed(
            $image,
            2,
            1,
            'Missing EXIF must keep the orientation.',
        );
    }

    public function testCropIgnoresNonIntegerOrientation(): void
    {
        $cropper = self::cropper();

        foreach (['6', '2', 6.0, true] as $tag) {
            MockerFunctions::override('exif_read_data', ['Orientation' => $tag]);

            $image = self::decode($cropper->crop(self::image('jpeg', self::fullRect())));

            self::assertSame(
                self::WIDTH,
                imagesx($image),
                'Non-integer tags must not rotate the image.',
            );
            self::assertRed(
                $image,
                2,
                1,
                'Non-integer tags must not flip the image.',
            );
        }
    }

    public function testCropIgnoresOrientationForNonJpegImages(): void
    {
        MockerFunctions::override('exif_read_data', ['Orientation' => 6]);

        $image = self::decode(self::cropper()->crop(self::png(self::fullRect())));

        self::assertSame(
            self::WIDTH,
            imagesx($image),
            'PNG images must not be rotated.',
        );
        self::assertRed(
            $image,
            2,
            1,
            'PNG images must keep the orientation.',
        );
    }

    public function testCropIgnoresOrientationWhenExifIsUnavailable(): void
    {
        MockerFunctions::override('function_exists:exif_read_data', false);
        MockerFunctions::override('exif_read_data', ['Orientation' => 6]);

        $image = self::decode(self::cropper()->crop(self::image('jpeg', self::fullRect())));

        self::assertSame(
            self::WIDTH,
            imagesx($image),
            'Rotation requires the EXIF extension.',
        );
        self::assertRed(
            $image,
            2,
            1,
            'Mirroring requires the EXIF extension.',
        );
    }

    public function testCropIgnoresOrientationWhenExifStreamCannotOpen(): void
    {
        MockerFunctions::override('exif_read_data', ['Orientation' => 6]);
        MockerFunctions::override('fopen', false);

        $image = self::decode(self::cropper()->crop(self::image('jpeg', self::fullRect())));

        self::assertSame(
            self::WIDTH,
            imagesx($image),
            'Orientation must be skipped without a stream.',
        );
        self::assertRed(
            $image,
            2,
            1,
            'Mirroring must be skipped without a stream.',
        );
    }

    /**
     * @param array{x: int, y: int, width: int, height: int} $rect
     * @param list<array{int, int}> $opaque
     * @param list<array{int, int}> $transparent
     */
    #[DataProviderExternal(ImageCropperProvider::class, 'aspectRatios')]
    public function testCropKeepsAspectRatio(
        array $rect,
        float|int $aspectRatio,
        int $width,
        int $height,
        array $opaque,
        array $transparent,
    ): void {
        $image = self::decode(self::cropper()->crop(self::withAspectRatio($rect, $aspectRatio)));

        self::assertSame(
            [$width, $height],
            [imagesx($image), imagesy($image)],
            'Output size must follow the aspect ratio.',
        );

        foreach ($opaque as [$x, $y]) {
            self::assertSame(
                0,
                (imagecolorat($image, $x, $y) >> 24) & 0x7F,
                "Pixel {$x},{$y} must come from the red quadrant.",
            );
        }

        foreach ($transparent as [$x, $y]) {
            self::assertSame(
                127,
                (imagecolorat($image, $x, $y) >> 24) & 0x7F,
                "Pixel {$x},{$y} must come from the transparent background.",
            );
        }
    }

    #[DataProviderExternal(ImageCropperProvider::class, 'flipsAndRotations')]
    public function testCropKeepsGifPaletteAndTransparencyWhenTransformed(int $rotate, bool $flipX, bool $flipY): void
    {
        $data = self::quadrants('gif');

        $cropped = self::withStrictErrors(
            static fn(): EncodedFile => self::transformCropper()->crop(
                self::transformed('gif', $data, self::fullRect(), $rotate, $flipX, $flipY),
            ),
        );

        $image = self::decode($cropped);
        $expected = self::gd($data);

        imagepalettetotruecolor($expected);

        self::assertSame(
            'image/gif',
            $cropped->getMimeType(),
            'GIF must stay GIF.',
        );
        self::assertFalse(
            imageistruecolor($image),
            'GIF must keep its palette.',
        );
        self::assertSame(
            0,
            imagecolortransparent($image),
            'GIF must keep its transparent color.',
        );
        self::assertSamePixels(
            self::oriented($expected, $flipX, $flipY, $rotate),
            $image,
            'Palette colors and transparency must follow the mirrored and rotated image.',
        );
    }

    #[TestWith([0, false])]
    #[TestWith([90, true])]
    public function testCropKeepsGifTransparencyInsideRectangle(int $rotate, bool $flipX): void
    {
        $rect = ['x' => 2, 'y' => 3, 'width' => 9, 'height' => 11];
        $data = self::quadrants('gif');

        $image = self::decode(
            self::transformCropper()->crop(self::transformed('gif', $data, $rect, $rotate, $flipX, false)),
        );

        $expected = self::gd($data);

        imagepalettetotruecolor($expected);

        self::assertSame(
            0,
            imagecolortransparent($image),
            'GIF must keep its transparent color.',
        );
        self::assertSamePixels(
            self::section(self::oriented($expected, $flipX, false, $rotate), $rect),
            $image,
            'Rectangle must copy the palette pixels at its position.',
        );
    }

    public function testCropKeepsPngTransparencyAndMetadata(): void
    {
        $file = self::png(['x' => 8, 'y' => 0, 'width' => 8, 'height' => 8]);

        $cropped = self::cropper()->crop($file);

        $image = self::decode($cropped);

        self::assertSame(
            8,
            imagesx($image),
            'Width must match the rectangle.',
        );
        self::assertSame(
            8,
            imagesy($image),
            'Height must match the rectangle.',
        );
        self::assertSame(
            127,
            (imagecolorat($image, 1, 1) >> 24) & 0x7F,
            'Transparent pixels must be preserved.',
        );
        self::assertSame(
            'image/png',
            $cropped->type,
            'Client type must follow the detected MIME type.',
        );
        self::assertSame(
            $file->metadata,
            $cropped->metadata,
            'Metadata must be preserved.',
        );
        self::assertNotSame(
            $file,
            $cropped,
            'Cropping must return a new instance.',
        );
    }

    #[RequiresOperatingSystem('Linux')]
    public function testCropReadsExifFromStreamInsteadOfUrlWrapper(): void
    {
        $jpeg = self::withExif(self::encode('jpeg'), [0x0112 => 6]);

        $file = EncodedFile::fromArray(
            ['name' => 'a.jpg', 'data' => base64_encode($jpeg), 'metadata' => ['crop' => ['rect' => self::fullRect()]]],
        );

        $image = self::decode(self::cropper()->crop($file));

        self::assertSame(
            'resource (stream)',
            MockerFunctions::argumentType('exif_read_data'),
            'EXIF must not depend on `allow_url_fopen`.',
        );
        self::assertSame(
            self::HEIGHT,
            imagesx($image),
            'Orientation read from the stream must apply.',
        );
    }

    public function testCropReadsExifWithoutOrientationTag(): void
    {
        $jpeg = self::withExif(self::encode('jpeg'), [0x0110 => 1]);

        $file = EncodedFile::fromArray(
            ['name' => 'a.jpg', 'data' => base64_encode($jpeg), 'metadata' => ['crop' => ['rect' => self::fullRect()]]],
        );

        $image = self::decode(self::cropper()->crop($file));

        self::assertSame(
            self::WIDTH,
            imagesx($image),
            'EXIF without orientation must keep the width.',
        );
        self::assertRed(
            $image,
            2,
            1,
            'EXIF without orientation must keep the orientation.',
        );
    }

    /**
     * @param int<1, 8> $orientation EXIF orientation stored in the JPEG fixture.
     */
    #[RequiresOperatingSystem('Linux')]
    #[TestWith([1, 16, 8])]
    #[TestWith([2, 16, 8])]
    #[TestWith([3, 16, 8])]
    #[TestWith([4, 16, 8])]
    #[TestWith([5, 8, 16])]
    #[TestWith([6, 8, 16])]
    #[TestWith([7, 8, 16])]
    #[TestWith([8, 8, 16])]
    public function testCropReadsRealExifOrientation(int $orientation, int $width, int $height): void
    {
        $jpeg = self::withExif(self::encode('jpeg'), [0x0112 => $orientation]);

        $file = EncodedFile::fromArray(
            ['name' => 'a.jpg', 'data' => base64_encode($jpeg), 'metadata' => ['crop' => ['rect' => self::fullRect()]]],
        );

        $image = self::decode(self::cropper()->crop($file));

        self::assertSame(
            [$width, $height],
            [imagesx($image), imagesy($image)],
            'The actual EXIF orientation must determine the dimensions.',
        );
        self::assertRed(
            $image,
            self::ORIENTATIONS[$orientation][2][0],
            self::ORIENTATIONS[$orientation][2][1],
            'The actual EXIF orientation must move the red quadrant.',
        );
    }

    public function testCropRenamesOnlyExtensionsThatDoNotMatchOutput(): void
    {
        $cropper = self::cropper();

        $mismatched = $cropper->crop(
            EncodedFile::fromArray(
                [
                    'name' => 'photo.jpg',
                    'data' => base64_encode(self::encode('png')),
                    'metadata' => ['crop' => ['rect' => self::fullRect()]],
                ],
            ),
        );
        $matched = $cropper->crop(self::image('jpeg', self::fullRect()));

        self::assertSame(
            'photo.png',
            $mismatched->name,
            'Extension must follow the detected content.',
        );
        self::assertSame(
            'image.jpeg',
            $matched->name,
            'Registered extension must be preserved.',
        );
    }

    /**
     * @param array<string, mixed> $transform
     */
    #[DataProviderExternal(ImageCropperProvider::class, 'malformedTransforms')]
    public function testCropReturnsSameFileForMalformedTransform(array $transform): void
    {
        $file = EncodedFile::fromArray(
            [
                'name' => 'image.png',
                'data' => base64_encode(self::encode('png')),
                'metadata' => ['crop' => ['rect' => self::fullRect(), ...$transform]],
            ],
        );

        self::assertSame(
            $file,
            self::cropper()->crop($file),
            'A malformed state must be ignored as a whole.',
        );
        self::assertNull(
            MockerFunctions::argumentType('imagecreatefromstring'),
            'A malformed state must not decode the image.',
        );
    }

    public function testCropReturnsSameFileForTransformWithoutRectangle(): void
    {
        $file = EncodedFile::fromArray(
            [
                'name' => 'image.png',
                'data' => base64_encode(self::encode('png')),
                'metadata' => ['crop' => ['aspectRatio' => 1, 'rotate' => 90, 'flipX' => true]],
            ],
        );

        self::assertSame(
            $file,
            self::cropper()->crop($file),
            'Flips and rotation must apply only with a rectangle.',
        );
        self::assertNull(
            MockerFunctions::argumentType('imagecreatefromstring'),
            'A state without a rectangle must not decode the image.',
        );
    }

    public function testCropReturnsSameFileWithoutRectangle(): void
    {
        $file = EncodedFile::fromArray(['name' => 'a.png', 'data' => base64_encode(self::encode('png'))]);

        self::assertSame(
            $file,
            self::cropper()->crop($file),
            'Files without a rectangle must be untouched.',
        );
    }

    public function testCropRotatesFirstFrameOfAnimatedGif(): void
    {
        $first = self::quadrants('gif');

        $cropped = self::transformCropper()->crop(
            self::transformed('gif', self::animatedGif($first), self::fullRect(), 90, false, false),
        );

        $expected = self::gd($first);

        imagepalettetotruecolor($expected);

        self::assertSamePixels(
            self::oriented($expected, false, false, 90),
            self::decode($cropped),
            'Output must be the first frame, rotated.',
        );
        self::assertSame(
            1,
            substr_count($cropped->getData(), "\x2C\x00\x00\x00\x00\x10\x00\x20\x00"),
            'Output must hold a single 16x32 frame.',
        );
    }

    public function testCropRotatesWebpWithAlpha(): void
    {
        $cropped = self::transformCropper()->crop(
            self::transformed('webp', self::quadrants('webp'), self::fullRect(), 90, false, false),
        );

        $image = self::decode($cropped);

        self::assertSame(
            'image/webp',
            $cropped->getMimeType(),
            'WebP must stay WebP.',
        );
        self::assertSame(
            [16, 32],
            [imagesx($image), imagesy($image)],
            'A quarter turn must swap the dimensions.',
        );
        self::assertSame(
            127,
            (imagecolorat($image, 4, 24) >> 24) & 0x7F,
            'The transparent quadrant must stay transparent at the bottom left.',
        );
        self::assertSame(
            0,
            (imagecolorat($image, 12, 4) >> 24) & 0x7F,
            'The opaque quadrant must stay opaque at the top right.',
        );
    }

    public function testCropUsesConfiguredJpegQuality(): void
    {
        $rect = ['x' => 0, 'y' => 0, 'width' => 8, 'height' => 4];

        $defaultCropper = (
            new ImageCropper(
                maxPixels: self::WIDTH * self::HEIGHT,
                maxDimension: self::WIDTH,
                maxInputBytes: 65_536,
            )
        );

        $default = $defaultCropper
            ->crop(self::image('jpeg', $rect))
            ->getData();

        $custom = self::cropper(50)->crop(self::image('jpeg', $rect))->getData();

        self::assertSame(
            self::reference($rect, 90),
            $default,
            "Default quality must be '90'.",
        );
        self::assertSame(
            self::reference($rect, 50),
            $custom,
            'Configured quality must be applied.',
        );
    }

    public function testThrowRuntimeExceptionWhenCropFails(): void
    {
        MockerFunctions::override('imagecrop', false);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::IMAGE_DECODE_FAILED->getMessage('image.png'),
        );

        self::cropper()->crop(self::png(['x' => 0, 'y' => 0, 'width' => 1, 'height' => 1]));
    }

    public function testThrowRuntimeExceptionWhenEncodingFails(): void
    {
        MockerFunctions::override('imagewebp', false);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::IMAGE_ENCODE_FAILED->getMessage('image.webp', 'image/webp'),
        );

        self::cropper()->crop(self::image('webp', ['x' => 0, 'y' => 0, 'width' => 1, 'height' => 1]));
    }

    public function testThrowRuntimeExceptionWhenGdIsMissing(): void
    {
        MockerFunctions::override('extension_loaded', false);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::GD_EXTENSION_REQUIRED->getMessage(),
        );

        self::cropper();
    }

    public function testThrowRuntimeExceptionWhenImageCannotBeDecoded(): void
    {
        $file = EncodedFile::fromArray(
            [
                'name' => 'broken.png',
                'data' => base64_encode('not an image'),
                'metadata' => ['crop' => ['rect' => ['x' => 0, 'y' => 0, 'width' => 1, 'height' => 1]]],
            ],
        );

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::IMAGE_DECODE_FAILED->getMessage('broken.png'),
        );

        self::cropper()->crop($file);
    }

    public function testThrowRuntimeExceptionWhenPaletteImageCannotBeCropped(): void
    {
        MockerFunctions::override('imagecreate', false);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::IMAGE_DECODE_FAILED->getMessage('image.gif'),
        );

        self::transformCropper()->crop(
            self::transformed('gif', self::quadrants('gif'), self::fullRect(), 180, true, false),
        );
    }

    public function testThrowRuntimeExceptionWhenPaletteImageCannotBeRotated(): void
    {
        MockerFunctions::override('imagecreate', false);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::IMAGE_ROTATE_FAILED->getMessage('image.gif'),
        );

        self::transformCropper()->crop(
            self::transformed('gif', self::quadrants('gif'), self::fullRect(), 270, false, false),
        );
    }

    public function testThrowRuntimeExceptionWhenRotationFails(): void
    {
        // The `exif` extension is optional, so its existence check is forced for platforms that do not load it.
        MockerFunctions::override('function_exists:exif_read_data', true);
        MockerFunctions::override('exif_read_data', ['Orientation' => 6]);
        MockerFunctions::override('imagerotate', false);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::IMAGE_ROTATE_FAILED->getMessage('image.jpeg'),
        );

        self::cropper()->crop(self::image('jpeg', self::fullRect()));
    }

    public function testThrowRuntimeExceptionWhenWebpEncoderIsUnavailable(): void
    {
        MockerFunctions::override('function_exists:imagewebp', false);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(
            Message::IMAGE_ENCODE_FAILED->getMessage('image.webp', 'image/webp'),
        );

        self::cropper()->crop(self::image('webp', ['x' => 0, 'y' => 0, 'width' => 1, 'height' => 1]));
    }

    /**
     * Builds a two-frame GIF from a GIF: its frame, then a frame filled with its last palette color.
     */
    private static function animatedGif(string $gif): string
    {
        $second = self::gd($gif);

        imagefilledrectangle($second, 0, 0, imagesx($second) - 1, imagesy($second) - 1, imagecolorstotal($second) - 1);

        ob_start();
        imagegif($second);

        $frame = (string) ob_get_clean();
        $packed = ord($gif[10]);
        $header = 13 + (($packed & 0x80) === 0 ? 0 : 3 * (2 << ($packed & 0x07)));

        return substr($gif, 0, -1) . substr($frame, $header, -1) . "\x3B";
    }

    private static function assertDark(GdImage $image, int $x, int $y, string $message): void
    {
        $rgb = imagecolorat($image, $x, $y);

        self::assertLessThan(
            100,
            ($rgb >> 16) & 0xFF,
            $message,
        );
    }

    private static function assertRed(GdImage $image, int $x, int $y, string $message): void
    {
        $rgb = imagecolorat($image, $x, $y);

        self::assertGreaterThan(
            150,
            ($rgb >> 16) & 0xFF,
            $message,
        );
        self::assertLessThan(
            100,
            ($rgb >> 8) & 0xFF,
            $message,
        );
        self::assertLessThan(
            100,
            $rgb & 0xFF,
            $message,
        );
    }

    /**
     * Asserts that two images have the same size and the same RGBA color at every pixel.
     */
    private static function assertSamePixels(GdImage $expected, GdImage $actual, string $message): void
    {
        self::assertSame(
            [imagesx($expected), imagesy($expected)],
            [imagesx($actual), imagesy($actual)],
            $message,
        );

        $mismatches = [];

        for ($y = 0; $y < imagesy($expected); $y++) {
            for ($x = 0; $x < imagesx($expected); $x++) {
                $want = imagecolorsforindex($expected, (int) imagecolorat($expected, $x, $y));
                $got = imagecolorsforindex($actual, (int) imagecolorat($actual, $x, $y));

                if ($want !== $got) {
                    $mismatches[] = "{$x},{$y}: " . implode(',', $got) . ' instead of ' . implode(',', $want);
                }
            }
        }

        self::assertSame(
            [],
            array_slice($mismatches, 0, 5),
            $message,
        );
    }

    /**
     * Asserts that two images have the same size and the same nearest fixture color at the center of each quadrant,
     * for lossy formats.
     */
    private static function assertSameQuadrants(GdImage $expected, GdImage $actual, string $message): void
    {
        $width = imagesx($expected);
        $height = imagesy($expected);

        self::assertSame(
            [$width, $height],
            [imagesx($actual), imagesy($actual)],
            $message,
        );

        foreach ([[1, 1], [3, 1], [1, 3], [3, 3]] as [$column, $row]) {
            $x = intdiv($width * $column, 4);
            $y = intdiv($height * $row, 4);

            self::assertSame(
                self::nearestColor($expected, $x, $y),
                self::nearestColor($actual, $x, $y),
                "{$message} Pixel {$x},{$y}.",
            );
        }
    }

    /**
     * Keeps the 16x8 fixtures inside an explicit test-only resource budget.
     */
    private static function cropper(int $quality = 90): ImageCropper
    {
        return new ImageCropper(
            maxPixels: self::WIDTH * self::HEIGHT,
            maxDimension: self::WIDTH,
            maxInputBytes: 65_536,
            quality: $quality,
        );
    }

    private static function decode(EncodedFile $file): GdImage
    {
        $image = imagecreatefromstring($file->getData());

        self::assertInstanceOf(
            GdImage::class,
            $image,
            'Output must be a decodable image.',
        );

        return $image;
    }

    /**
     * Encodes a 16x8 image with an opaque red top-left quadrant over a transparent background.
     */
    private static function encode(string $format, int $quality = 100): string
    {
        $image = imagecreatetruecolor(self::WIDTH, self::HEIGHT);

        self::assertInstanceOf(
            GdImage::class,
            $image,
            'Fixture image must be created.',
        );

        imagealphablending($image, false);
        imagesavealpha($image, true);
        imagefill($image, 0, 0, (int) imagecolorallocatealpha($image, 0, 0, 0, 127));
        imagefilledrectangle($image, 0, 0, 7, 3, (int) imagecolorallocate($image, 255, 0, 0));

        ob_start();

        match ($format) {
            'bmp' => imagebmp($image),
            'gif' => imagegif($image),
            'jpeg' => imagejpeg($image, null, $quality),
            'webp' => imagewebp($image),
            default => imagepng($image),
        };

        return (string) ob_get_clean();
    }

    /**
     * @return array{x: int, y: int, width: int, height: int}
     */
    private static function fullRect(): array
    {
        return ['x' => 0, 'y' => 0, 'width' => 100, 'height' => 100];
    }

    /**
     * Decodes binary image data with GD, which ignores EXIF orientation.
     */
    private static function gd(string $data): GdImage
    {
        $image = imagecreatefromstring($data);

        self::assertInstanceOf(
            GdImage::class,
            $image,
            'Fixture must be decodable.',
        );

        return $image;
    }

    /**
     * @param array{x: int, y: int, width: int, height: int} $rect
     */
    private static function image(string $format, array $rect): EncodedFile
    {
        return EncodedFile::fromArray(
            [
                'name' => "image.{$format}",
                'data' => base64_encode(self::encode($format)),
                'metadata' => ['crop' => ['rect' => $rect]],
            ],
        );
    }

    /**
     * Returns the name of the quadrant fixture color closest to a pixel.
     */
    private static function nearestColor(GdImage $image, int $x, int $y): string
    {
        $rgba = imagecolorsforindex($image, (int) imagecolorat($image, $x, $y));
        $nearest = '';
        $shortest = PHP_INT_MAX;

        foreach (self::QUADRANT_COLORS as $name => [$red, $green, $blue]) {
            $distance = ($rgba['red'] - $red) ** 2 + ($rgba['green'] - $green) ** 2 + ($rgba['blue'] - $blue) ** 2;

            if ($distance < $shortest) {
                $nearest = $name;
                $shortest = $distance;
            }
        }

        return $nearest;
    }

    /**
     * Mirrors and rotates an image with one GD call per step, in the order of the crop state contract: left to right,
     * top to bottom, then clockwise.
     */
    private static function oriented(GdImage $image, bool $flipX, bool $flipY, int $rotate): GdImage
    {
        if ($flipX) {
            imageflip($image, IMG_FLIP_HORIZONTAL);
        }

        if ($flipY) {
            imageflip($image, IMG_FLIP_VERTICAL);
        }

        if ($rotate === 0) {
            return $image;
        }

        $rotated = imagerotate($image, -$rotate, 0);

        self::assertInstanceOf(
            GdImage::class,
            $rotated,
            'Reference rotation must succeed.',
        );

        return $rotated;
    }

    /**
     * @param array{x: int, y: int, width: int, height: int} $rect
     */
    private static function png(array $rect): EncodedFile
    {
        return self::image('png', $rect);
    }

    /**
     * Encodes a 32x16 image with a red top-left, translucent green top-right, blue bottom-left, and transparent
     * bottom-right quadrant. GIF keeps a palette whose first color is transparent; JPEG drops the alpha channel.
     */
    private static function quadrants(string $format): string
    {
        $image = $format === 'gif' ? imagecreate(32, 16) : imagecreatetruecolor(32, 16);

        self::assertInstanceOf(
            GdImage::class,
            $image,
            'Quadrant fixture must be created.',
        );

        imagealphablending($image, false);
        imagesavealpha($image, true);

        $transparent = (int) imagecolorallocatealpha($image, 0, 0, 0, 127);
        $red = (int) imagecolorallocate($image, 255, 0, 0);
        $green = (int) imagecolorallocatealpha($image, 0, 200, 0, $format === 'gif' ? 0 : 64);
        $blue = (int) imagecolorallocate($image, 0, 0, 255);

        imagecolortransparent($image, $format === 'gif' ? $transparent : -1);
        imagefilledrectangle($image, 0, 0, 31, 15, $transparent);
        imagefilledrectangle($image, 0, 0, 15, 7, $red);
        imagefilledrectangle($image, 16, 0, 31, 7, $green);
        imagefilledrectangle($image, 0, 8, 15, 15, $blue);

        ob_start();

        match ($format) {
            'gif' => imagegif($image),
            'jpeg' => imagejpeg($image, null, 100),
            'webp' => imagewebp($image, null, 100),
            default => imagepng($image),
        };

        return (string) ob_get_clean();
    }

    /**
     * Crops the JPEG fixture with plain GD calls and encodes it with the given quality.
     *
     * @param array{x: int, y: int, width: int, height: int} $rect
     */
    private static function reference(array $rect, int $quality): string
    {
        $image = imagecreatefromstring(self::encode('jpeg'));

        self::assertInstanceOf(
            GdImage::class,
            $image,
            'Reference image must be decodable.',
        );

        $cropped = imagecrop($image, $rect);

        self::assertInstanceOf(
            GdImage::class,
            $cropped,
            'Reference crop must succeed.',
        );

        ob_start();
        imagejpeg($cropped, null, $quality);

        return (string) ob_get_clean();
    }

    /**
     * Copies the RGBA color of every pixel of a rectangle onto a true color image, without GD's crop, which skips the
     * transparent color with some libgd releases.
     *
     * @param array{x: int, y: int, width: int, height: int} $rect
     */
    private static function section(GdImage $image, array $rect): GdImage
    {
        $section = imagecreatetruecolor(max(1, $rect['width']), max(1, $rect['height']));

        self::assertInstanceOf(
            GdImage::class,
            $section,
            'Reference section must be created.',
        );

        imagealphablending($section, false);

        for ($y = 0; $y < $rect['height']; $y++) {
            for ($x = 0; $x < $rect['width']; $x++) {
                ['red' => $red, 'green' => $green, 'blue' => $blue, 'alpha' => $alpha] = imagecolorsforindex(
                    $image,
                    (int) imagecolorat($image, $rect['x'] + $x, $rect['y'] + $y),
                );

                imagesetpixel($section, $x, $y, (int) imagecolorallocatealpha($section, $red, $green, $blue, $alpha));
            }
        }

        return $section;
    }

    /**
     * Keeps the 32x16 quadrant fixtures inside an explicit test-only resource budget.
     */
    private static function transformCropper(): ImageCropper
    {
        return new ImageCropper(maxPixels: 512, maxDimension: 32, maxInputBytes: 65_536);
    }

    /**
     * Creates a file whose crop state carries a rectangle, flips, and a rotation.
     *
     * @param array{x: int, y: int, width: int, height: int} $rect
     */
    private static function transformed(
        string $format,
        string $data,
        array $rect,
        int $rotate,
        bool $flipX,
        bool $flipY,
    ): EncodedFile {
        return EncodedFile::fromArray(
            [
                'name' => "image.{$format}",
                'data' => base64_encode($data),
                'metadata' => [
                    'crop' => [
                        'rect' => $rect,
                        'aspectRatio' => null,
                        'rotate' => $rotate,
                        'flipX' => $flipX,
                        'flipY' => $flipY,
                    ],
                ],
            ],
        );
    }

    /**
     * Creates the PNG fixture with a crop state that carries the given aspect ratio.
     *
     * @param array{x: int, y: int, width: int, height: int} $rect
     */
    private static function withAspectRatio(array $rect, mixed $aspectRatio): EncodedFile
    {
        return EncodedFile::fromArray(
            [
                'name' => 'image.png',
                'data' => base64_encode(self::encode('png')),
                'metadata' => ['crop' => ['rect' => $rect, 'aspectRatio' => $aspectRatio]],
            ],
        );
    }

    /**
     * Inserts an APP1 EXIF segment with big-endian SHORT entries after the JPEG SOI marker.
     *
     * @param array<int, int> $entries Tag ids mapped to SHORT values.
     */
    private static function withExif(string $jpeg, array $entries): string
    {
        $ifd = pack('n', count($entries));

        foreach ($entries as $tag => $value) {
            $ifd .= pack('nnNnn', $tag, 3, 1, $value, 0);
        }

        $payload = "Exif\0\0" . 'MM' . pack('nN', 0x2A, 8) . $ifd . pack('N', 0);
        $segment = "\xFF\xE1" . pack('n', strlen($payload) + 2) . $payload;

        return substr($jpeg, 0, 2) . $segment . substr($jpeg, 2);
    }

    /**
     * Runs a callback with notices and warnings raised as exceptions, so a read outside an image fails the test.
     *
     * PHPUnit lowers `error_reporting()` while a test runs, so the handler raises every notice and warning.
     *
     * @template T
     *
     * @param callable(): T $callback
     *
     * @return T
     */
    private static function withStrictErrors(callable $callback): mixed
    {
        set_error_handler(
            static function (int $severity, string $message, string $file, int $line): never {
                throw new ErrorException($message, 0, $severity, $file, $line);
            },
            E_NOTICE | E_WARNING,
        );

        try {
            return $callback();
        } finally {
            restore_error_handler();
        }
    }
}
