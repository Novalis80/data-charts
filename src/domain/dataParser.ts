import Papa from 'papaparse';

export type UploadFileFormat = 'csv' | 'json';

export type RawCellValue = string | number | boolean | null;

export interface ParsedColumnHeader {
  key: string;
  label: string;
}

export interface ParsedTable {
  fileName: string;
  format: UploadFileFormat;
  delimiter?: string;
  headers: ParsedColumnHeader[];
  rows: Array<Record<string, RawCellValue>>;
  rowCount: number;
  warnings: string[];
}

export class DataParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DataParseError';
  }
}

const MONTH_NAME_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

const COMMA_THOUSANDS_RE = /^[1-9]\d{0,2}(,\d{3})+$/;
const DOT_THOUSANDS_RE = /^[1-9]\d{0,2}(\.\d{3})+$/;
const SCIENTIFIC_RE = /^\d+(?:\.\d+)?[eE][+-]?\d+$/;

function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function createUtcDate(
  year: number,
  monthIndex: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): Date | null {
  if (
    !Number.isInteger(year) ||
    year < 1000 ||
    year > 9999 ||
    monthIndex < 0 ||
    monthIndex > 11 ||
    day < 1 ||
    day > 31 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59
  ) {
    return null;
  }

  const date = new Date(Date.UTC(year, monthIndex, day, hour, minute, second));
  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== monthIndex ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Parses US and European formatted numbers (including optional currency symbols
 * and trailing percent signs). Never coerces unparseable text to 0.
 */
export function parseLocaleNumber(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? (raw === 0 ? 0 : raw) : null;
  }
  if (typeof raw !== 'string') {
    return null;
  }

  let s = raw.replace(/[\u00A0\u202F]/g, ' ').trim();
  if (s === '') {
    return null;
  }

  let sign = 1;

  // Optional sign before currency symbol (e.g. "-$1,250.75")
  if (s.startsWith('-')) {
    sign = -1;
    s = s.slice(1).trim();
  } else if (s.startsWith('+')) {
    s = s.slice(1).trim();
  }

  // Optional leading currency symbol (e.g. "$", "€", "£")
  if (s.startsWith('$') || s.startsWith('€') || s.startsWith('£')) {
    s = s.slice(1).trim();
  }

  // Optional sign after currency symbol (e.g. "$-1,250.75")
  if (sign === 1 && s.startsWith('-')) {
    sign = -1;
    s = s.slice(1).trim();
  } else if (sign === 1 && s.startsWith('+')) {
    s = s.slice(1).trim();
  }

  // Optional trailing percent or currency symbol (e.g. "45.2%", "1.234,50 €")
  if (
    s.endsWith('%') ||
    s.endsWith('$') ||
    s.endsWith('€') ||
    s.endsWith('£')
  ) {
    s = s.slice(0, -1).trim();
  }

  if (s === '') {
    return null;
  }

  if (SCIENTIFIC_RE.test(s)) {
    const val = Number(s) * sign;
    return Number.isFinite(val) ? (val === 0 ? 0 : val) : null;
  }

  // After stripping currency/sign/percent, only digits, dots, and commas are valid
  if (!/^[0-9.,]+$/.test(s)) {
    return null;
  }

  const hasDot = s.includes('.');
  const hasComma = s.includes(',');
  let normalized: string;

  if (hasDot && hasComma) {
    const lastDot = s.lastIndexOf('.');
    const lastComma = s.lastIndexOf(',');

    if (lastComma > lastDot) {
      // European format: 1.234,50 or 1.234.567,5
      const intPart = s.slice(0, lastComma);
      const fracPart = s.slice(lastComma + 1);
      if (
        intPart.includes(',') ||
        fracPart.length === 0 ||
        fracPart.includes('.') ||
        !DOT_THOUSANDS_RE.test(intPart)
      ) {
        return null;
      }
      normalized = `${intPart.replace(/\./g, '')}.${fracPart}`;
    } else {
      // US format: 1,234.50 or 1,234,567.5
      const intPart = s.slice(0, lastDot);
      const fracPart = s.slice(lastDot + 1);
      if (
        intPart.includes('.') ||
        fracPart.length === 0 ||
        fracPart.includes(',') ||
        !COMMA_THOUSANDS_RE.test(intPart)
      ) {
        return null;
      }
      normalized = `${intPart.replace(/,/g, '')}.${fracPart}`;
    }
  } else if (hasComma) {
    if (COMMA_THOUSANDS_RE.test(s)) {
      // US thousands grouping: 1,234 or 1,234,567
      normalized = s.replace(/,/g, '');
    } else if (s.indexOf(',') === s.lastIndexOf(',')) {
      // Single comma decimal: 42,5 or 0,125 or ,5
      const [intPart, fracPart] = s.split(',');
      if (intPart.length === 0 && fracPart.length === 0) {
        return null;
      }
      normalized = `${intPart || '0'}.${fracPart}`;
    } else {
      return null;
    }
  } else if (hasDot) {
    if (s.indexOf('.') === s.lastIndexOf('.')) {
      // Single dot decimal: 45.2 or 1250.75 or .5
      const [intPart, fracPart] = s.split('.');
      if (intPart.length === 0 && fracPart.length === 0) {
        return null;
      }
      normalized = `${intPart || '0'}.${fracPart}`;
    } else if (DOT_THOUSANDS_RE.test(s)) {
      // European thousands grouping without decimals: 1.234.567
      normalized = s.replace(/\./g, '');
    } else {
      // Reject multi-dot strings like "15.01.2024" or "1.2.3"
      return null;
    }
  } else {
    normalized = s;
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  const signed = parsed * sign;
  return signed === 0 ? 0 : signed;
}

/**
 * Parses ISO dates, European DD.MM.YYYY dates, slash dates, named-month dates,
 * and quarter strings into UTC Date instances. Bare integers like "2024" return null.
 */
export function parseFlexibleDate(raw: unknown): Date | null {
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? null : raw;
  }
  if (typeof raw !== 'string') {
    return null;
  }

  const s = raw.trim();
  if (s === '' || /^\d+$/.test(s)) {
    return null;
  }

  // 1. ISO date or datetime: YYYY-MM-DD or YYYY/MM/DD (+ optional time & timezone offset)
  const isoMatch =
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:(Z)|([+-])(\d{2}):?(\d{2}))?)?$/.exec(
      s,
    );
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const hour = isoMatch[4] ? Number(isoMatch[4]) : 0;
    const minute = isoMatch[5] ? Number(isoMatch[5]) : 0;
    const second = isoMatch[6] ? Number(isoMatch[6]) : 0;
    const baseDate = createUtcDate(year, month, day, hour, minute, second);
    if (!baseDate) {
      return null;
    }
    if (isoMatch[8] && isoMatch[9] && isoMatch[10]) {
      const tzHours = Number(isoMatch[9]);
      const tzMinutes = Number(isoMatch[10]);
      if (tzHours > 23 || tzMinutes > 59) {
        return null;
      }
      const sign = isoMatch[8] === '+' ? 1 : -1;
      const offsetMs = sign * (tzHours * 60 + tzMinutes) * 60_000;
      return new Date(baseDate.getTime() - offsetMs);
    }
    return baseDate;
  }

  // 2. ISO month: YYYY-MM
  const isoMonthMatch = /^(\d{4})-(\d{2})$/.exec(s);
  if (isoMonthMatch) {
    return createUtcDate(Number(isoMonthMatch[1]), Number(isoMonthMatch[2]) - 1, 1);
  }

  // 3. European dot date: DD.MM.YYYY (+ optional time)
  const euMatch =
    /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(
      s,
    );
  if (euMatch) {
    const day = Number(euMatch[1]);
    const month = Number(euMatch[2]) - 1;
    const year = Number(euMatch[3]);
    const hour = euMatch[4] ? Number(euMatch[4]) : 0;
    const minute = euMatch[5] ? Number(euMatch[5]) : 0;
    const second = euMatch[6] ? Number(euMatch[6]) : 0;
    return createUtcDate(year, month, day, hour, minute, second);
  }

  // 4. Slash date: MM/DD/YYYY or DD/MM/YYYY
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (slashMatch) {
    const first = Number(slashMatch[1]);
    const second = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    if (first > 12 && second <= 12) {
      return createUtcDate(year, second - 1, first);
    }
    return createUtcDate(year, first - 1, second);
  }

  // 5. Quarter format: 2024-Q1, 2024 Q1, or Q1 2024
  const quarterFirst = /^Q([1-4])[\s-]+(\d{4})$/i.exec(s);
  if (quarterFirst) {
    const q = Number(quarterFirst[1]);
    const year = Number(quarterFirst[2]);
    return createUtcDate(year, (q - 1) * 3, 1);
  }
  const yearQuarter = /^(\d{4})[\s-]+Q([1-4])$/i.exec(s);
  if (yearQuarter) {
    const year = Number(yearQuarter[1]);
    const q = Number(yearQuarter[2]);
    return createUtcDate(year, (q - 1) * 3, 1);
  }

  // 6. Named month formats: "Jan 15, 2024", "15 Jan 2024", "Jan 2024"
  const monthDayYear = /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(s);
  if (monthDayYear) {
    const monthKey = monthDayYear[1].toLowerCase();
    if (Object.hasOwn(MONTH_NAME_MAP, monthKey)) {
      return createUtcDate(
        Number(monthDayYear[3]),
        MONTH_NAME_MAP[monthKey],
        Number(monthDayYear[2]),
      );
    }
  }

  const dayMonthYear = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(s);
  if (dayMonthYear) {
    const monthKey = dayMonthYear[2].toLowerCase();
    if (Object.hasOwn(MONTH_NAME_MAP, monthKey)) {
      return createUtcDate(
        Number(dayMonthYear[3]),
        MONTH_NAME_MAP[monthKey],
        Number(dayMonthYear[1]),
      );
    }
  }

  const monthYear = /^([A-Za-z]+)[\s-]+(\d{4})$/.exec(s);
  if (monthYear) {
    const monthKey = monthYear[1].toLowerCase();
    if (Object.hasOwn(MONTH_NAME_MAP, monthKey)) {
      return createUtcDate(Number(monthYear[2]), MONTH_NAME_MAP[monthKey], 1);
    }
  }

  return null;
}

