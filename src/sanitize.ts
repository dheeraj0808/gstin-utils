/**
 * @module gstin-utils/sanitize
 *
 * Internal input-cleaning helpers shared across validator and state-code modules.
 */

/**
 * Matches characters stripped when cleaning user input anywhere in the value:
 * - whitespace: spaces, tabs, line breaks, non-breaking spaces (`\u00A0`), etc. (`\s`)
 * - hyphens and dashes: `-` (`\u002D`), Unicode hyphens/dashes (`\u2010`–`\u2015`), minus sign `−` (`\u2212`)
 * - invisible / zero-width characters: soft hyphen (`\u00AD`), Mongolian vowel separator (`\u180E`),
 *   zero-width spaces & directional marks (`\u200B`–`\u200F`), bidi controls (`\u202A`–`\u202E`),
 *   word joiner / invisible operators / bidi isolates (`\u2060`–`\u2069`), and BOM (`\uFEFF`)
 */
const STRIP_CHARS_REGEX =
  /[\s\u00A0\u00AD\u180E\u200B-\u200F\u2010-\u2015\u202A-\u202E\u2060-\u2069\u2212\uFEFF\u002D]/g;

/**
 * Coerces unknown input to a string and removes whitespace, hyphens/dashes,
 * and invisible characters from anywhere in the value.
 *
 * @internal
 */
export function cleanInput(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.replace(STRIP_CHARS_REGEX, '');
}

/**
 * Cleans input and converts ASCII letters to uppercase for GSTIN processing.
 *
 * @internal
 */
export function sanitizeGSTIN(input: unknown): string {
  return cleanInput(input).toUpperCase();
}
