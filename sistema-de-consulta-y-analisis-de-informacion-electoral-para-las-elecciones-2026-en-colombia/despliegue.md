# Despliegue

Despliegue recomendado con **Azure Developer CLI** y Bicep (`infra/`).

#### 1. Entorno AZD

```bash
azd env new dev
azd env set AZURE_LOCATION brazilsouth
azd env set AZURE_SUBSCRIPTION_ID "<subscription-id>"
azd env set POSTGRES_ADMIN_PASSWORD "$(openssl rand -base64 24)"
```

> En suscripciones estudiantil, **`eastus` suele estar bloqueada**; usar `brazilsouth` u otra región permitida.

#### 2. Provisionar infraestructura

```bash
azd provision
```

Salidas: `API_BASE_URL`, `COSMOS_POSTGRESQL_FQDN`, `COSMOS_MONGODB_ACCOUNT`, `WEB_APP_NAME`.

#### 3. Inicializar PostgreSQL

```bash
source .azure/dev/.env   # carga FQDN y contraseña

export PG_HOST="$COSMOS_POSTGRESQL_FQDN"
export PG_USER=citus
export PG_PASSWORD="$POSTGRES_ADMIN_PASSWORD"
export PG_DATABASE=citus
export PGSSLMODE=require
```

#### 4. Desplegar la aplicación

```bash
npm ci
npm run build
azd deploy
```

Si Oryx falla en el servidor, usar **zip deploy.**

#### 5. Verificar

```bash
curl -s "https://app-zz2jh5al2jkwq.azurewebsites.net/health"
curl -s "https://app-zz2jh5al2jkwq.azurewebsites.net/api/municipios" | head
```
