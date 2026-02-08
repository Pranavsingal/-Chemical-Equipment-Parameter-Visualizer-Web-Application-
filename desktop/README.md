# Desktop App (PyQt5 + Matplotlib)

This is the **desktop frontend** for the screening task. It connects to the same Django API used by the web app.

## Run

1) Create venv & install deps
```bash
cd desktop
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

2) Start backend first (see root README), then run:
```bash
python main.py
```

## Notes
- Uses **Basic Auth** (same credentials as Django user). Create a user via:
  ```bash
  python manage.py createsuperuser
  ```
- Upload a CSV, view **summary + table preview + bar chart**, refresh **history**, and download **PDF report**.
