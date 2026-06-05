# Justificación

#### ¿Por qué una DB híbrida?

Polyglot persistence permite usar el motor adecuado por tipo de dato sin forzar un único modelo.

**PostgreSQL (Cosmos DB for PostgreSQL)**

* ACID en registro de votos
* JOINs entre mesas, municipios y departamentos
* Agregaciones para resumen por municipio y candidato

**MongoDB (Cosmos DB MongoDB API)**

* Colección `audit_logs` sin migraciones rígidas por cada nuevo campo de auditoría
* Escrituras asíncronas de eventos sin bloquear la transacción principal en PostgreSQL

**Azure como plataforma**

* Servicios administrados (sin administrar VMs de BD)
* Bicep + `azd` para reproducir el entorno
* Integración con Azure DevOps para CI/CD

#### ¿Por qué Azure?

* Cosmos DB ofrece APIs compatibles con PostgreSQL y MongoDB
* Calculadora de precios para estimar costos académicos utiizando resursos gratuitos.
* Suscripciones estudiantiles&#x20;

