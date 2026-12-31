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

Postman collection: `Server/postman/RoamTogether.postman_collection.json`.
The budget cases expect fixed rates, so set `MOCK_RATES={"USD":3.7,"EUR":4}` in `.env` before running them.

## Client
```bash
cd Client
npm install
npm run dev
```