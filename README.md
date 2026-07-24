# SofterStudio Portal — backend (MVP)

Szkielet API: Auth + Timer + Issues, zgodny z planem struktury portalu.

## Uruchomienie lokalne

```bash
npm install
cp .env.example .env
# uzupelnij dane do lokalnej bazy MySQL w .env

npm run migrate   # tworzy tabele
npm run dev        # start z auto-restartem
```

API wystartuje na `http://localhost:4000`. Sprawdz: `GET /api/health`.

## Pierwszy uzytkownik (admin)

Migracja nie tworzy uzytkownika automatycznie. Dodaj recznie w MySQL, np.:

```sql
INSERT INTO clients (name) VALUES ('SofterStudio (wewnetrzny)');
-- hash hasla wygeneruj np. przez: node -e "console.log(require('bcryptjs').hashSync('twojehaslo', 10))"
INSERT INTO users (name, email, password_hash, role)
VALUES ('Admin', 'admin@softerstudio.pl', '<hash z powyzszej komendy>', 'admin');
```

## Co jest gotowe

- Auth: `POST /api/auth/login`, `GET /api/auth/me`
- Klienci: CRUD (`/api/clients`)
- Projekty: CRUD z filtrowaniem po roli klienta (`/api/projects`)
- Zadania: CRUD z walidacja statusow per typ projektu (`/api/issues`, `/api/projects/:id/issues`)
- **Timer**: start/stop, jeden aktywny timer na uzytkownika, reczne wpisy, podsumowanie budzetu projektu

## Frontend

React + Vite, w katalogu `frontend/`.

```bash
cd frontend
npm install
cp .env.example .env   # ustaw VITE_API_URL na adres backendu
npm run dev             # http://localhost:5173
```

Zawiera: logowanie (JWT), sidebar z trybami Web / IT support / CCTV, listę projektów,
tablicę Kanban z kolumnami zaleznymi od typu projektu oraz widget aktywnego timera w topbarze
(start z karty zadania, stop w topbarze, blokada podwojnego timera z komunikatem).

## Deploy na VPS (szkic)

- Backend: `pm2 start server.js --name softerstudio-api` za nginx jako reverse proxy pod `api.softerstudio.pl`
- Frontend: `npm run build` w `frontend/`, hostowanie statyczne katalogu `dist/` pod `praca.softerstudio.pl`
  (dla portalu klienta mozna zbudowac ten sam frontend z inna zmienna np. `VITE_CLIENT_MODE=true`, albo zrobic osobny build/deploy pod `portal.softerstudio.pl` w kolejnym etapie)
- MySQL: uruchom migracje (`npm run migrate`) na docelowej bazie
- Pamietaj o ustawieniu `CLIENT_ORIGINS` w `.env` backendu na realne adresy frontendu (CORS)

## Co dalej (nie wchodzi w MVP)

- Komentarze i zalaczniki (tabele juz sa w migracji, brakuje endpointow)
- Powiadomienia e-mail
- Kalendarz wyjazdow CCTV (widok, endpoint `/api/calendar/visits`)
- Frontend (React) — osobny projekt, konsumuje to API
