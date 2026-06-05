# API de coexistencia

### Variables de entorno

```dotenv
PORT=3000                    # 8080 en Azure App Service
NODE_ENV=production
PG_HOST=<fqdn-cosmos-pg>
PG_PORT=5432
PG_USER=citus
PG_PASSWORD=<secreto>
PG_DATABASE=citus
PG_SSL=true
MONGO_URI=mongodb://<cuenta>:<key>@<cuenta>.mongo.cosmos.azure.com:10255/votacion_audit?ssl=true&replicaSet=globaldb
```

Bicep inyecta estas variables en App Service (`infra/main.bicep`).

#### Endpoints implementados

| Método | Ruta                        | Motor principal                | Descripción                                 |
| ------ | --------------------------- | ------------------------------ | ------------------------------------------- |
| GET    | `/health`                   | PG + Mongo                     | Estado de conexiones; escribe auditoría     |
| GET    | `/api/municipios`           | PostgreSQL                     | Lista municipios con nombre de departamento |
| GET    | `/api/mesas?municipioId=`   | PostgreSQL                     | Mesas de un municipio                       |
| POST   | `/api/voto`                 | PostgreSQL + MongoDB           | Body: `{ "documento", "candidato" }`        |
| GET    | `/api/resumen/:municipioId` | PostgreSQL (+ auditoría Mongo) | Totales y votos por candidato               |

#### Ejemplo — registrar voto

```bash
curl -X POST "https://app-zz2jh5al2jkwq.azurewebsites.net/api/voto" \
  -H "Content-Type: application/json" \
  -d '{"documento":"1001001001","candidato":"Candidato A"}'
```

#### Ejemplo — resumen Popayán

```bash
curl "https://app-zz2jh5al2jkwq.azurewebsites.net/api/resumen/679"
```

<figure><img src="../.gitbook/assets/imagen.png" alt=""><figcaption></figcaption></figure>

#### Estructura del código

```
src/
├── config/          # env (Zod), postgres pool, mongoose
├── controllers/
├── services/        # votoService (transacción PG), auditService (Mongo)
├── models/          # AuditLog.ts
├── routes/
├── middleware/      # validate (Zod), errorHandler
└── server.ts
```
