# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 0.4.1 Under development

## 0.4.0 January 1, 2027

- refactor!: require PHP `8.4` and use native array searches for upload validation, crop limits and locale selection.

## 0.3.0 December 08, 2026

- feat!: migrate to FilePond 5 with a prebuilt bundle, multipart uploads by default and server-side crop; see `UPGRADE.md`.
- fix: include encoded FilePond values in ActiveForm AJAX validation requests.
- fix: pair multipart crops by position, keep crop ratios, replace single-file entries, harden the FilePond 5 runtime and ship bundled MIT licenses.
- feat: add `pdfPreview` and `pdfPreviewHeight` to show PDF entries in the browser's built-in viewer, replacing FilePond 4 `allowPdfPreview`.
- feat: add rotate and flip buttons to the crop editor, applied by `ImageCropper` before the crop; turn them off with `cropRotateFlip`.
- docs: document using the bundle without the widget through `FilePondAsset::register()` and `yii2FilePond.create()`.
- feat: add `paste`, on by default, so the widget that has the keyboard focus takes pasted files, replacing FilePond 4 `allowPaste`.
- docs: update `examples.md` to demonstrate dynamic input creation with `FilePond` and file size validation.

## 0.2.2 December 3, 2026

- docs: align `README.md` badges and Security section with the standard, add skill prompts and contracts, and add Scorecard.
- ci: update shared workflows, simplify asset checks and add PHP `8.6` to the test matrix.
- ci: use the shared quality and security defaults and remove the local lint configuration files and their Composer scripts.
- ci: remove unused configuration options from quality workflow.
- chore: update `ui-awesome/html` dependency version to `^0.7`.
- ci: run both supported Yii lines in a single build matrix.

## 0.2.1 October 22, 2026

- chore: document and sync bundled skills via Composer; pin CI actions to `v2.0.1` and align scripts, linters and testing docs with the template.
- fix: improve widget lifecycle, upload validation, cropper assets, and package docs, skills, and test tooling.

## 0.2.0 October 18, 2026

- docs: improve upload guides, runnable examples, PHPDoc, avatar recipe, documentation links, and FilePond skill distribution.
- docs: document Foxy 0.4 native consumer installation, frontend locks, and asset paths while retaining npm for package development.
- fix: require Yii2 2.0.55 or later to exclude CVE-2026-39850 while retaining Yii 22 support.
- chore: remove `README.md` requirements already shown in package badges.
- docs: update documentation with practical guides and examples for uploads, plugins, and image editing.
- docs(skills): resolve documentation against the installed package reference and preserve local fallbacks.
- feat!: require crop budgets; fix widget lifecycle, Image Edit cancellation, iterable uploads, assets, encoded validation, and stored-image IDs.
- docs: make the server-cropping example standalone with explicit image processing limits.

## 0.1.0 October 7, 2026

- feat: initial development release.
