FROM mcr.microsoft.com/azure-functions/node:4-node18

WORKDIR /home/site/wwwroot

COPY package.json ./
RUN npm install

COPY . .

RUN npm run build || echo "No build step"

ENV AzureWebJobsScriptRoot=/home/site/wwwroot \
    AzureFunctionsJobHost__Logging__Console__IsEnabled=true

