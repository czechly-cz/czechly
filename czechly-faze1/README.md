# Czechly 2.0 – fáze 1

Potřebujete Node.js 22 a Docker.

    docker compose up -d
    npm install
    cp apps/api/.env.example apps/api/.env
    npm run db -w apps/api -- --name init
    ADMIN_EMAIL=vas@email.cz ADMIN_PASSWORD='dlouhe-silne-heslo' npm run admin -w apps/api
    npm run dev -w apps/api

API běží na http://localhost:4000.
Po prvním spuštění uložte do GitHubu také `package-lock.json` a `apps/api/prisma/migrations`.

Zatím chybí: ověření e-mailu, obnova hesla, 2FA pro admina, nasazení.

## Web

Ve druhém terminálu (API musí běžet):

    npm run dev -w apps/web

Web běží na http://localhost:3000.
