# API de consultas (`POST /api/query`)

Endpoint unificado para leer datos de **PostgreSQL** (SQL) y **MongoDB** (find / aggregate). Solo operaciones de **lectura**.

## Autenticación (opcional)

Si defines `QUERY_API_KEY` en el entorno, cada `POST /api/query` debe incluir:

```
X-Query-Api-Key: <tu-clave>
```

## Ayuda desde el navegador

```
GET /api/query/help
```

Devuelve ejemplos de cuerpos JSON (no ejecuta consultas).

## PostgreSQL

```http
POST /api/query
Content-Type: application/json

{
  "engine": "postgres",
  "sql": "SELECT id, nombre FROM municipios WHERE nombre ILIKE 'Popay%'",
  "params": []
}
```

- Solo `SELECT` / `WITH` (lectura).
- Sin `;` ni múltiples sentencias.
- Si no incluyes `LIMIT`, se añade `LIMIT 500` (o `QUERY_MAX_ROWS`).

## MongoDB

MongoDB no usa SQL; se envía JSON:

**Find**

```json
{
  "engine": "mongo",
  "operation": "find",
  "collection": "audit_logs",
  "filter": { "action": "VOTO_REGISTRADO" },
  "limit": 50
}
```

**Aggregate**

```json
{
  "engine": "mongo",
  "operation": "aggregate",
  "collection": "audit_logs",
  "pipeline": [
    { "$group": { "_id": "$action", "total": { "$sum": 1 } } }
  ]
}
```

Colección permitida: `audit_logs`.

## Postman

1. `GET {{baseUrl}}/api/query/help`
2. `POST {{baseUrl}}/api/query` con body raw JSON (ejemplos arriba).

## Respuesta

```json
{
  "success": true,
  "data": {
    "engine": "postgres",
    "rowCount": 1,
    "rows": [{ "departamento": "CAUCA", "votantes": "6" }],
    "fields": [{ "name": "departamento", "dataTypeId": 1043 }],
    "durationMs": 42
  }
}
```

Cada consulta genera un registro de auditoría en MongoDB (`CONSULTA_SQL_POSTGRES` o `CONSULTA_MONGO`).
