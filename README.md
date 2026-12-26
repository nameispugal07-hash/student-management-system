# Roster — Student Management System

Week 4 full-stack project by Pugalenthi P.

React renders the directory and form. Express serves the production bundle and a JSON API. MySQL 8.4 stores records in a persistent Docker volume. The server creates the table on first launch and uses parameterized queries and unique roll number and email constraints.

## Run locally with Docker Compose v2

From this directory run `docker compose up --build -d`. Wait for MySQL initialization and open http://localhost:3000. Use `docker compose logs web` for diagnostics and `docker compose down` to stop. Records survive restarts.

Add a fictional student, search by partial roll number, email, department or name, filter by department, edit the semester and refresh to verify persistence. Confirm deletion and search again. Use fictional data only. The local demo uses development credentials and has no authentication. Keep it on localhost.

## Development and testing

With Node 24 run `npm ci` then `npm run build`. To use an existing MySQL 8.4 database, set DATABASE_URL to a mysql://user:password@host:3306/database connection URI and run `npm start`. The database must exist and allow table creation and CRUD.

Run `npm test` for the browser storage adapter. With Compose running, use `API_URL=http://127.0.0.1:3000/api/students npm test` to include the integration test. GitHub Actions runs both on push and pull request.

GET /api/students?q=term lists students. POST /api/students creates a record. PUT /api/students/:id replaces it and DELETE /api/students/:id removes it. POST and PUT accept JSON with string fields, for example

    {"roll":"ST2408","name":"Alex Example","email":"alex@example.org","department":"CSE","semester":"5"}

The optional public/demo.html page uses fictional records and localStorage, independent of MySQL. Build first or open it directly from the extracted ZIP with the included bundle.
