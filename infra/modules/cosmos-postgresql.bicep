@description('Región de despliegue')
param location string

@description('Nombre del clúster Cosmos DB for PostgreSQL')
param clusterName string

@description('Contraseña del administrador del coordinador')
@secure()
param administratorLoginPassword string

@description('Etiquetas de recursos')
param tags object

resource cluster 'Microsoft.DBforPostgreSQL/serverGroupsv2@2022-11-08' = {
  name: clusterName
  location: location
  tags: tags
  properties: {
    administratorLoginPassword: administratorLoginPassword
    postgresqlVersion: '15'
    coordinatorServerEdition: 'BurstableMemoryOptimized'
    coordinatorStorageQuotaInMb: 131072
    coordinatorVCores: 1
    nodeCount: 0
  }
}

@description('FQDN del servidor coordinador')
output coordinatorFqdn string = cluster.properties.serverNames[0].fullyQualifiedDomainName

@description('Usuario administrador del clúster')
output administratorLogin string = cluster.properties.administratorLogin ?? 'citus'
