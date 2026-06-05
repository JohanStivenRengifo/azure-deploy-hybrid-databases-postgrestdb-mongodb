import { query } from '../config/postgres';
import type { Municipio } from '../types';

export async function listMunicipios(): Promise<Municipio[]> {
  const result = await query<Municipio & { departamento_nombre: string }>(
    `SELECT m.id, m.departamento_id, m.codigo, m.nombre, d.nombre AS departamento_nombre
     FROM municipios m
     INNER JOIN departamentos d ON d.id = m.departamento_id
     ORDER BY m.nombre ASC`,
  );
  return result.rows;
}
