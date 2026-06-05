import { AppError } from './AppError';

const FORBIDDEN_PATTERN =
  /\b(INSERT|UPDATE|DELETE|DROP|TRUNCATE|ALTER|CREATE|GRANT|REVOKE|COPY|CALL|DO|EXECUTE|VACUUM|REINDEX|CLUSTER|COMMENT|SECURITY|SET\s+ROLE)\b/i;

const NEW_STATEMENT_PATTERN =
  /^\s*(SELECT|WITH|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE|EXPLAIN|GRANT|REVOKE|COPY|CALL|DO)\b/i;

const MAX_SQL_LENGTH = 8_000;

/** Enmascara el contenido de literales entre comillas simples (respeta '' de escape). */
function maskSqlStringLiterals(sql: string): string {
  let result = '';
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i]!;

    if (ch !== "'") {
      result += ch;
      i += 1;
      continue;
    }

    result += "'";
    i += 1;

    while (i < sql.length) {
      if (sql[i] === "'" && sql[i + 1] === "'") {
        result += "''";
        i += 2;
        continue;
      }
      if (sql[i] === "'") {
        result += "'";
        i += 1;
        break;
      }
      result += ' ';
      i += 1;
    }
  }

  return result;
}

function isStatementSeparator(masked: string, semicolonIndex: number): boolean {
  const after = masked.slice(semicolonIndex + 1);
  return NEW_STATEMENT_PATTERN.test(after);
}

function splitSqlStatements(masked: string): string[] {
  const statements: string[] = [];
  let start = 0;

  for (let i = 0; i < masked.length; i += 1) {
    if (masked[i] !== ';') {
      continue;
    }

    if (!isStatementSeparator(masked, i)) {
      continue;
    }

    const chunk = masked.slice(start, i).trim();
    if (chunk) {
      statements.push(chunk);
    }

    const after = masked.slice(i + 1);
    const match = NEW_STATEMENT_PATTERN.exec(after);
    start = i + 1 + (match?.index ?? 0);
    i = start - 1;
  }

  const last = masked.slice(start).trim();
  if (last) {
    statements.push(last);
  }

  return statements;
}

function assertSingleStatement(sql: string): void {
  const masked = maskSqlStringLiterals(sql);
  const statements = splitSqlStatements(masked);

  if (statements.length > 1) {
    throw new AppError(
      400,
      'Solo se permite una sentencia SQL (no encadenes SELECT/WITH con punto y coma)',
    );
  }
}

function sanitizeMidStatementSemicolons(sql: string): string {
  const masked = maskSqlStringLiterals(sql);
  let out = '';

  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i]!;

    if (ch === ';' && masked[i] === ';' && !isStatementSeparator(masked, i)) {
      out += ' ';
      continue;
    }

    out += ch;
  }

  return out;
}

function trimTrailingSemicolon(sql: string): string {
  return sql.replace(/;\s*$/, '').trim();
}

export function assertReadOnlyPostgresSql(sql: string): string {
  const trimmed = sql.trim();

  if (!trimmed) {
    throw new AppError(400, 'La consulta SQL no puede estar vacía');
  }

  if (trimmed.length > MAX_SQL_LENGTH) {
    throw new AppError(400, `La consulta excede el máximo de ${MAX_SQL_LENGTH} caracteres`);
  }

  assertSingleStatement(trimmed);

  const withoutLiterals = maskSqlStringLiterals(trimmed);

  if (FORBIDDEN_PATTERN.test(withoutLiterals)) {
    throw new AppError(400, 'Solo se permiten consultas de lectura (SELECT)');
  }

  const executable = trimTrailingSemicolon(sanitizeMidStatementSemicolons(trimmed));
  const normalized = executable.replace(/^\(\s*/, '').toUpperCase();
  const allowedStart =
    normalized.startsWith('SELECT') ||
    normalized.startsWith('WITH') ||
    normalized.startsWith('EXPLAIN SELECT') ||
    normalized.startsWith('EXPLAIN WITH');

  if (!allowedStart) {
    throw new AppError(400, 'La consulta debe comenzar con SELECT o WITH');
  }

  return executable;
}

export function applyRowLimit(sql: string, maxRows: number): string {
  if (/\bLIMIT\b/i.test(sql)) {
    return sql;
  }

  return `${sql} LIMIT ${maxRows}`;
}
