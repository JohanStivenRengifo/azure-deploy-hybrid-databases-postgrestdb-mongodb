@description('Región de despliegue')
param location string

@description('Nombre del App Service Plan')
param planName string

@description('Nombre de la Web App')
param appName string

@description('Etiquetas de recursos')
param tags object

@description('Nombre del servicio AZD (azure.yaml)')
param azdServiceName string = 'api'

var resourceTags = union(tags, {
  'azd-service-name': azdServiceName
})

@description('Configuración de la aplicación (connection strings y env)')
param appSettings array

@description('Integración VNet — subnet delegada (vacío = acceso público a Cosmos; recomendado en POC)')
param subnetAppServiceId string = ''

@description('Si false, no integra VNet (evita bloqueo sin private endpoints)')
param enableVnetIntegration bool = false

resource plan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: planName
  location: location
  tags: resourceTags
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
  kind: 'linux'
  properties: {
    reserved: true
  }
}

resource webApp 'Microsoft.Web/sites@2023-12-01' = {
  name: appName
  location: location
  tags: resourceTags
  kind: 'app,linux'
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|20-lts'
      appCommandLine: 'node dist/server.js'
      alwaysOn: true
      appSettings: appSettings
      ftpsState: 'Disabled'
      minTlsVersion: '1.2'
    }
  }
}

resource vnetIntegration 'Microsoft.Web/sites/networkConfig@2023-12-01' = if (enableVnetIntegration && !empty(subnetAppServiceId)) {
  parent: webApp
  name: 'virtualNetwork'
  properties: {
    subnetResourceId: subnetAppServiceId
    swiftSupported: true
  }
}

output webAppName string = webApp.name
output webAppDefaultHostName string = webApp.properties.defaultHostName
output webAppUrl string = 'https://${webApp.properties.defaultHostName}'
