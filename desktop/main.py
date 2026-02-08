import sys
import os
import requests
from requests.auth import HTTPBasicAuth

from PyQt5.QtWidgets import (
    QApplication, QMainWindow, QWidget, QVBoxLayout, QHBoxLayout,
    QPushButton, QFileDialog, QLabel, QLineEdit, QTableWidget, QTableWidgetItem,
    QMessageBox, QGroupBox, QFormLayout
)
from PyQt5.QtCore import Qt

from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg as FigureCanvas
from matplotlib.figure import Figure


def safe_float(x, default=0.0):
    try:
        return float(x)
    except Exception:
        return default


class ChartCanvas(FigureCanvas):
    def __init__(self, parent=None):
        fig = Figure(figsize=(5, 3), dpi=100)
        self.ax = fig.add_subplot(111)
        super().__init__(fig)
        self.setParent(parent)

    def plot_type_distribution(self, dist: dict):
        self.ax.clear()
        if not dist:
            self.ax.set_title("Type distribution (empty)")
            self.draw()
            return

        labels = list(dist.keys())
        values = [dist[k] for k in labels]
        self.ax.bar(labels, values)
        self.ax.set_title("Equipment Type Distribution")
        self.ax.set_ylabel("Count")
        self.ax.tick_params(axis='x', rotation=30)
        self.ax.grid(True, axis="y", linestyle="--", alpha=0.4)
        self.draw()


