export interface ParsedCsvRow {
  rowNumber: number;       // 1-indexed, excluding header
  raw: string[];           // values as parsed strings
  cells: Record<string, string>; // columnName → value
  errors: string[];
  warnings: string[];
  valid: boolean;
}

export interface ParseResult {
  rows: ParsedCsvRow[];
  headers: string[];
  delimiter: ',' | '\t' | ';';
  detectedHeader: boolean;
}

// Split a single CSV/TSV line. Handles double-quoted values with embedded delimiter.
const splitLine = (line: string, delimiter: string): string[] => {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"' && inQuotes) {
      cur += '"';
      i++;
      continue;
    }
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === delimiter && !inQuotes) {
      out.push(cur);
      cur = '';
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
};

const detectDelimiter = (firstLine: string): ',' | '\t' | ';' => {
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  if (tabCount >= commaCount && tabCount >= semiCount && tabCount > 0) return '\t';
  if (semiCount > commaCount) return ';';
  return ',';
};

const looksLikeHeader = (cells: string[], expectedFirstColumn: string): boolean => {
  if (cells.length === 0) return false;
  const first = cells[0].toLowerCase().trim();
  if (first === expectedFirstColumn.toLowerCase()) return true;
  // header heuristic: no numbers in the first cell, all cells short
  return cells.every((c) => isNaN(Number(c)) && c.length < 40);
};

export const parseCsv = (
  text: string,
  expectedHeaders: string[]
): ParseResult => {
  const rawLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (rawLines.length === 0) {
    return { rows: [], headers: expectedHeaders, delimiter: ',', detectedHeader: false };
  }

  const delimiter = detectDelimiter(rawLines[0]);
  const firstSplit = splitLine(rawLines[0], delimiter);
  const hasHeader = looksLikeHeader(firstSplit, expectedHeaders[0]);
  const headers = hasHeader
    ? firstSplit.map((h) => h.toLowerCase().replace(/[^a-z0-9_]/g, '_'))
    : expectedHeaders;

  const dataLines = hasHeader ? rawLines.slice(1) : rawLines;

  const rows: ParsedCsvRow[] = dataLines.map((line, idx) => {
    const values = splitLine(line, delimiter);
    const cells: Record<string, string> = {};
    headers.forEach((h, i) => {
      cells[h] = values[i] ?? '';
    });
    return {
      rowNumber: idx + 1,
      raw: values,
      cells,
      errors: [],
      warnings: [],
      valid: true,
    };
  });

  return { rows, headers, delimiter, detectedHeader: hasHeader };
};

// Build a downloadable CSV string from rows
export const buildCsv = (headers: string[], rows: string[][]): string => {
  const escape = (v: string) =>
    /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  return [headers.join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
};
