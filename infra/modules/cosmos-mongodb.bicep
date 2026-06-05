@description('Región de despliegue')
param location string

@description('Nombre de la cuenta Cosmos DB (MongoDB API)')
param accountName string

@description('Throughput RU/s de la base de datos')
param databaseThroughput int = 400

@description('Etiquetas de recursos')
param tags object

resource account 'Microsoft.DocumentDB/databaseAccounts@2024-05-15' = {
  name: accountName
  location: location
  tags: tags
  kind: 'MongoDB'
  properties: {
    databaseAccountOfferType: 'Standard'
    locations: [
      {
        locationName: location
        failoverPriority: 0
        isZoneRedundant: false
      }
    ]
    consistencyPolicy: {
      defaultConsistencyLevel: 'Session'
    }
    capabilities: [
      {
        name: 'EnableMongo'
      }
    ]
    apiProperties: {
      serverVersion: '4.2'
    }
  }
}

resource database 'Microsoft.DocumentDB/databaseAccounts/mongodbDatabases@2024-05-15' = {
  parent: account
  name: 'votacion_audit'
  properties: {
    resource: {
      id: 'votacion_audit'
    }
    options: {
      throughput: databaseThroughput
    }
  }
}

@description('Nombre de la cuenta')
output accountName string = account.name

var connectionStrings = account.listConnectionStrings().connectionStrings

@description('Connection string primaria (MongoDB)')
output connectionString string = first(filter(connectionStrings, cs => contains(toLower(cs.description ?? ''), 'mongodb'))).connectionString
