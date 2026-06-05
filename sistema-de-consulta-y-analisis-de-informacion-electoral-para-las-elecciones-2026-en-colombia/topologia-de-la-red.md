# Topología de la Red

| Desplegados                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------- |
| **1 sola VNet** con 4 subnets                                                                                    |
| Firewall **deshabilitado** en POC                                                                                |
| **`enableVnetIntegration: false`** — la API sale a internet y conecta a endpoints **públicos** de Cosmos con TLS |
| **`8080`** (`PORT` / `WEBSITES_PORT` en App Service)                                                             |

#### Subnets (Bicep — `infra/modules/network.bicep`)

| Subnet                | CIDR          | Uso previsto                                             |
| --------------------- | ------------- | -------------------------------------------------------- |
| `subnet-postgresql`   | `10.0.1.0/24` | Reservada (Cosmos PG no inyectado en subnet en este POC) |
| `subnet-mongodb`      | `10.0.2.0/24` | Reservada                                                |
| `AzureFirewallSubnet` | `10.0.3.0/24` | Firewall (si `enableFirewall=true`)                      |
| `subnet-appservice`   | `10.0.4.0/24` | Integración VNet App Service (opcional)                  |

#### Conectividad

```
[Internet] ──HTTPS──► [App Service]
                          │
          ┌───────────────┴───────────────┐
          ▼                               ▼
 [Cosmos PG FQDN :5432]          [Cosmos Mongo :10255]
 sslmode=require                  ssl=true en URI
```

* **No** hay private endpoints configurados en el despliegue actual.
* Habilitar VNet integration **sin** private endpoints para Cosmos **rompió** el acceso en pruebas previas; por eso la integración está desactivada.

#### Habilitar Firewall (opcional, +costo)

En `infra/main.parameters.json` → `"enableFirewall": true` y volver a provisionar los servicios. Las reglas del módulo `firewall.bicep` están pensadas para escenarios con tráfico hub-spoke
