import { AppError } from './AppError';

const FORBIDDEN_PATTERN =
  /\b(INSERT|UPDATE|DELETE|DROP|TRUNCATE|ALTER|CREATE|GRANT|REVOKE|COPY|CALL|DO|EXECUTE|VACUUM|REINDEX|CLUSTER|COMMENT|SECURITY|SET\s+ROLE)\b/i;

const MAX_SQL_LENGTH = 8_000;

export function assertReadOnlyPostgresSql(sql: string): string {
  const trimmed = sql.trim();

  if (!trimmed) {
    throw new AppError(400, 'La consulta SQL no puede estar vacía');
  }

  if (trimmed.length > MAX_SQL_LENGTH) {
    throw new AppError(400, `La consulta excede el máximo de ${MAX_SQL_LENGTH} caracteres`);
  }

  if (trimmed.includes(';')) {
    throw new AppError(400, 'Solo se permite una sentencia SQL (sin punto y coma)');
  }

  if (FORBIDDEN_PATTERN.test(trimmed)) {
    throw new AppError(400, 'Solo se permiten consultas de lectura (SELECT)');
  }

  const normalized = trimmed.replace(/^\(\s*/, '').toUpperCase();
  const allowedStart =
    normalized.startsWith('SELECT') ||
    normalized.startsWith('WITH') ||
    normalized.startsWith('EXPLAIN SELECT') ||
    normalized.startsWith('EXPLAIN WITH');

  if (!allowedStart) {
    throw new AppError(400, 'La consulta debe comenzar con SELECT o WITH');
  }

  return trimmed;
}

export function applyRowLimit(sql: string, maxRows: number): string {
  if (/\bLIMIT\b/i.test(sql)) {
    return sql;
  }

  return `${sql} LIMIT ${maxRows}`;
}
