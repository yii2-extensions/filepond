# Testing

This package provides a consistent set of [Composer](https://getcomposer.org/) scripts for local validation, plus
[npm](https://www.npmjs.com/) scripts for the JavaScript runtime, the Cropper.js extension, and the prebuilt bundle.

These are package development checks. Keep the repository's Foxy manager set to `npm` and use its Node.js toolchain for
Vitest, Stryker, esbuild, and Playwright. Applications consuming the published extension use the committed bundle in
`src/asset/dist` and need none of these tools; see [installation](installation.md).

Tool references:

- [Actionlint](https://github.com/rhysd/actionlint) for GitHub Actions workflow linting.
- [Codespell](https://github.com/codespell-project/codespell) for spelling checks.
- [Composer Require Checker](https://github.com/maglnet/ComposerRequireChecker) for dependency definition checks.
- [Easy Coding Standard (ECS)](https://github.com/easy-coding-standard/easy-coding-standard) for coding standards.
- [EditorConfig Checker](https://github.com/editorconfig-checker/editorconfig-checker) for EditorConfig compliance.
- [esbuild](https://esbuild.github.io/) for the bundled and minified assets.
- [Gitleaks](https://github.com/gitleaks/gitleaks) for secret scanning.
- [Infection](https://infection.github.io/) for mutation testing.
- [Markdownlint-cli2](https://github.com/DavidAnson/markdownlint-cli2) for Markdown linting.
- [PHPStan](https://phpstan.org/) for static analysis.
- [PHPUnit](https://phpunit.de/) for unit tests.
- [Playwright](https://playwright.dev/) for the browser smoke test in Chromium and Firefox.
- [Prettier](https://prettier.io/) for Markdown and YAML formatting checks.
- [Rector](https://github.com/rectorphp/rector) for automated refactoring.
- [StrykerJS](https://stryker-mutator.io/) for JavaScript mutation testing.
- [Vitest](https://vitest.dev/) with [jsdom](https://github.com/jsdom/jsdom) for JavaScript unit tests.
- [Yamllint](https://github.com/adrienverge/yamllint) for YAML linting.
- [Zizmor](https://github.com/zizmorcore/zizmor) for GitHub Actions security audits.

## Automated refactoring (Rector)

Run Rector to apply automated code refactoring. This command modifies files.

```bash
composer rector
```

Preview the refactoring without modifying files.

```bash
composer rector-check
```

## Coding standards (ECS)

ECS uses PER Coding Style and the PHP 8.4 rules from `php-forge/coding-standard`. StyleCI uses the `recommended` preset
with project overrides.

Check coding standards without modifying files.

```bash
composer ecs-check
```

Apply coding standard fixes. Review the changes before keeping them.

```bash
composer ecs
```

## Dependency definition check

Verify that runtime dependencies are correctly declared in `composer.json`.

CI installs Composer Require Checker as a tool. Its parser requirement can conflict with the other development tools, so
the package does not require it; install it once to run the check locally:

```bash
composer global require maglnet/composer-require-checker
composer check-dependencies
```

## Mutation testing (Infection)

Run mutation testing.

```bash
composer mutation
```

Run mutation testing with PHPStan static analysis enabled.

```bash
composer mutation-static
```

Thresholds, thread count and memory options live in `infection.json5`. CI enforces the same thresholds.

## Repository quality checks

CI runs actionlint, codespell, EditorConfig Checker, markdownlint-cli2, Prettier and yamllint through the shared quality
workflow. It uses the shared configuration, and codespell also skips the generated bundle and locale files. The
repository's formatting rules remain in `.editorconfig`, which relaxes them for the generated bundle.

To lint workflows locally, make actionlint and ShellCheck available on `PATH`:

```bash
composer actionlint
```

## Static analysis (PHPStan)

Run static analysis.

```bash
composer static
```

## Unit tests (PHPUnit)

Run the full test suite.

```bash
composer tests
```

## Workflow security checks

CI runs zizmor and Gitleaks through the shared security workflow. Gitleaks uses the default rules plus an allowlist for
the dummy credentials in the test fixture. The scan step is skipped if `GITLEAKS_LICENSE` is unavailable to the
workflow.

To audit workflow files locally with the same pedantic persona, make zizmor available on `PATH`:

```bash
composer zizmor
```

Zizmor needs GitHub API access for its online audits. If the tool runs offline, report that limit separately. To request
an offline audit explicitly:

```bash
composer zizmor -- --offline
```

Report hosted CI execution and its PHP/OS matrix separately from these local commands. Keep generated reports in ignored
`internal/`.

## Passing extra arguments

Composer scripts support forwarding additional arguments using `--`.

Run PHPUnit with code coverage report generation.

```bash
composer tests -- --coverage-html internal/coverage
```

Run PHPStan with a different memory limit.

```bash
composer static -- --memory-limit=512M
```

## JavaScript tests (Vitest)

Install the Node.js toolchain (see `.nvmrc`) and run the tests in `tests/js` with 100% line, branch, and function
coverage thresholds. They cover the runtime, the extension registry, the encoded store, the Cropper.js extension, and
the PDF preview; the `<file-pond>` element itself is mocked, because jsdom cannot run it.
`tests/support/extension-option-keys.json` lists the extension option keys the widget derives from its typed properties:
PHPUnit checks that the widget emits exactly these keys, and Vitest checks that the installed FilePond extensions
declare them, so an upstream rename fails a test.

```bash
npm ci
npm run test:js
```

Run mutation testing for the JavaScript sources (minimum score 100%).

```bash
npm run test:mutation
```

The Stryker Vitest runner supports Vitest 5's
[`>` test-name separator](https://vitest.dev/guide/migration/#testnamepattern-matches-the-joined-full-name).

## Built assets

`npm run build` bundles FilePond 5, the extensions the runtime uses, Cropper.js, and `src/asset/widget`,
`src/asset/cropper` and `src/asset/pdf` into `src/asset/dist` (readable and minified script and stylesheet, plus the
FilePond worker scripts and `THIRD-PARTY-NOTICES.txt` with the license texts of every bundled npm package, read from
`node_modules`), and writes every upstream FilePond locale as a PHP file to `src/i18n/locale`. A bundled package without
a license file fails the build. It never writes the package-maintained `hy-am.php` and `ru-ru.php`, which must keep the
keys, structure and placeholders of `en-gb.php` (checked by `FilePondLocaleTest`). Run the build after editing the
JavaScript or CSS sources, or after updating the `filepond` or `cropperjs` packages, and commit the output. The build is
deterministic; the `assets` workflow runs the JavaScript tests, JavaScript mutation testing, and the build, and fails
when the committed files differ from a fresh build.

```bash
npm run build
```

## Browser smoke test (Playwright)

`tests/browser` drives the built minified bundle in headless Chromium or Firefox: it serves a fixture page with
`php -S`, adds files through the file input, the browse button and dropping, edits a crop, and submits the form in
multipart and encoded mode. Pasting is checked with `ClipboardEvent`s dispatched at the focused element, so that only
the focused widget takes the files and a paste in a text field or an editable element is not cancelled, and with Ctrl+V
from the clipboard, whose image the router crops and saves with `ImageCropper` and `FileSaver`; the tests count the
`paste` listeners through `destroy()`, `create()`, moves and removal, and check that the crop editor returns the focus
to the edit button after apply, cancel and Escape. Crops that rotate and flip an image with four colored quarters,
including a JPEG with an EXIF orientation and a file re-encoded by `imageTransform`, are checked on the image
`ImageCropper` saves: its size and the color of each quarter. It also renders a Yii `ActiveForm` with an encoded widget
and AJAX validation, using jQuery from the `jquery` development dependency and Yii's `yii.activeForm.js` from the
installed Yii; set `YII_ASSETS` to another directory with `yii.js`, `yii.activeForm.js` and `yii.validation.js`, such as
a Yii 2.0 `vendor/yiisoft/yii2/assets`, to test those files. A page rendered by the widget is also submitted with
JavaScript disabled. Another page renders `pdfPreview` widgets in multipart and encoded mode: the tests add generated
PDF files, check that the browser's viewer shows them and the seeded document, that removal, replacement, reset,
`destroy()` and removal from the page revoke the object URLs, the tab order, and the plain entry without an inline
viewer and under a policy that refuses `blob:` frames. Responses are read through Playwright routes, so a navigation
after a submission cannot discard them. Run it locally after `npm run build`. The `assets` workflow also runs it against
the committed bundle, in separate Chromium and Firefox jobs with PHP 8.4.

```bash
npm run test:browser
```

The test needs PHP on `PATH` with the `gd` and `exif` extensions, the Composer dependencies, and a Chromium binary:
`CHROMIUM_PATH`, the full Playwright browser when installed (`npx playwright install chromium`; the headless shell that
`--only-shell` installs has no PDF viewer), or `/usr/bin/chromium`.

Set `BROWSER_ENGINE=firefox` to run the same tests in Playwright's Firefox (`npx playwright install firefox`). The suite
turns on Firefox's PDF viewer, which Playwright's build turns off, and lets the page write the clipboard through the
`dom.events.testing.asyncClipboard` preference, because Playwright grants clipboard permissions only in Chromium.

```bash
BROWSER_ENGINE=firefox npm run test:browser
```

[Back to documentation](../README.md#documentation)
