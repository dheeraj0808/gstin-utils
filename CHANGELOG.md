# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2027-01-01

### Added
- Input cleaning across `normalizeGSTIN()` and all cleaning functions now strips the following from anywhere in the value (not only the ends):
  - spaces, tabs, line breaks, and non-breaking spaces (`\u00A0`)
  - hyphens and dashes (`-`, `–`, `—`, and the minus sign `−`)
  - invisible characters such as zero-width spaces and BOM (`\uFEFF`)
- Added `CHANGELOG.md`.
- Added unit tests for internal formatting cleanup, rejected separators (`/` and `.`), non-correction of mistyped characters (`O` vs `0`), `parseGSTIN()` trimmed `gstin` vs. cleaned `normalized`, and exhaustive single-character mutation checks on `27AAPFU0939F1ZV`.

### Changed
- `README.md` now documents the input-cleaning rules with examples, states clearly that validation checks format and check digit only (not active GST registration status), and updates the license attribution to match `LICENSE` (`Dheeraj Singh`).
- Synchronized package version to `1.1.0` in `package.json` and `package-lock.json`.

## [1.0.1] - 2026-03-15

### Changed
- Updated repository metadata, license attribution, and publishing workflow.

## [1.0.0] - 2026-03-14

### Added
- Initial release with GSTIN normalization, validation, parsing, masking, state-code lookup, and Luhn mod-36 checksum utilities.
