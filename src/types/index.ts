export interface Municipio {
  id: number;
  departamento_id: number;
  codigo: string;
  nombre: string;
  departamento_nombre?: string;
}

export interface Mesa {
  id: number;
  municipio_id: number;
  numero: string;
  ubicacion: string | null;
  municipio_nombre?: string;
}

export interface Votante {
  id: number;
  documento: string;
  nombres: string;
  apellidos: string;
  mesa_id: number;
  ha_votado: boolean;
}

export interface VotoRegistrado {
  id: number;
  votante_id: number;
  mesa_id: number;
  candidato: string;
  registrado_en: Date;
}

export interface ResumenMunicipio {
  municipioId: number;
  municipioNombre: string;
  totalMesas: number;
  totalVotantes: number;
  votantesQueVotaron: number;
  votosPorCandidato: Array<{ candidato: string; total: number }>;
}

export interface CreateVotoInput {
  documento: string;
  candidato: string;
}
