# Estimación de costos con Azure Calculator

La estimación fue generada el **2 de junio de 2026** usando la [Calculadora de Azure](https://azure.microsoft.com/pricing/calculator/).

### Resumen de servicios

| Servicio                      | Región  | Descripción                                            | Costo/mes           |
| ----------------------------- | ------- | ------------------------------------------------------ | ------------------- |
| Cosmos DB for PostgreSQL      | East US | Nodo único, 1 vCore ampliable, 128 GiB storage         | $28.66              |
| Cosmos DB for MongoDB         | East US | 100 RUs, 15 GB almacenamiento transaccional, 3 backups | $11.39              |
| Azure Firewall                | West US | Nivel Básico, 250h, 50 GB procesados                   | $102.00             |
| Azure Virtual Network Manager | —       | 2 VNets, 4 IPs administradas x 730h                    | $34.99              |
| **TOTAL**                     |         |                                                        | **$177.04 USD/mes** |

### Para que sirve cada servicio

#### Cosmos DB for PostgreSQL ($28.66/mes)

Se eligió el nivel de nodo único con 1 vCore ampliable ya que el volumen de datos simulados no requiere alta disponibilidad. El almacenamiento de 128 GiB es suficiente para las tablas de mesas, municipios, departamentos y votantes.

#### Cosmos DB for MongoDB ($11.39/mes)

Con 100 Request Units (RUs) se cubre la carga simulada de escrituras de logs. Se habilitaron 3 copias de backup periódico para garantizar recuperabilidad ante fallos.

#### Azure Firewall ($102.00/mes)

Es el componente más costoso. Se usa Nivel Básico para controlar el tráfico entre las subnets internas y el exterior. Protege los puertos 5432 y 27017 de acceso no autorizado.

#### Azure Virtual Network Manager ($34.99/mes)

Gestiona las 2 redes virtuales (una por motor de BD) y las 4 IPs administradas, garantizando conectividad privada y segura entre los componentes.

