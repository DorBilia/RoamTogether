# RoamTogether
Trip Management app. View trip plan, expenses and more

# Getting started
## Server
```bash
cd Server
cp .env-example .env   # fill in the values, e.g. MYSQL_HOST=127.0.0.1, JWT_EXPIRES_IN=1d
docker compose up -d
npm install
npm run dev
```
Tables and item types are created on startup.

Postman collection: `Server/postman/RoamTogether.postman_collection.json`

## Client
```bash
cd Client
npm install
npm run dev
```