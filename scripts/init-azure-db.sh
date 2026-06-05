#!/usr/bin/env bash
# Inicializa schema y seed en Cosmos DB for PostgreSQL tras azd provision
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

: "${PG_HOST:?Defina PG_HOST}"
: "${PG_USER:?Defina PG_USER}"
: "${PG_PASSWORD:?Defina PG_PASSWORD}"
: "${PG_DATABASE:=citus}"

export PGPASSWORD="$PG_PASSWORD"
export PGSSLMODE="${PGSSLMODE:-require}"

PSQL_OPTS=(-h "$PG_HOST" -p "${PG_PORT:-5432}" -U "$PG_USER" -d "$PG_DATABASE")

echo "Aplicando schema..."
psql "${PSQL_OPTS[@]}" -f "$ROOT_DIR/sql/schema.sql"

echo "Aplicando seed..."
psql "${PSQL_OPTS[@]}" -f "$ROOT_DIR/sql/seed.sql"

echo "Base de datos lista."
