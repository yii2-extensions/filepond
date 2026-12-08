<?php

declare(strict_types=1);

namespace yii2\extensions\filepond\tests\provider;

use yii2\extensions\filepond\tests\FilePondTest;

/**
 * Data provider for {@see FilePondTest} test cases.
 */
final class FilePondProvider
{
    /**
     * @return iterable<string, array{array<string, mixed>, string}>
     */
    public static function cropFormOptions(): iterable
    {
        yield 'no form option' => [
            [],
            "<file-pond class=\"filepond\">\n<input id=\"w0\" name=\"avatar\" type=\"file\">\n</file-pond>\n"
            . '<input id="w0-crop" name="avatar_crop" type="hidden">',
        ];
        yield 'form option' => [
            ['form' => 'upload-form'],
            "<file-pond class=\"filepond\" form=\"upload-form\">\n"
            . "<input id=\"w0\" name=\"avatar\" type=\"file\" form=\"upload-form\">\n</file-pond>\n"
            . '<input id="w0-crop" name="avatar_crop" type="hidden" form="upload-form">',
        ];
    }

    /**
     * @return iterable<string, array{array<string, mixed>, string}>
     */
    public static function cropInputNames(): iterable
    {
        yield 'plain name' => [
            ['name' => 'avatar'],
            'avatar_crop',
        ];
        yield 'bracketed name' => [
            ['name' => 'Upload[file]'],
            'Upload[file_crop]',
        ];
        yield 'nested name' => [
            ['name' => 'a[b][c]'],
            'a[b][c_crop]',
        ];
        yield 'multiple name' => [
            ['name' => 'Upload[files]', 'multiple' => true],
            'Upload[files_crop]',
        ];
        yield 'name with array suffix' => [
            ['name' => 'files[]'],
            'files_crop',
        ];
        yield 'bracketed name with array suffix' => [
            ['name' => 'a[b][]', 'multiple' => true],
            'a[b_crop]',
        ];
        yield 'custom name' => [
            ['name' => 'avatar', 'cropInputName' => 'crop'],
            'crop',
        ];
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function invalidAspectRatios(): iterable
    {
        yield 'word' => ['square'];
        yield 'leading text' => ['x1:1'];
        yield 'trailing text' => ['1:1x'];
        yield 'zero width' => ['0:1'];
        yield 'zero height' => ['1:0.0'];
    }

    /**
     * @return iterable<string, array{int}>
     */
    public static function invalidPdfPreviewHeights(): iterable
    {
        yield 'zero' => [0];
        yield 'negative' => [-320];
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function localeLanguages(): iterable
    {
        yield 'source language' => [
            'en-US',
            'en-gb',
        ];
        yield 'german' => [
            'de-AT',
            'de-de',
        ];
        yield 'spanish' => [
            'es-AR',
            'es-es',
        ];
        yield 'italian' => [
            'it',
            'it-it',
        ];
        yield 'portuguese' => [
            'pt-BR',
            'pt-pt',
        ];
        yield 'chinese' => [
            'zh-CN',
            'zh-cn',
        ];
        yield 'russian' => [
            'ru',
            'ru-ru',
        ];
        yield 'armenian' => [
            'hy-AM',
            'hy-am',
        ];
        yield 'language without bundled locale' => [
            'xx',
            'en-gb',
        ];
    }

    /**
     * @return iterable<string, array{array<string, mixed>, string}>
     */
    public static function nativeInputFormOptions(): iterable
    {
        yield 'disabled' => [
            ['disabled' => true],
            "<file-pond class=\"filepond\" disabled>\n<input id=\"w0\" name=\"avatar\" type=\"file\" disabled>\n</file-pond>",
        ];
        yield 'disabled as string' => [
            ['disabled' => 'disabled'],
            "<file-pond class=\"filepond\" disabled=\"disabled\">\n"
            . "<input id=\"w0\" name=\"avatar\" type=\"file\" disabled=\"disabled\">\n</file-pond>",
        ];
        yield 'enabled and no form' => [
            ['disabled' => false, 'form' => null],
            "<file-pond class=\"filepond\">\n<input id=\"w0\" name=\"avatar\" type=\"file\">\n</file-pond>",
        ];
        yield 'form' => [
            ['form' => 'upload-form'],
            "<file-pond class=\"filepond\" form=\"upload-form\">\n"
            . "<input id=\"w0\" name=\"avatar\" type=\"file\" form=\"upload-form\">\n</file-pond>",
        ];
        yield 'form and disabled' => [
            ['form' => 'upload-form', 'disabled' => true],
            "<file-pond class=\"filepond\" form=\"upload-form\" disabled>\n"
            . "<input id=\"w0\" name=\"avatar\" type=\"file\" form=\"upload-form\" disabled>\n</file-pond>",
        ];
    }

    /**
     * @return iterable<string, array{array<string, mixed>, array<string, mixed>}>
     */
    public static function pdfUrls(): iterable
    {
        yield 'relative' => [
            [
                'name' => 'report.pdf',
                'type' => 'application/pdf',
                'pdf' => '/documents/report.pdf',
            ],
            [
                'name' => 'report.pdf',
                'type' => 'application/pdf',
                'pdf' => 'https://example.com/documents/report.pdf',
            ],
        ];
        yield 'absolute' => [
            [
                'name' => 'report.pdf',
                'pdf' => 'https://files.example.org/report.pdf',
            ],
            [
                'name' => 'report.pdf',
                'pdf' => 'https://files.example.org/report.pdf',
            ],
        ];
        yield 'relative poster and PDF' => [
            [
                'name' => 'report.pdf',
                'poster' => 'thumbnails/report.png',
                'pdf' => 'documents/report.pdf',
            ],
            [
                'name' => 'report.pdf',
                'poster' => 'https://example.com/thumbnails/report.png',
                'pdf' => 'https://example.com/documents/report.pdf',
            ],
        ];
        yield 'other scheme kept as given' => [
            [
                'name' => 'report.pdf',
                'pdf' => 'javascript:alert(1)',
            ],
            [
                'name' => 'report.pdf',
                'pdf' => 'javascript:alert(1)',
            ],
        ];
    }

    /**
     * @return iterable<string, array{array<string, mixed>, array<string, mixed>}>
     */
    public static function posters(): iterable
    {
        yield 'root-relative' => [
            [
                'name' => 'a.jpg',
                'poster' => '/uploads/a.jpg',
            ],
            [
                'name' => 'a.jpg',
                'poster' => 'https://example.com/uploads/a.jpg',
            ],
        ];
        yield 'relative' => [
            [
                'name' => 'a.jpg',
                'poster' => 'uploads/a.jpg',
            ],
            [
                'name' => 'a.jpg',
                'poster' => 'https://example.com/uploads/a.jpg',
            ],
        ];
        yield 'relative with colon in path' => [
            [
                'name' => 'a.jpg',
                'poster' => 'uploads/a:b.jpg',
            ],
            [
                'name' => 'a.jpg',
                'poster' => 'https://example.com/uploads/a:b.jpg',
            ],
        ];
        yield 'absolute' => [
            [
                'name' => 'a.jpg',
                'poster' => 'https://cdn.example.org/a.jpg',
            ],
            [
                'name' => 'a.jpg',
                'poster' => 'https://cdn.example.org/a.jpg',
            ],
        ];
        yield 'protocol-relative' => [
            [
                'name' => 'a.jpg',
                'poster' => '//cdn.example.org/a.jpg',
            ],
            [
                'name' => 'a.jpg',
                'poster' => '//cdn.example.org/a.jpg',
            ],
        ];
        yield 'data URI' => [
            [
                'name' => 'a.png',
                'poster' => 'data:image/png;base64,iVBORw0KGgo=',
            ],
            [
                'name' => 'a.png',
                'poster' => 'data:image/png;base64,iVBORw0KGgo=',
            ],
        ];
        yield 'blob URL' => [
            [
                'name' => 'a.png',
                'poster' => 'blob:https://example.com/0f1e2d3c',
            ],
            [
                'name' => 'a.png',
                'poster' => 'blob:https://example.com/0f1e2d3c',
            ],
        ];
        yield 'uppercase scheme with digits and symbols' => [
            [
                'name' => 'a.png',
                'poster' => 'X-Web+2.0:a.png',
            ],
            [
                'name' => 'a.png',
                'poster' => 'X-Web+2.0:a.png',
            ],
        ];
        yield 'empty' => [
            [
                'name' => 'a.jpg',
                'poster' => '',
            ],
            [
                'name' => 'a.jpg',
                'poster' => '',
            ],
        ];
        yield 'non-string' => [
            [
                'name' => 'a.jpg',
                'poster' => 1,
            ],
            [
                'name' => 'a.jpg',
                'poster' => 1,
            ],
        ];
        yield 'missing' => [
            [
                'name' => 'a.jpg',
                'value' => 'a.jpg',
            ],
            [
                'name' => 'a.jpg',
                'value' => 'a.jpg',
            ],
        ];
    }
}
