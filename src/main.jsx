// Keep Preview startup gated until isolated Firebase credentials are configured.
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { firebaseConfigReady } from "./firebase";
import "./style.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {firebaseConfigReady ? (
      <App />
    ) : (
      <main style={{ maxWidth: 640, margin: "12vh auto", padding: 24, fontFamily: "sans-serif", lineHeight: 1.6 }}>
        <h1>Preview setup required</h1>
        <p>የPreview ሙከራው እስኪቀጥል ድረስ የተለየ Firebase Preview project እና Web App credentials መዋቀር አለባቸው።</p>
        <p>Production ዳታ ለመጠበቅ ይህ Preview ከProduction Firebase ጋር አይገናኝም።</p>
      </main>
    )}
  </React.StrictMode>
);