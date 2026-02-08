import React, { useEffect, useState } from "react";
import axios from "axios";

function HistoryPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000";
  const API_USER = process.env.REACT_APP_API_USER || "test";
  const API_PASS = process.env.REACT_APP_API_PASS || "test";
  const AUTH = "Basic " + btoa(`${API_USER}:${API_PASS}`);

  const fetchHistory = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/history/`, {
        headers: { Authorization: AUTH },
      });
      // backend might return a list or {results: []}
      const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
      setItems(data);
    } catch (e) {
      const status = e?.response?.status;
      if (status === 401) {
        setError(
          "401 Unauthorized: frontend is not using correct Basic Auth. Check frontend/.env and restart npm start."
        );
      } else {
        setError(e?.response?.data?.detail || e?.message || "Failed to load history.");
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async () => {
    setError("");
    try {
      const res = await axios.get(`${API_BASE}/api/report/`, {
        headers: { Authorization: AUTH },
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "equipment_report.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (e) {
      const status = e?.response?.status;
      if (status === 401) {
        setError("401 Unauthorized while downloading report. Check creds in frontend/.env.");
      } else {
        setError(e?.response?.data?.detail || e?.message || "Failed to download report.");
      }
    }
  };

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Upload History</h2>

      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <button onClick={fetchHistory} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
        <button onClick={downloadReport}>Download Latest PDF Report</button>
      </div>

      {error && <p style={{ color: "crimson", fontWeight: 600 }}>{error}</p>}

      {!error && items.length === 0 && !loading && (
        <p>No uploads yet. Upload a CSV first.</p>
      )}

      {items.length > 0 && (
        <table
          border="1"
          cellPadding="8"
          style={{ borderCollapse: "collapse", width: "100%", marginTop: 10 }}
        >
          <thead>
            <tr>
              <th>#</th>
              <th>Filename</th>
              <th>Uploaded At</th>
              <th>Total Count</th>
              <th>Avg Flowrate</th>
              <th>Avg Pressure</th>
              <th>Avg Temperature</th>
            </tr>
          </thead>
          <tbody>
            {items.map((x, idx) => (
              <tr key={x.id || idx}>
                <td>{idx + 1}</td>
                <td>{x.filename || "-"}</td>
                <td>{x.uploaded_at || x.created_at || "-"}</td>
                <td>{x.total_count ?? "-"}</td>
                <td>{x.avg_flowrate ?? "-"}</td>
                <td>{x.avg_pressure ?? "-"}</td>
                <td>{x.avg_temperature ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default HistoryPage;
