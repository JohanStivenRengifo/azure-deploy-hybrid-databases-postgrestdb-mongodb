# CI/CD con Azure DevOps

| Stage  | Pasos                                          |
| ------ | ---------------------------------------------- |
| Build  | `npm ci`, `npm run typecheck`, `npm run build` |
| Deploy | `AzureWebApp@1` → `$(WEB_APP_NAME)`            |

**Configuración manual:**

1. Proyecto en [dev.azure.com](https://dev.azure.com) (ej. `sistema-hibrida-db`)
2. Service connection **`AzureServiceConnection`** (Azure Resource Manager)
3. Variable de pipeline **`WEB_APP_NAME`** = `app-zz2jh5al2jkwq`
4. Ajustar `AZURE_LOCATION` del pipeline a **`brazilsouth`** si el pipeline aún dice `eastus`

```yml
trigger:
  branches:
    include:
      - main
pool:
  vmImage: ubuntu-latest
variables:
  NODE_VERSION: '20.x'
  AZURE_LOCATION: 'brazilsouth'
stages:
  - stage: Build
    displayName: Build y pruebas
    jobs:
      - job: BuildJob
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: $(NODE_VERSION)
            displayName: Instalar Node.js

          - script: npm ci
            displayName: Instalar dependencias

          - script: npm run typecheck
            displayName: Typecheck

          - script: npm run build
            displayName: Compilar TypeScript

          - script: npm test
            displayName: Pruebas
            continueOnError: true

  - stage: Deploy
    displayName: Desplegar a App Service
    dependsOn: Build
    condition: succeeded()
    jobs:
      - deployment: DeployAPI
        environment: production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  inputs:
                    azureSubscription: AzureServiceConnection
                    appType: webAppLinux
                    appName: $(WEB_APP_NAME)
                    package: $(System.DefaultWorkingDirectory)
                    runtimeStack: NODE|20-lts
                    startUpCommand: node dist/server.js

```