class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Chemical Equipment Parameter Visualizer (Desktop)")
        self.resize(1100, 700)

        self.base_url = "http://127.0.0.1:8000/api"
        self.username = ""
        self.password = ""

        root = QWidget()
        self.setCentralWidget(root)

        outer = QVBoxLayout(root)

        # ===== Connection + Auth =====
        conn_box = QGroupBox("Backend Connection & Basic Auth")
        conn_layout = QFormLayout(conn_box)

        self.url_input = QLineEdit(self.base_url)
        self.user_input = QLineEdit()
        self.pass_input = QLineEdit()
        self.pass_input.setEchoMode(QLineEdit.Password)

        conn_layout.addRow("Base URL (Django):", self.url_input)
        conn_layout.addRow("Username:", self.user_input)
        conn_layout.addRow("Password:", self.pass_input)

        outer.addWidget(conn_box)

        # ===== Buttons =====
        btn_row = QHBoxLayout()
        self.btn_upload = QPushButton("Upload CSV")
        self.btn_history = QPushButton("Refresh History")
        self.btn_pdf = QPushButton("Download Latest PDF Report")
        btn_row.addWidget(self.btn_upload)
        btn_row.addWidget(self.btn_history)
        btn_row.addWidget(self.btn_pdf)
        btn_row.addStretch(1)

        outer.addLayout(btn_row)

        # ===== Summary labels =====
        self.summary_label = QLabel("Upload a CSV to see summary.")
        self.summary_label.setWordWrap(True)
        outer.addWidget(self.summary_label)

        # ===== Table + chart =====
        content_row = QHBoxLayout()

        self.table = QTableWidget()
        self.table.setColumnCount(5)
        self.table.setHorizontalHeaderLabels(
            ["Equipment Name", "Type", "Flowrate", "Pressure", "Temperature"]
        )
        self.table.horizontalHeader().setStretchLastSection(True)
        content_row.addWidget(self.table, 2)

        self.chart = ChartCanvas()
        content_row.addWidget(self.chart, 1)

        outer.addLayout(content_row, 1)

        # ===== History label =====
        self.history_label = QLabel("")
        self.history_label.setWordWrap(True)
        outer.addWidget(self.history_label)

        # Signals
        self.btn_upload.clicked.connect(self.upload_csv)
        self.btn_history.clicked.connect(self.refresh_history)
        self.btn_pdf.clicked.connect(self.download_pdf)

    def auth(self):
        u = self.user_input.text().strip()
        p = self.pass_input.text()
        return HTTPBasicAuth(u, p) if u else None

    def api_url(self, path: str) -> str:
        base = self.url_input.text().strip().rstrip("/")
        return f"{base}/{path.lstrip('/')}"

    def show_error(self, title: str, msg: str):
        QMessageBox.critical(self, title, msg)

    def show_info(self, title: str, msg: str):
        QMessageBox.information(self, title, msg)

    def set_summary(self, summary: dict):
        total = summary.get("total_count")
        af = summary.get("avg_flowrate")
        ap = summary.get("avg_pressure")
        at = summary.get("avg_temperature")
        dist = summary.get("type_distribution", {})

        lines = [
            f"Total equipment count: {total}",
            f"Average Flowrate: {safe_float(af):.3f}",
            f"Average Pressure: {safe_float(ap):.3f}",
            f"Average Temperature: {safe_float(at):.3f}",
            f"Type distribution: {dist}",
        ]
        self.summary_label.setText("\n".join(lines))

        # Table preview if present
        preview = summary.get("data_preview") or []
        self.populate_table(preview)

        # Chart
        self.chart.plot_type_distribution(dist)

    def populate_table(self, rows):
        self.table.setRowCount(0)
        for r, item in enumerate(rows):
            self.table.insertRow(r)
            self.table.setItem(r, 0, QTableWidgetItem(str(item.get("Equipment Name", ""))))
            self.table.setItem(r, 1, QTableWidgetItem(str(item.get("Type", ""))))
            self.table.setItem(r, 2, QTableWidgetItem(str(item.get("Flowrate", ""))))
            self.table.setItem(r, 3, QTableWidgetItem(str(item.get("Pressure", ""))))
            self.table.setItem(r, 4, QTableWidgetItem(str(item.get("Temperature", ""))))
        self.table.resizeColumnsToContents()

    def upload_csv(self):
        file_path, _ = QFileDialog.getOpenFileName(
            self, "Select CSV file", "", "CSV Files (*.csv)"
        )
        if not file_path:
            return

        try:
            with open(file_path, "rb") as f:
                resp = requests.post(
                    self.api_url("upload/"),
                    files={"file": (os.path.basename(file_path), f, "text/csv")},
                    auth=self.auth(),
                    timeout=60,
                )
            if resp.status_code != 200:
                self.show_error("Upload failed", f"Status: {resp.status_code}\n{resp.text}")
                return

            summary = resp.json()
            self.set_summary(summary)
            self.refresh_history()
            self.show_info("Success", "CSV uploaded and processed.")
        except Exception as e:
            self.show_error("Error", str(e))

    def refresh_history(self):
        try:
            resp = requests.get(self.api_url("history/"), auth=self.auth(), timeout=30)
            if resp.status_code != 200:
                self.history_label.setText(f"History error: {resp.status_code} {resp.text}")
                return
            items = resp.json()
            # Show compact history list
            lines = ["History (latest first):"]
            for it in items[:5]:
                lines.append(f"- {it.get('file_name')} @ {it.get('upload_time')}")
            self.history_label.setText("\n".join(lines))
        except Exception as e:
            self.history_label.setText(f"History error: {e}")

    def download_pdf(self):
        try:
            resp = requests.get(self.api_url("report/"), auth=self.auth(), timeout=60)
            if resp.status_code != 200:
                self.show_error("PDF error", f"Status: {resp.status_code}\n{resp.text}")
                return

            save_path, _ = QFileDialog.getSaveFileName(
                self, "Save PDF report", "equipment_report.pdf", "PDF Files (*.pdf)"
            )
            if not save_path:
                return

            with open(save_path, "wb") as f:
                f.write(resp.content)

            self.show_info("Saved", f"PDF report saved to:\n{save_path}")
        except Exception as e:
            self.show_error("Error", str(e))


def main():
    app = QApplication(sys.argv)
    w = MainWindow()
    w.show()
    sys.exit(app.exec_())


if __name__ == "__main__":
    main()
