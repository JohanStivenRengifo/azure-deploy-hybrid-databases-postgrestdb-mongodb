# Base de datos

#### PostgreSQL — Cosmos DB for PostgreSQL

| Parámetro     | Valor                                                            |
| ------------- | ---------------------------------------------------------------- |
| Usuario       | `citus`                                                          |
| Base de datos | **`citus`** (no se crea `votacion_hibrida` con usuario estándar) |
| SSL           | Obligatorio (`PG_SSL=true`)                                      |

**Esquema**

```sql
CREATE TABLE departamentos (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(10) NOT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE municipios (
  id SERIAL PRIMARY KEY,
  departamento_id INTEGER NOT NULL REFERENCES departamentos(id),
  codigo VARCHAR(10) NOT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  ...
);

CREATE TABLE mesas (
  id SERIAL PRIMARY KEY,
  municipio_id INTEGER NOT NULL REFERENCES municipios(id),
  numero VARCHAR(20) NOT NULL,
  ubicacion VARCHAR(200),
  UNIQUE (municipio_id, numero)
);

CREATE TABLE votantes (
  documento VARCHAR(20) NOT NULL UNIQUE,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  mesa_id INTEGER NOT NULL REFERENCES mesas(id),
  ha_votado BOOLEAN NOT NULL DEFAULT FALSE,
  ...
);

CREATE TABLE votos (
  votante_id INTEGER NOT NULL UNIQUE REFERENCES votantes(id),
  mesa_id INTEGER NOT NULL REFERENCES mesas(id),
  candidato VARCHAR(100) NOT NULL,
  ...
);
```

#### MongoDB — Cosmos DB (API MongoDB)

| Parámetro     | Valor                      |
| ------------- | -------------------------- |
| Base de datos | `votacion_audit`           |
| Colección     | `audit_logs`               |
| Throughput    | 400 RU/s (parámetro Bicep) |
| Consistencia  | Session                    |

**Documento de ejemplo:**

```json
{
  "action": "VOTO_REGISTRADO",
  "entity": "votos",
  "entityId": "42",
  "payload": {
    "documento": "1001001001",
    "candidato": "Candidato A",
    "mesaId": 1
  },
  "ip": "20.x.x.x",
  "userAgent": "PostmanRuntime/7.x",
  "success": true,
  "createdAt": "2026-06-05T01:46:32.838Z"
}
```
