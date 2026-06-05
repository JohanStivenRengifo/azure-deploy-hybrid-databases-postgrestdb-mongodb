---
description: >-
  Autores: Johan Stiven Rengifo ,Tatiana Muñoz Daza y Raúl Cárdenas - Tutor:Juan
  Jose Caiza
---

# Sistema de consulta y análisis de información electoral para las elecciones 2026 en Colombia

Se crea un proyecto de coexistencia de **Azure Cosmos DB for PostgreSQL** (datos relacionales del proceso electoral) y **Azure Cosmos DB for MongoDB** (auditoría y trazabilidad), expuesta mediante una **API Node.js/TypeScript** en **Azure App Service**.

#### ¿Qué es este proyecto?

Implementa un **sistema de votación ("simulado")** sobre una **arquitectura de persistencia políglota (polyglot persistence)** en Microsoft Azure:

| Motor          | Servicio Azure                   | Rol en el proyecto                                                        |
| -------------- | -------------------------------- | ------------------------------------------------------------------------- |
| **PostgreSQL** | Cosmos DB for PostgreSQL (Citus) | Datos estructurados: departamentos, municipios, mesas, votantes y votos   |
| **MongoDB**    | Cosmos DB (API MongoDB)          | Auditoría: eventos de consulta y registro de votos (documentos flexibles) |

Una **API intermediaria** (Express + TypeScript) decide qué motor usar según la naturaleza de la operación: lecturas/escrituras transaccionales en PostgreSQL; trazas de auditoría en MongoDB.

#### Contexto del problema

Los sistemas electorales combinan datos con perfiles distintos:

| Tipo de dato                           | Motor      | Razón                                                     |
| -------------------------------------- | ---------- | --------------------------------------------------------- |
| Departamentos, municipios, mesas       | PostgreSQL | Relaciones FK, integridad referencial                     |
| Votantes y votos (un voto por persona) | PostgreSQL | Transacciones ACID (`BEGIN` / `COMMIT`)                   |
| Logs de consultas y votos              | MongoDB    | Esquema flexible, alta frecuencia de escritura de eventos |
| Health checks y métricas de uso        | MongoDB    | Documentos con payload variable                           |

#### Objetivo general

Diseñar, desplegar y documentar infraestructura híbrida en Azure que demuestre el uso práctico de PostgreSQL y MongoDB en un mismo sistema, con IaC (Bicep) y despliegue automatizable (Azure Developer CLI / Azure DevOps).

### Modelo ER

```mermaid
erDiagram
    DEPARTAMENTOS {
        int id PK "SERIAL"
        varchar codigo UK "NOT NULL"
        varchar nombre "NOT NULL"
        timestamptz created_at "DEFAULT NOW()"
    }

    MUNICIPIOS {
        int id PK "SERIAL"
        int departamento_id FK "NOT NULL"
        varchar codigo UK "NOT NULL"
        varchar nombre "NOT NULL"
    }

    MESAS {
        int id PK "SERIAL"
        int municipio_id FK "NOT NULL"
        varchar numero "NOT NULL"
        varchar ubicacion
    }

    VOTANTES {
        varchar documento PK "NOT NULL"
        varchar nombres "NOT NULL"
        varchar apellidos "NOT NULL"
        int mesa_id FK "NOT NULL"
        boolean ha_votado "DEFAULT FALSE"
    }

    VOTOS {
        int votante_id PK, FK "UNIQUE, NOT NULL"
        int mesa_id FK "NOT NULL"
        varchar candidato "NOT NULL"
    }

    DEPARTAMENTOS ||--|{ MUNICIPIOS : "tiene"
    MUNICIPIOS ||--|{ MESAS : "contiene"
    MESAS ||--|{ VOTANTES : "asigna"
    MESAS ||--|{ VOTOS : "recibe"
    VOTANTES ||--|| VOTOS : "ejerce"
```