function buildDeduplicatedHeaders(rawHeaders: string[]): {
  headers: ParsedColumnHeader[];
  warnings: string[];
} {
  const usedKeys = new Set<string>();
  const headers: ParsedColumnHeader[] = [];
  const warnings: string[] = [];

  for (let i = 0; i < rawHeaders.length; i++) {
    const trimmed = rawHeaders[i].trim();
    const baseLabel = trimmed === '' ? `Column ${i + 1}` : trimmed;

    if (!usedKeys.has(baseLabel)) {
      usedKeys.add(baseLabel);
      headers.push({ key: baseLabel, label: baseLabel });
    } else {
      let suffix = 2;
      let deduped = `${baseLabel} (${suffix})`;
      while (usedKeys.has(deduped)) {
        suffix += 1;
        deduped = `${baseLabel} (${suffix})`;
      }
      usedKeys.add(deduped);
      headers.push({ key: deduped, label: deduped });
      warnings.push(
        `Duplicate column header "${baseLabel}" was renamed to "${deduped}".`,
      );
    }
  }

  return { headers, warnings };
}

function normalizeRawCell(value: unknown): RawCellValue {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  }
  return JSON.stringify(value);
}

export function parseCsvText(
  text: string,
  fileName = 'dataset.csv',
): ParsedTable {
  const cleaned = stripBom(text);
  if (cleaned.trim() === '') {
    throw new DataParseError(
      'This file is empty. Upload a CSV or JSON file with column headers and at least one row of data.',
    );
  }

  const parsed = Papa.parse<string[]>(cleaned, {
    delimiter: '',
    delimitersToGuess: [',', ';', '\t', '|'],
    header: false,
    skipEmptyLines: 'greedy',
  });

  if (parsed.data.length === 0) {
    throw new DataParseError(
      'No rows could be read from this CSV file. Check that it uses standard comma or semicolon columns.',
    );
  }

  const [rawHeaderRow, ...rawDataRows] = parsed.data;
  if (!rawHeaderRow || rawHeaderRow.length === 0) {
    throw new DataParseError(
      'This CSV file does not contain a header row with column names.',
    );
  }

  if (rawDataRows.length === 0) {
    throw new DataParseError(
      'Found column headers, but no data rows underneath them.',
    );
  }

  const { headers, warnings } = buildDeduplicatedHeaders(
    rawHeaderRow.map((cell) => String(cell ?? '')),
  );

  for (const err of parsed.errors) {
    if (err.message) {
      warnings.push(`Row ${(err.row ?? 0) + 1}: ${err.message}`);
    }
  }

  const rows: Array<Record<string, RawCellValue>> = [];
  for (const rawRow of rawDataRows) {
    const rowObj: Record<string, RawCellValue> = {};
    for (let colIdx = 0; colIdx < headers.length; colIdx++) {
      const header = headers[colIdx];
      rowObj[header.key] = normalizeRawCell(rawRow[colIdx]);
    }
    rows.push(rowObj);
  }

  return {
    fileName,
    format: 'csv',
    delimiter: parsed.meta.delimiter || ',',
    headers,
    rows,
    rowCount: rows.length,
    warnings,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const WRAPPED_ARRAY_KEYS = ['data', 'rows', 'items', 'records', 'results'];

function extractJsonRowObjects(
  parsed: unknown,
): Array<Record<string, unknown>> | null {
  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return [];
    }
    return parsed.every(isPlainObject) ? parsed : null;
  }

  if (isPlainObject(parsed)) {
    for (const key of WRAPPED_ARRAY_KEYS) {
      if (Object.hasOwn(parsed, key) && Array.isArray(parsed[key])) {
        const candidate = parsed[key] as unknown[];
        if (candidate.length === 0 || candidate.every(isPlainObject)) {
          return candidate as Array<Record<string, unknown>>;
        }
      }
    }

    const arrayProps = Object.keys(parsed).filter((key) => {
      const val = parsed[key];
      return Array.isArray(val) && val.length > 0 && val.every(isPlainObject);
    });
    if (arrayProps.length === 1) {
      return parsed[arrayProps[0]] as Array<Record<string, unknown>>;
    }
  }

  return null;
}

