# Chemical Equipment Parameter Visualizer (React + Django REST)

A small full‑stack app to upload a CSV of chemical equipment parameters, compute a summary, visualize charts on the frontend, and generate a PDF report from the latest upload.

## Features
- **CSV Upload API**: parses CSV via Pandas and returns summary stats
- **Upload History**: stores latest uploads (keeps last 5)
- **PDF Report**: generates `equipment_report.pdf` for the latest upload
- **Frontend**: React UI + Chart.js (Bar/Line/Pie)

## Tech Stack
- **Backend**: Django, Django REST Framework, Pandas, ReportLab
- **Frontend**: React (Create React App), Axios, Chart.js

---

## Repository Structure
```
.
├── backend/                 # Django project
│   ├── api/                 # upload/history/report endpoints
│   ├── backend/             # settings/urls/wsgi
│   ├── manage.py
│   └── requirements.txt
└── frontend/                # React app
    ├── public/
    ├── src/
    └── package.json
```

---

## Backend Setup (Django)
> Requires: Python 3.10+ recommended

```bash
cd backend
python -m venv .venv
# Windows:
#   .venv\Scripts\activate
# macOS/Linux:
#   source .venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Backend will run on: `http://127.0.0.1:8000`

### API Endpoints
- `POST /api/upload/` (multipart form-data, field name: `file`)
- `GET  /api/history/`
- `GET  /api/report/` (downloads PDF for the latest upload)

**Auth:** The project is configured with Basic Auth in `backend/backend/settings.py`. Use the credentials of the superuser you create.

---

## Frontend Setup (React)
> Requires: Node.js 18+ recommended

```bash
cd frontend
npm install
npm start
```

Frontend will run on: `http://localhost:3000`

### Configure API + Basic Auth (recommended)
Currently the frontend uses hardcoded Basic Auth in `src/UploadPage.js` and `src/HistoryPage.js`.

For a clean repo, move these to environment variables:
- Create `frontend/.env` (don’t commit it)
- Add:
  - `REACT_APP_API_BASE=http://127.0.0.1:8000`
  - `REACT_APP_BASIC_USER=your_user`
  - `REACT_APP_BASIC_PASS=your_pass`

Then read via `process.env.REACT_APP_*` in Axios calls.

---

## CSV Format (expected columns)
Your CSV should include these columns (case-sensitive as used by the backend):
- `Flowrate`
- `Pressure`
- `Temperature`
- `Type`

---

## Notes
- `backend/db.sqlite3` is **not** committed in a typical repo. This repo ignores it via `.gitignore`.
- Keep secrets out of git (Django `SECRET_KEY`, credentials, etc.).

## Author
Pranav Singal


## Desktop (PyQt5 + Matplotlib)

```bash
cd desktop
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

## Sample CSV
A sample file is available at:
- `sample_data/sample_equipment_data.csv`

## Requirement Checklist
- Web (React + Chart.js): ✅
- Desktop (PyQt5 + Matplotlib): ✅
- Django REST API + Pandas analytics: ✅
- Store last 5 uploads (SQLite): ✅
- Basic Authentication: ✅
- PDF report generation: ✅ (`/api/report/`)
- Sample CSV for demo/testing: ✅
- Demo video: ⛔ add your 2–3 min screen-recording and link it here.
