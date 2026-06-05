---
description: Arquitectura de cada servicio desplegado.
---

# Modelo híbrido: qué va en cada motor

#### PostgreSQL — fuente de verdad electoral

| Tabla           | Contenido                                          |
| --------------- | -------------------------------------------------- |
| `departamentos` | Catálogo DANE (código + nombre)                    |
| `municipios`    | Municipios ligados a departamento                  |
| `mesas`         | Mesas por municipio                                |
| `votantes`      | Inscritos por mesa, flag `ha_votado`               |
| `votos`         | Un registro por votante (`UNIQUE` en `votante_id`) |

#### MongoDB — solo auditoría

| Colección    | Contenido                                                           |
| ------------ | ------------------------------------------------------------------- |
| `audit_logs` | Eventos: acción, entidad, payload JSON, IP, user-agent, éxito/error |

#### Qué datos se pasan entre motores

**No hay replicación automática** entre PostgreSQL y MongoDB. La API es el único puente:

| Operación              | PostgreSQL                       | MongoDB                                    |
| ---------------------- | -------------------------------- | ------------------------------------------ |
| `GET /health`          | `SELECT 1`                       | `{ postgres, mongo, status }`              |
| `GET /api/municipios`  | Lista municipios + departamento  | `{ total: N }`                             |
| `GET /api/mesas`       | Mesas filtradas                  | `{ municipioId, total }`                   |
| `POST /api/voto`       | `INSERT` voto + `UPDATE` votante | `{ documento, candidato, mesaId }` o error |
| `GET /api/resumen/:id` | Agregados SQL                    | `{ totalVotantes, votantesQueVotaron }`    |

Los **documentos de identidad completos** viven en PostgreSQL; MongoDB guarda el documento en auditoría solo cuando se registra un voto (campo `documento` en payload). Para producción real convendría **enmascarar o hashear** el documento en logs.

#### Acciones de auditoría (`AuditAction`)

* `HEALTH_CHECK`
* `CONSULTA_MUNICIPIOS`
* `CONSULTA_MESAS`
* `CONSULTA_RESUMEN`
* `VOTO_REGISTRADO`
* `VOTO_RECHAZADO`

## Recursos Desplegados

| Recurso           | Nombre desplegado                   | Notas                                                                                       |
| ----------------- | ----------------------------------- | ------------------------------------------------------------------------------------------- |
| Resource group    | `rg-dev`                            |                                                                                             |
| Región            | **`brazilsouth`** region desponible | `eastus` bloqueada en Azure for Students                                                    |
| App Service Plan  | `asp-zz2jh5al2jkwq` (B1 Linux)      |                                                                                             |
| Web App           | `app-zz2jh5al2jkwq`                 | [https://app-zz2jh5al2jkwq.azurewebsites.net](https://app-zz2jh5al2jkwq.azurewebsites.net/) |
| Cosmos PostgreSQL | `pg-zz2jh5al2jkwq`                  | Coordinador 1 vCore, 128 GiB                                                                |
| Cosmos MongoDB    | `cosmos-zz2jh5al2jkwq`              | 400 RU/s (mínimo práctico del despliegue)                                                   |
| Virtual Network   | `vnet-hibrida-zz2jh5al2jkwq`        | `10.0.0.0/16`                                                                               |
| Azure Firewall    | **No desplegado**                   | `enableFirewall: false` en `infra/main.parameters.json`                                     |
