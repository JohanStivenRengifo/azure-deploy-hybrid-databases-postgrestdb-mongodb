targetScope = 'resourceGroup'

@minLength(1)
@maxLength(64)
@description('Nombre del entorno AZD (dev, prod)')
param environmentName string

@minLength(1)
@description('Región primaria')
param location string = 'eastus'

@description('Etiquetas comunes')
param tags object = {}

@description('Desplegar Azure Firewall (Nivel Básico) según documento académico')
param enableFirewall bool = true

@secure()
@description('Contraseña administrador Cosmos DB for PostgreSQL')
param postgresAdminPassword string

@description('Throughput RU/s base de datos MongoDB')
param mongoDatabaseThroughput int = 400

var abbrs = loadJsonContent('abbreviations.json')
var resourceToken = toLower(uniqueString(subscription().id, resourceGroup().id, environmentName, location))

var clusterName = '${abbrs.dbforPostgreSQLServerGroups}${resourceToken}'
var mongoAccountName = '${abbrs.documentDBDatabaseAccounts}${resourceToken}'
var planName = '${abbrs.webServerFarms}${resourceToken}'
var appName = '${abbrs.sitesWeb}${resourceToken}'

module network 'modules/network.bicep' = {
  name: 'network-deployment'
  params: {
    location: location
    resourceToken: resourceToken
    tags: tags
  }
}

module firewall 'modules/firewall.bicep' = if (enableFirewall) {
  name: 'firewall-deployment'
  params: {
    location: location
    resourceToken: resourceToken
    tags: tags
    subnetFirewallId: network.outputs.subnetFirewallId
  }
}

module cosmosPostgresql 'modules/cosmos-postgresql.bicep' = {
  name: 'cosmos-postgresql-deployment'
  params: {
    location: location
    clusterName: clusterName
    administratorLoginPassword: postgresAdminPassword
    tags: tags
  }
}

module cosmosMongodb 'modules/cosmos-mongodb.bicep' = {
  name: 'cosmos-mongodb-deployment'
  params: {
    location: location
    accountName: mongoAccountName
    databaseThroughput: mongoDatabaseThroughput
    tags: tags
  }
}

var appSettings = [
  {
    name: 'NODE_ENV'
    value: 'production'
  }
  {
    name: 'PORT'
    value: '8080'
  }
  {
    name: 'WEBSITES_PORT'
    value: '8080'
  }
  {
    name: 'PG_HOST'
    value: cosmosPostgresql.outputs.coordinatorFqdn
  }
  {
    name: 'PG_PORT'
    value: '5432'
  }
  {
    name: 'PG_USER'
    value: cosmosPostgresql.outputs.administratorLogin
  }
  {
    name: 'PG_PASSWORD'
    value: postgresAdminPassword
  }
  {
    name: 'PG_DATABASE'
    value: 'citus'
  }
  {
    name: 'PG_SSL'
    value: 'true'
  }
  {
    name: 'MONGO_URI'
    value: cosmosMongodb.outputs.connectionString
  }
  {
    name: 'SCM_DO_BUILD_DURING_DEPLOYMENT'
    value: 'false'
  }
]

module appService 'modules/appservice.bicep' = {
  name: 'appservice-deployment'
  params: {
    location: location
    planName: planName
    appName: appName
    tags: tags
    appSettings: appSettings
    subnetAppServiceId: network.outputs.subnetAppServiceId
    enableVnetIntegration: false
  }
}

output AZURE_RESOURCE_GROUP string = resourceGroup().name
output AZURE_LOCATION string = location
output API_BASE_URL string = appService.outputs.webAppUrl
output WEB_APP_NAME string = appService.outputs.webAppName
output COSMOS_POSTGRESQL_FQDN string = cosmosPostgresql.outputs.coordinatorFqdn
output COSMOS_MONGODB_ACCOUNT string = cosmosMongodb.outputs.accountName
output FIREWALL_ENABLED bool = enableFirewall
output FIREWALL_PUBLIC_IP string = enableFirewall ? firewall!.outputs.firewallPublicIp : ''
