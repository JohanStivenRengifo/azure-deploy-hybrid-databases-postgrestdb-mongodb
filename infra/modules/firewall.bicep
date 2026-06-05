@description('Región de despliegue')
param location string

@description('Token único para nombres')
param resourceToken string

@description('Etiquetas de recursos')
param tags object

@description('ID de la subnet AzureFirewallSubnet')
param subnetFirewallId string

resource publicIp 'Microsoft.Network/publicIPAddresses@2023-11-01' = {
  name: 'pip-fw-hibrida-${resourceToken}'
  location: location
  tags: tags
  sku: {
    name: 'Standard'
  }
  properties: {
    publicIPAllocationMethod: 'Static'
  }
}

resource firewall 'Microsoft.Network/azureFirewalls@2023-11-01' = {
  name: 'fw-hibrida-${resourceToken}'
  location: location
  tags: tags
  properties: {
    sku: {
      name: 'AZFW_VNet'
      tier: 'Basic'
    }
    ipConfigurations: [
      {
        name: 'fw-config'
        properties: {
          subnet: {
            id: subnetFirewallId
          }
          publicIPAddress: {
            id: publicIp.id
          }
        }
      }
    ]
  }
}

output firewallName string = firewall.name
output firewallPublicIp string = publicIp.properties.ipAddress
