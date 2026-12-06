import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { firebaseConfigReady } from "./firebase";
import "./style.css";

const root = createRoot(document.getElementById("root"));

if (!firebaseConfigReady) {
  root.render(
    <main className="loading" role="alert">
      <h2>Preview setup required</h2>
      <p>Preview Firebase settings are missing. Check the Vercel Preview environment variables, then redeploy this Preview.</p>
    </main>
  );
} else {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
