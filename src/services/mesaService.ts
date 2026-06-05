import { query } from '../config/postgres';
import type { Mesa } from '../types';

export async function listMesas(municipioId?: number): Promise<Mesa[]> {
  if (municipioId !== undefined) {
    const result = await query<Mesa & { municipio_nombre: string }>(
      `SELECT ms.id, ms.municipio_id, ms.numero, ms.ubicacion, m.nombre AS municipio_nombre
       FROM mesas ms
       INNER JOIN municipios m ON m.id = ms.municipio_id
       WHERE ms.municipio_id = $1
       ORDER BY ms.numero ASC`,
      [municipioId],
    );
    return result.rows;
  }

  const result = await query<Mesa & { municipio_nombre: string }>(
    `SELECT ms.id, ms.municipio_id, ms.numero, ms.ubicacion, m.nombre AS municipio_nombre
     FROM mesas ms
     INNER JOIN municipios m ON m.id = ms.municipio_id
     ORDER BY m.nombre ASC, ms.numero ASC`,
  );
  return result.rows;
}
