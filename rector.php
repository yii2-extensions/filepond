<?php

declare(strict_types=1);

use PHPForge\CodingStandard\Linter;
use Rector\CodingStyle\Rector\ArrowFunction\ArrowFunctionDelegatingCallToFirstClassCallableRector;

return Linter::AUTO->rector(__DIR__)
    ->withImportNames(importDocBlockNames: false)
    ->withSkip(
        [
            // internal-mocker serializes the closure source into the generated mock functions, so the delegating
            // arrow functions must stay closures instead of first-class callables.
            ArrowFunctionDelegatingCallToFirstClassCallableRector::class => [
                __DIR__ . '/tests/support/MockerExtension.php',
            ],
        ],
    );