export function parseJsonText(
  text: string,
  fileName = 'dataset.json',
): ParsedTable {
  const cleaned = stripBom(text).trim();
  if (cleaned === '') {
    throw new DataParseError(
      'This file is empty. Upload a JSON file containing a list of row objects.',
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new DataParseError(
      'Could not read this JSON file. Please check that the JSON syntax is valid.',
    );
  }

  const rowObjects = extractJsonRowObjects(parsed);
  if (!rowObjects) {
    throw new DataParseError(
      'Expected a JSON list of objects (like [{"category": "A", "value": 10}]) or an object wrapping a "data" array.',
    );
  }

  if (rowObjects.length === 0) {
    throw new DataParseError(
      'This JSON file contains an empty list with no data rows.',
    );
  }

  // Union of keys across all objects in first-seen order
  const rawKeys: string[] = [];
  const seenKeys = new Set<string>();
  for (const obj of rowObjects) {
    for (const key of Object.keys(obj)) {
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        rawKeys.push(key);
      }
    }
  }

  if (rawKeys.length === 0) {
    throw new DataParseError(
      'The objects in this JSON file have no columns or fields to analyze.',
    );
  }

  const { headers, warnings } = buildDeduplicatedHeaders(rawKeys);
  const rows: Array<Record<string, RawCellValue>> = rowObjects.map((obj) => {
    const row: Record<string, RawCellValue> = {};
    for (let i = 0; i < headers.length; i++) {
      const rawKey = rawKeys[i];
      const headerKey = headers[i].key;
      const val = Object.hasOwn(obj, rawKey) ? obj[rawKey] : null;
      row[headerKey] = normalizeRawCell(val);
    }
    return row;
  });

  return {
    fileName,
    format: 'json',
    headers,
    rows,
    rowCount: rows.length,
    warnings,
  };
}

export function parseUploadedText(
  text: string,
  fileName = 'dataset.csv',
): ParsedTable {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.json')) {
    return parseJsonText(text, fileName);
  }
  if (lower.endsWith('.csv') || lower.endsWith('.tsv')) {
    return parseCsvText(text, fileName);
  }

  const trimmed = stripBom(text).trim();
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    return parseJsonText(text, fileName);
  }
  return parseCsvText(text, fileName);
}
