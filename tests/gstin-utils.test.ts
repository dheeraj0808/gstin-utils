import {
  normalizeGSTIN,
  isValidGSTIN,
  validateGSTIN,
  parseGSTIN,
  getStateCodeFromGSTIN,
  getStateNameFromGSTIN,
  getPANFromGSTIN,
  maskGSTIN,
  isValidStateCode,
  computeChecksum,
  isChecksumValid,
  STATE_CODE_MAP,
  getAllStateCodes,
  getStateNameByCode,
} from '../src';

// ---------------------------------------------------------------------------
// normalizeGSTIN
// ---------------------------------------------------------------------------
describe('normalizeGSTIN', () => {
  it('trims whitespace and converts to uppercase', () => {
    expect(normalizeGSTIN('  27aapfu0939f1zv  ')).toBe('27AAPFU0939F1ZV');
  });

  it('returns empty string for null', () => {
    expect(normalizeGSTIN(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(normalizeGSTIN(undefined)).toBe('');
  });

  it('returns empty string for number input', () => {
    expect(normalizeGSTIN(12345)).toBe('');
  });

  it('returns empty string for empty string', () => {
    expect(normalizeGSTIN('')).toBe('');
  });

  it('handles already-uppercase input', () => {
    expect(normalizeGSTIN('27AAPFU0939F1ZV')).toBe('27AAPFU0939F1ZV');
  });

  it('handles mixed case', () => {
    expect(normalizeGSTIN('27AapFu0939f1Zv')).toBe('27AAPFU0939F1ZV');
  });

  it('removes spaces, tabs, line breaks, and non-breaking spaces anywhere', () => {
    expect(normalizeGSTIN('27 AAPFU0939F 1ZV')).toBe('27AAPFU0939F1ZV');
    expect(normalizeGSTIN('27\tAAPFU\n0939F\r\n1ZV')).toBe('27AAPFU0939F1ZV');
    expect(normalizeGSTIN('\u00A027\u00A0AAPFU0939F\u00A01ZV\u00A0')).toBe(
      '27AAPFU0939F1ZV'
    );
  });

  it('removes hyphens, en dashes, em dashes, and minus signs anywhere', () => {
    expect(normalizeGSTIN('27-AAPFU0939F-1ZV')).toBe('27AAPFU0939F1ZV');
    expect(normalizeGSTIN('27–AAPFU0939F–1ZV')).toBe('27AAPFU0939F1ZV');
    expect(normalizeGSTIN('27—AAPFU0939F—1ZV')).toBe('27AAPFU0939F1ZV');
    expect(normalizeGSTIN('27−AAPFU0939F−1ZV')).toBe('27AAPFU0939F1ZV');
  });

  it('removes invisible characters such as zero-width spaces and BOM anywhere', () => {
    expect(
      normalizeGSTIN('\uFEFF27\u200BAAPFU\u200C0939F\u200D1Z\u2060V\u00AD')
    ).toBe('27AAPFU0939F1ZV');
  });

  it('does not remove other characters such as slashes or dots', () => {
    expect(normalizeGSTIN('27/AAPFU0939F/1ZV')).toBe('27/AAPFU0939F/1ZV');
    expect(normalizeGSTIN('27.AAPFU0939F.1ZV')).toBe('27.AAPFU0939F.1ZV');
  });

  it('never corrects mistyped letters or digits (such as O to 0)', () => {
    expect(normalizeGSTIN('27AAPFUO939F1ZV')).toBe('27AAPFUO939F1ZV');
  });
});

// ---------------------------------------------------------------------------
// isValidGSTIN
// ---------------------------------------------------------------------------
describe('isValidGSTIN', () => {
  it('returns true for a valid GSTIN', () => {
    expect(isValidGSTIN('27AAPFU0939F1ZV')).toBe(true);
  });

  it('returns true for lowercase valid GSTIN (auto-normalized)', () => {
    expect(isValidGSTIN('27aapfu0939f1zv')).toBe(true);
  });

  it('returns false for wrong length', () => {
    expect(isValidGSTIN('27AAPFU0939F1Z')).toBe(false);
    expect(isValidGSTIN('27AAPFU0939F1ZVX')).toBe(false);
  });

  it('returns false for invalid state code', () => {
    expect(isValidGSTIN('00AAPFU0939F1ZV')).toBe(false);
  });

  it('returns false for invalid format', () => {
    expect(isValidGSTIN('ZZAAPFU0939F1ZV')).toBe(false);
  });

  it('returns false for null/undefined/empty', () => {
    expect(isValidGSTIN(null)).toBe(false);
    expect(isValidGSTIN(undefined)).toBe(false);
    expect(isValidGSTIN('')).toBe(false);
  });

  it('returns false for wrong checksum', () => {
    // Change last char from V to A
    expect(isValidGSTIN('27AAPFU0939F1ZA')).toBe(false);
  });

  it('returns false for numeric input', () => {
    expect(isValidGSTIN(123456789012345)).toBe(false);
  });

  it('accepts spaces, tabs, line breaks, NBSP, hyphens/dashes, and invisible chars anywhere', () => {
    expect(isValidGSTIN('27 AAPFU0939F 1ZV')).toBe(true);
    expect(isValidGSTIN('27-AAPFU0939F-1ZV')).toBe(true);
    expect(isValidGSTIN('27aapfu0939f1zv')).toBe(true);
    expect(isValidGSTIN('\uFEFF27\tAAPFU\n0939F\u00A01ZV\u200B')).toBe(true);
    expect(isValidGSTIN('27–AAPFU—0939F−1ZV')).toBe(true);
  });

  it('keeps slash- and dot-separated inputs invalid', () => {
    expect(isValidGSTIN('27/AAPFU0939F/1ZV')).toBe(false);
    expect(isValidGSTIN('27.AAPFU0939F.1ZV')).toBe(false);
  });

  it('keeps mistyped letters or digits invalid without auto-correction', () => {
    expect(isValidGSTIN('27AAPFUO939F1ZV')).toBe(false);
    expect(isValidGSTIN('27AAPFU0939FIZV')).toBe(false);
  });

  it('returns false when any single character of 27AAPFU0939F1ZV is changed', () => {
    const valid = '27AAPFU0939F1ZV';
    const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    for (let i = 0; i < valid.length; i++) {
      for (const ch of alphabet) {
        if (ch === valid[i]) continue;
        const mutated = valid.slice(0, i) + ch + valid.slice(i + 1);
        expect(isValidGSTIN(mutated)).toBe(false);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// validateGSTIN
// ---------------------------------------------------------------------------
describe('validateGSTIN', () => {
  it('returns all-valid result for a correct GSTIN', () => {
    const result = validateGSTIN('27AAPFU0939F1ZV');
    expect(result.isValid).toBe(true);
    expect(result.formatValid).toBe(true);
    expect(result.lengthValid).toBe(true);
    expect(result.stateCodeValid).toBe(true);
    expect(result.panSegmentValid).toBe(true);
    expect(result.entityCodeValid).toBe(true);
    expect(result.defaultZValid).toBe(true);
    expect(result.checksumValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('reports length error for short input', () => {
    const result = validateGSTIN('27AAP');
    expect(result.isValid).toBe(false);
    expect(result.lengthValid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0]).toContain('15 characters');
  });

  it('reports invalid state code', () => {
    // 00 is not a valid state code; keep rest of format valid
    const result = validateGSTIN('00AAPFU0939F1ZV');
    expect(result.stateCodeValid).toBe(false);
    expect(result.errors.some((e) => e.includes('state'))).toBe(true);
  });

  it('reports invalid PAN segment', () => {
    // Replace PAN with invalid pattern (digits where letters should be)
    const result = validateGSTIN('271111111111AZA');
    expect(result.panSegmentValid).toBe(false);
  });

  it('reports invalid default Z character', () => {
    // Replace Z (index 13) with 'A'
    const result = validateGSTIN('27AAPFU0939F1AV');
    expect(result.defaultZValid).toBe(false);
  });

  it('reports checksum error', () => {
    const result = validateGSTIN('27AAPFU0939F1ZA');
    expect(result.checksumValid).toBe(false);
    expect(result.errors.some((e) => e.includes('Checksum'))).toBe(true);
  });

  it('handles null input gracefully', () => {
    const result = validateGSTIN(null);
    expect(result.isValid).toBe(false);
    expect(result.lengthValid).toBe(false);
  });

  it('handles empty string input', () => {
    const result = validateGSTIN('');
    expect(result.isValid).toBe(false);
    expect(result.lengthValid).toBe(false);
  });

  it('validates cleaned inputs with spaces, dashes, and invisible characters', () => {
    expect(validateGSTIN('27 AAPFU0939F 1ZV').isValid).toBe(true);
    expect(validateGSTIN('27-AAPFU0939F-1ZV').isValid).toBe(true);
    expect(validateGSTIN('\uFEFF27–aapfu\u200B0939f—1z−v').isValid).toBe(true);
  });

  it('rejects slash/dot separators and mistyped characters', () => {
    expect(validateGSTIN('27/AAPFU0939F/1ZV').isValid).toBe(false);
    expect(validateGSTIN('27.AAPFU0939F.1ZV').isValid).toBe(false);
    expect(validateGSTIN('27AAPFUO939F1ZV').isValid).toBe(false);
  });

  it('reports invalid when any single character of 27AAPFU0939F1ZV is changed', () => {
    const valid = '27AAPFU0939F1ZV';
    for (let i = 0; i < valid.length; i++) {
      const replacement = valid[i] === 'X' ? 'Y' : 'X';
      const mutated = valid.slice(0, i) + replacement + valid.slice(i + 1);
      expect(validateGSTIN(mutated).isValid).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------
// parseGSTIN
// ---------------------------------------------------------------------------
describe('parseGSTIN', () => {
  it('parses a valid GSTIN into its parts', () => {
    const result = parseGSTIN('27AAPFU0939F1ZV');
    expect(result).not.toBeNull();
    expect(result!.gstin).toBe('27AAPFU0939F1ZV');
    expect(result!.normalized).toBe('27AAPFU0939F1ZV');
    expect(result!.stateCode).toBe('27');
    expect(result!.stateName).toBe('Maharashtra');
    expect(result!.pan).toBe('AAPFU0939F');
    expect(result!.entityCode).toBe('1');
    expect(result!.defaultChar).toBe('Z');
    expect(result!.checksum).toBe('V');
    expect(result!.isValid).toBe(true);
  });

  it('returns null for input shorter than 15 chars', () => {
    expect(parseGSTIN('27AAP')).toBeNull();
    expect(parseGSTIN('')).toBeNull();
    expect(parseGSTIN(null)).toBeNull();
    expect(parseGSTIN(undefined)).toBeNull();
  });

  it('preserves original input in gstin field', () => {
    const result = parseGSTIN('  27aapfu0939f1zv  ');
    expect(result).not.toBeNull();
    expect(result!.gstin).toBe('27aapfu0939f1zv');
    expect(result!.normalized).toBe('27AAPFU0939F1ZV');
  });

  it('keeps trimmed user input in gstin and cleans only normalized', () => {
    const spaced = parseGSTIN('  27 AAPFU0939F 1ZV  ');
    expect(spaced).not.toBeNull();
    expect(spaced!.gstin).toBe('27 AAPFU0939F 1ZV');
    expect(spaced!.normalized).toBe('27AAPFU0939F1ZV');
    expect(spaced!.isValid).toBe(true);

    const dashed = parseGSTIN('\t27-aapfu0939f-1zv\n');
    expect(dashed).not.toBeNull();
    expect(dashed!.gstin).toBe('27-aapfu0939f-1zv');
    expect(dashed!.normalized).toBe('27AAPFU0939F1ZV');
    expect(dashed!.isValid).toBe(true);

    const slashed = parseGSTIN('  27/AAPFU0939F/1ZV  ');
    expect(slashed).not.toBeNull();
    expect(slashed!.gstin).toBe('27/AAPFU0939F/1ZV');
    expect(slashed!.normalized).toBe('27/AAPFU0939F/1ZV');
    expect(slashed!.isValid).toBe(false);
  });

  it('shows "Unknown" for unrecognized state code', () => {
    // 00 is not in the state map
    const result = parseGSTIN('00AAPFU0939F1ZV');
    expect(result).not.toBeNull();
    expect(result!.stateName).toBe('Unknown');
    expect(result!.isValid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// getStateCodeFromGSTIN
// ---------------------------------------------------------------------------
describe('getStateCodeFromGSTIN', () => {
  it('extracts state code from valid GSTIN', () => {
    expect(getStateCodeFromGSTIN('27AAPFU0939F1ZV')).toBe('27');
  });

  it('extracts state code from lowercase GSTIN', () => {
    expect(getStateCodeFromGSTIN('27aapfu0939f1zv')).toBe('27');
  });

  it('cleans spaces, dashes, and invisible chars before extracting state code', () => {
    expect(getStateCodeFromGSTIN('\uFEFF2-7\u200B AAPFU0939F 1ZV')).toBe('27');
  });

  it('returns null for very short input', () => {
    expect(getStateCodeFromGSTIN('2')).toBeNull();
    expect(getStateCodeFromGSTIN('')).toBeNull();
  });

  it('returns null for null/undefined', () => {
    expect(getStateCodeFromGSTIN(null)).toBeNull();
    expect(getStateCodeFromGSTIN(undefined)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// getStateNameFromGSTIN
// ---------------------------------------------------------------------------
describe('getStateNameFromGSTIN', () => {
  it('returns state name for valid GSTIN', () => {
    expect(getStateNameFromGSTIN('27AAPFU0939F1ZV')).toBe('Maharashtra');
  });

  it('returns null for unknown state code', () => {
    expect(getStateNameFromGSTIN('00AAPFU0939F1ZV')).toBeNull();
  });

  it('returns null for empty input', () => {
    expect(getStateNameFromGSTIN('')).toBeNull();
    expect(getStateNameFromGSTIN(null)).toBeNull();
  });

  it('works with different state codes', () => {
    expect(getStateNameFromGSTIN('07AAPFU0939F1ZV')).toBe('Delhi');
    expect(getStateNameFromGSTIN('33AAPFU0939F1ZV')).toBe('Tamil Nadu');
    expect(getStateNameFromGSTIN('29AAPFU0939F1ZV')).toBe('Karnataka');
  });

  it('cleans internal formatting before resolving state name', () => {
    expect(getStateNameFromGSTIN('2–7\u00A0AAPFU0939F-1ZV')).toBe('Maharashtra');
  });
});

// ---------------------------------------------------------------------------
// getPANFromGSTIN
// ---------------------------------------------------------------------------
describe('getPANFromGSTIN', () => {
  it('extracts PAN from valid GSTIN', () => {
    expect(getPANFromGSTIN('27AAPFU0939F1ZV')).toBe('AAPFU0939F');
  });

  it('works with lowercase input', () => {
    expect(getPANFromGSTIN('27aapfu0939f1zv')).toBe('AAPFU0939F');
  });

  it('cleans internal formatting before extracting PAN', () => {
    expect(getPANFromGSTIN('27-AAPFU\u200B 0939F-1ZV')).toBe('AAPFU0939F');
  });

  it('returns null for short input', () => {
    expect(getPANFromGSTIN('27AAPFU093')).toBeNull();
  });

  it('returns null for null/undefined', () => {
    expect(getPANFromGSTIN(null)).toBeNull();
    expect(getPANFromGSTIN(undefined)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// maskGSTIN
// ---------------------------------------------------------------------------
describe('maskGSTIN', () => {
  it('masks a valid GSTIN', () => {
    expect(maskGSTIN('27AAPFU0939F1ZV')).toBe('27AAP****39F1ZV');
  });

  it('masks lowercase input (after normalization)', () => {
    expect(maskGSTIN('27aapfu0939f1zv')).toBe('27AAP****39F1ZV');
  });

  it('cleans internal formatting before masking', () => {
    expect(maskGSTIN('27 AAPFU0939F 1ZV')).toBe('27AAP****39F1ZV');
    expect(maskGSTIN('27-AAPFU0939F-1ZV')).toBe('27AAP****39F1ZV');
  });

  it('returns null for short input', () => {
    expect(maskGSTIN('27AAP')).toBeNull();
    expect(maskGSTIN('')).toBeNull();
  });

  it('returns null for null/undefined', () => {
    expect(maskGSTIN(null)).toBeNull();
    expect(maskGSTIN(undefined)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// isValidStateCode
// ---------------------------------------------------------------------------
describe('isValidStateCode', () => {
  it('returns true for known state codes', () => {
    expect(isValidStateCode('01')).toBe(true);
    expect(isValidStateCode('27')).toBe(true);
    expect(isValidStateCode('37')).toBe(true);
    expect(isValidStateCode('99')).toBe(true);
  });

  it('returns false for unknown codes', () => {
    expect(isValidStateCode('00')).toBe(false);
    expect(isValidStateCode('40')).toBe(false);
    expect(isValidStateCode('98')).toBe(false);
  });

  it('returns false for non-string input', () => {
    expect(isValidStateCode(27)).toBe(false);
    expect(isValidStateCode(null)).toBe(false);
    expect(isValidStateCode(undefined)).toBe(false);
  });

  it('handles whitespace-padded codes', () => {
    expect(isValidStateCode(' 27 ')).toBe(true);
  });

  it('cleans internal whitespace, dashes, and invisible chars', () => {
    expect(isValidStateCode('\uFEFF2-7\u200B')).toBe(true);
    expect(isValidStateCode('2\u00A07')).toBe(true);
    expect(isValidStateCode('2/7')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Checksum utilities
// ---------------------------------------------------------------------------
describe('computeChecksum', () => {
  it('computes correct checksum for known GSTIN', () => {
    expect(computeChecksum('27AAPFU0939F1ZV')).toBe('V');
  });

  it('computes checksum that differs for altered input', () => {
    const checksum = computeChecksum('27AAPFU0939F1ZA');
    expect(checksum).not.toBe('A');
    expect(checksum).toBe('V'); // correct checksum is still V
  });
});

describe('isChecksumValid', () => {
  it('returns true for valid GSTIN', () => {
    expect(isChecksumValid('27AAPFU0939F1ZV')).toBe(true);
  });

  it('returns false for tampered checksum', () => {
    expect(isChecksumValid('27AAPFU0939F1ZA')).toBe(false);
  });

  it('returns false for non-15-char input', () => {
    expect(isChecksumValid('27AAPFU')).toBe(false);
  });

  it('returns false for non-string input', () => {
    expect(isChecksumValid(123456789012345 as any)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// State code data helpers
// ---------------------------------------------------------------------------
describe('STATE_CODE_MAP', () => {
  it('contains Maharashtra as 27', () => {
    expect(STATE_CODE_MAP['27']).toBe('Maharashtra');
  });

  it('contains Delhi as 07', () => {
    expect(STATE_CODE_MAP['07']).toBe('Delhi');
  });

  it('contains special code 97', () => {
    expect(STATE_CODE_MAP['97']).toBe('Other Territory');
  });
});

describe('getAllStateCodes', () => {
  it('returns an array of strings', () => {
    const codes = getAllStateCodes();
    expect(Array.isArray(codes)).toBe(true);
    expect(codes.length).toBeGreaterThan(30);
    expect(codes).toContain('27');
    expect(codes).toContain('07');
  });
});

describe('getStateNameByCode', () => {
  it('returns state name for valid code', () => {
    expect(getStateNameByCode('27')).toBe('Maharashtra');
  });

  it('returns undefined for invalid code', () => {
    expect(getStateNameByCode('00')).toBeUndefined();
  });

  it('returns undefined for non-string', () => {
    expect(getStateNameByCode(27 as any)).toBeUndefined();
  });

  it('trims whitespace', () => {
    expect(getStateNameByCode(' 27 ')).toBe('Maharashtra');
  });

  it('cleans internal whitespace, dashes, and invisible chars', () => {
    expect(getStateNameByCode('\uFEFF2-7\u200B')).toBe('Maharashtra');
    expect(getStateNameByCode('2\u00A07')).toBe('Maharashtra');
    expect(getStateNameByCode('2.7')).toBeUndefined();
  });
});
