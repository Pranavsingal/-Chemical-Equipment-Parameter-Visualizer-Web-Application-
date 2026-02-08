import React, { useState } from "react";
import axios from "axios";

import { Bar, Line, Pie } from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Register chart components once
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function UploadPage() {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  // Prefer .env, fallback to defaults
  const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000";
  const API_USER = process.env.REACT_APP_API_USER || "test";
  const API_PASS = process.env.REACT_APP_API_PASS || "test";

  const handleUpload = async () => {
    setError("");
    setSummary(null);

    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);

      // NOTE: For Basic Auth, sending explicit Authorization header is most reliable.
      const AUTH = "Basic " + btoa(`${API_USER}:${API_PASS}`);

      const response = await axios.post(`${API_BASE}/api/upload/`, formData, {
        headers: {
          Authorization: AUTH,
          "Content-Type": "multipart/form-data",
        },
      });

      setSummary(response.data);
    } catch (e) {
      const status = e?.response?.status;
      if (status === 401) {
        setError(
          "401 Unauthorized: Check REACT_APP_API_USER / REACT_APP_API_PASS in frontend/.env and restart npm start."
        );
      } else {
        setError(
          e?.response?.data?.detail ||
            e?.message ||
            "Upload failed. Please try again."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const typeDist = summary?.type_distribution || {};
  const flowList = summary?.flowrate_list || [];

  return (
    <div style={{ padding: 20 }}>
      <h2>Upload CSV File</h2>

      <input
        type="file"
        accept=".csv"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />
      <button
        onClick={handleUpload}
        style={{ marginLeft: 10 }}
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Upload"}
      </button>

      {error && (
        <p style={{ marginTop: 12, color: "crimson", fontWeight: 600 }}>
          {error}
        </p>
      )}

      {summary && (
        <div style={{ marginTop: 30 }}>
          <h3>Summary</h3>

          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
            <div style={{ padding: 20, background: "#f0f0f0", borderRadius: 8 }}>
              <h4>Avg Flowrate</h4>
              <p>{summary.avg_flowrate}</p>
            </div>

            <div style={{ padding: 20, background: "#f0f0f0", borderRadius: 8 }}>
              <h4>Avg Pressure</h4>
              <p>{summary.avg_pressure}</p>
            </div>

            <div style={{ padding: 20, background: "#f0f0f0", borderRadius: 8 }}>
              <h4>Avg Temperature</h4>
              <p>{summary.avg_temperature}</p>
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <p>Total Count: {summary.total_count}</p>
            <p>Avg Flowrate: {summary.avg_flowrate}</p>
            <p>Avg Pressure: {summary.avg_pressure}</p>
            <p>Avg Temperature: {summary.avg_temperature}</p>
          </div>

          <h3 style={{ marginTop: 24 }}>Type Distribution</h3>
          <div style={{ maxWidth: 700 }}>
            <Bar
              data={{
                labels: Object.keys(typeDist),
                datasets: [
                  {
                    label: "Count",
                    data: Object.values(typeDist),
                    backgroundColor: "rgba(54,162,235,0.6)",
                  },
                ],
              }}
            />
          </div>

          <h3 style={{ marginTop: 24 }}>Flowrate Trend</h3>
          <div style={{ maxWidth: 700 }}>
            <Line
              data={{
                labels: flowList.map((_, i) => `Item ${i + 1}`),
                datasets: [
                  {
                    label: "Flowrate",
                    data: flowList,
                    borderColor: "rgb(75, 192, 192)",
                    tension: 0.3,
                  },
                ],
              }}
            />
          </div>

          <h3 style={{ marginTop: 24 }}>Type Distribution (Pie Chart)</h3>
          <div style={{ maxWidth: 500 }}>
            <Pie
              data={{
                labels: Object.keys(typeDist),
                datasets: [
                  {
                    data: Object.values(typeDist),
                    backgroundColor: [
                      "rgba(255,99,132,0.6)",
                      "rgba(54,162,235,0.6)",
                      "rgba(255,206,86,0.6)",
                      "rgba(75,192,192,0.6)",
                      "rgba(153,102,255,0.6)",
                      "rgba(255,159,64,0.6)",
                    ],
                  },
                ],
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default UploadPage;
