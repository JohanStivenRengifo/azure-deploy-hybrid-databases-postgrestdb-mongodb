# Resultados Obtenidos

### Pruebas y validación

#### Prueba 1 — Health híbrido

```bash
curl -s "https://app-zz2jh5al2jkwq.azurewebsites.net/health"
```

Esperado:

```json
{
  "success": true,
  "status": "ok",
  "services": { "postgres": "up", "mongo": "up" },
  "timestamp": "..."
}
```

#### Prueba 2 — Consulta relacional

```sql
SELECT d.nombre AS departamento, COUNT(v.id) AS votantes
FROM departamentos d
JOIN municipios m ON m.departamento_id = d.id
JOIN mesas ms ON ms.municipio_id = m.id
JOIN votantes v ON v.mesa_id = ms.id
WHERE m.nombre ILIKE 'Popayán'
GROUP BY d.nombre;
```

Para ejecutar estas consultas usaremos un endpoint especifico `/api/query/` que nos permite ejecutar codigo tanto sql como busquedas en mongo<br>

```bash
POST https://app-zz2jh5al2jkwq.azurewebsites.net/api/query
Content-Type: application/json

{
  "engine": "postgres",
  "sql": "SELECT d.nombre AS departamento, COUNT(v.id) AS votantes FROM departamentos d JOIN municipios m ON m.departamento_id = d.id JOIN mesas ms ON ms.municipio_id = m.id JOIN votantes v ON v.mesa_id = ms.id WHERE m.nombre ILIKE 'Popayán' GROUP BY d.nombre"
}
```

<figure><img src="../.gitbook/assets/image (2).png" alt=""><figcaption></figcaption></figure>

```bash
{
  "engine": "mongo",
  "operation": "find",
  "collection": "audit_logs",
  "filter": { "action": "CONSULTA_SQL_POSTGRES" },
  "limit": 10
}
```

<figure><img src="../.gitbook/assets/image (3).png" alt=""><figcaption></figcaption></figure>

En este caso tenemos esas dos consultas cada una con su respuesta

#### Prueba 3 — Voto + auditoría

```bash
curl -X POST "https://app-zz2jh5al2jkwq.azurewebsites.net/api/voto" \
  -H "Content-Type: application/json" \
  -d '{"documento":"1001001001","candidato":"Candidato A"}'
```

#### Prueba 4 — Resumen

```bash
curl -s "https://app-zz2jh5al2jkwq.azurewebsites.net/api/resumen/679"
```

#### Prueba 5 — Mesas Popayán

```bash
curl -s "https://app-zz2jh5al2jkwq.azurewebsites.net/api/mesas?municipioId=679"
```

#### Firewall (solo si está habilitado)

* Acceso directo desde internet a puertos 5432/27017 de Cosmos → en diseño académico con firewall hub, debería **restringirse**; en el POC actual los servicios Cosmos usan **endpoint público** protegido por clave/TLS.

***

### 15. Estructura del repositorio

```
api-hibrida/
├── src/                 # API TypeScript
├── infra/               # Bicep (main + modules)
├── scripts/
│   └── init-azure-db.sh
├── azure.yaml           # Azure Developer CLI
├── azure-pipelines.yml
├── docker-compose.yml   # PG local :5433 + Mongo :27017
└── README.md            
```

***

### Galeria de imagenes

Recursos creados

<figure><img src="../.gitbook/assets/imagen (6).png" alt=""><figcaption></figcaption></figure>

<figure><img src="../.gitbook/assets/imagen (2).png" alt=""><figcaption></figcaption></figure>

<figure><img src="../.gitbook/assets/imagen (3).png" alt=""><figcaption></figcaption></figure>

### Network Rules

```bash
subnets: [
      {
        name: 'subnet-postgresql'
        properties: {
          addressPrefix: '10.0.1.0/24'
        }
      }
      {
        name: 'subnet-mongodb'
        properties: {
          addressPrefix: '10.0.2.0/24'
        }
      }
      {
        name: 'AzureFirewallSubnet'
        properties: {
          addressPrefix: '10.0.3.0/24'
        }
      }
      {
        name: 'subnet-appservice'
        properties: {
          addressPrefix: '10.0.4.0/24'
          delegations: [
            {
              name: 'appservice-delegation'
              properties: {
                serviceName: 'Microsoft.Web/serverFarms'
              }
            }
          ]
        }
      }
```

<figure><img src="../.gitbook/assets/imagen (4).png" alt=""><figcaption></figcaption></figure>

