import { pgPool } from '../config/postgres';
import type { CreateVotoInput, ResumenMunicipio, VotoRegistrado } from '../types';
import { AppError } from '../utils/AppError';

export async function registrarVoto(input: CreateVotoInput): Promise<VotoRegistrado> {
  const client = await pgPool.connect();

  try {
    await client.query('BEGIN');

    const votanteResult = await client.query<{
      id: number;
      mesa_id: number;
      ha_votado: boolean;
      municipio_id: number;
    }>(
      `SELECT v.id, v.mesa_id, v.ha_votado, ms.municipio_id
       FROM votantes v
       INNER JOIN mesas ms ON ms.id = v.mesa_id
       WHERE v.documento = $1
       FOR UPDATE`,
      [input.documento],
    );

    if (votanteResult.rowCount === 0) {
      throw new AppError(404, 'Votante no encontrado');
    }

    const votante = votanteResult.rows[0];

    if (votante.ha_votado) {
      throw new AppError(409, 'El votante ya registró su voto');
    }

    const votoResult = await client.query<VotoRegistrado>(
      `INSERT INTO votos (votante_id, mesa_id, candidato)
       VALUES ($1, $2, $3)
       RETURNING id, votante_id, mesa_id, candidato, registrado_en`,
      [votante.id, votante.mesa_id, input.candidato.trim()],
    );

    await client.query(
      `UPDATE votantes SET ha_votado = TRUE WHERE id = $1`,
      [votante.id],
    );

    await client.query('COMMIT');

    return votoResult.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function obtenerResumenMunicipio(municipioId: number): Promise<ResumenMunicipio> {
  const municipioResult = await pgPool.query<{ id: number; nombre: string }>(
    `SELECT id, nombre FROM municipios WHERE id = $1`,
    [municipioId],
  );

  if (municipioResult.rowCount === 0) {
    throw new AppError(404, 'Municipio no encontrado');
  }

  const municipio = municipioResult.rows[0];

  const statsResult = await pgPool.query<{
    total_mesas: string;
    total_votantes: string;
    votantes_que_votaron: string;
  }>(
    `SELECT
       COUNT(DISTINCT ms.id)::text AS total_mesas,
       COUNT(DISTINCT v.id)::text AS total_votantes,
       COUNT(DISTINCT v.id) FILTER (WHERE v.ha_votado = TRUE)::text AS votantes_que_votaron
     FROM municipios m
     LEFT JOIN mesas ms ON ms.municipio_id = m.id
     LEFT JOIN votantes v ON v.mesa_id = ms.id
     WHERE m.id = $1`,
    [municipioId],
  );

  const votosResult = await pgPool.query<{ candidato: string; total: string }>(
    `SELECT vo.candidato, COUNT(*)::text AS total
     FROM votos vo
     INNER JOIN mesas ms ON ms.id = vo.mesa_id
     WHERE ms.municipio_id = $1
     GROUP BY vo.candidato
     ORDER BY total DESC, vo.candidato ASC`,
    [municipioId],
  );

  const stats = statsResult.rows[0];

  return {
    municipioId: municipio.id,
    municipioNombre: municipio.nombre,
    totalMesas: Number(stats?.total_mesas ?? 0),
    totalVotantes: Number(stats?.total_votantes ?? 0),
    votantesQueVotaron: Number(stats?.votantes_que_votaron ?? 0),
    votosPorCandidato: votosResult.rows.map((row) => ({
      candidato: row.candidato,
      total: Number(row.total),
    })),
  };
}
