# Arquitectura del Sistema

#### Diagrama lógico (implementación real)

```mermaid
flowchart TB
  subgraph Cliente
    P[Postman / Cliente HTTP]
  end

  subgraph Azure["Azure — rg-dev · brazilsouth"]
    API["App Service Linux B1<br/>app-zz2jh5al2jkwq<br/>Node 20 · puerto 8080"]
    PG["Cosmos DB for PostgreSQL<br/>pg-zz2jh5al2jkwq<br/>base: citus"]
    MONGO["Cosmos DB MongoDB API<br/>cosmos-zz2jh5al2jkwq<br/>BD: votacion_audit"]
    VNET["VNet vnet-hibrida-*<br/>10.0.0.0/16<br/>4 subnets"]
  end

  P -->|HTTPS 443| API
  API -->|TLS 5432 · PG_*| PG
  API -->|TLS · MONGO_URI| MONGO
  VNET -.->|subnets preparadas;<br/>sin private link activo| VNET
```

#### Capas

| Capa            | Componente               | Tecnología                                        |
| --------------- | ------------------------ | ------------------------------------------------- |
| Cliente         | Postman, curl, front-end | HTTP/JSON                                         |
| Aplicación      | API REST                 | Node.js 20, Express, TypeScript                   |
| Relacional      | Datos electorales        | Cosmos DB for PostgreSQL 15 (Citus), base `citus` |
| Documental      | Auditoría                | Cosmos DB MongoDB 4.2, BD `votacion_audit`        |
| Infraestructura | Red (opcional firewall)  | 1× VNet, Bicep, AZD                               |

#### Flujo de una solicitud

1. El cliente envía HTTP a la App Service (`https://app-zz2jh5al2jkwq.azurewebsites.net`).
2. Express enruta a controladores (`/api/municipios`, `/api/voto`, etc.).
3. **Datos de negocio** → pool `pg` → PostgreSQL.
4. **Auditoría** (tras la operación o en paralelo lógico) → Mongoose → colección `audit_logs`.
5. Respuesta JSON unificada al cliente.
