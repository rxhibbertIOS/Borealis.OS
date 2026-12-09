import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import Landing from "./landing";
import "./index.css";
import "./profiles.css";
import "./desktop-behaviours.css";
import "./settings-labels.css";
import "./draggable-windows.css";
import "./extra-apps.css";
import "./desktop-grid.css";
import "./rich-interactions.css";
import "./family-apps.css";
import "./identity-settings.css";
import "./rich-family-apps.css";
import "./live-apps.css";
import "./operations-plus.css";
import "./app-upgrades.css";
import "./final-upgrades.css";
import "./global-ops-plus.css";
import "./scroll-areas.css";
import "./weather-forecast.css";
import "./weather-layout-fix.css";
import "./weather-current.css";
import "./jetstream.css";
import "./aurora-vpn.css";
import "./icon-normalization.css";
import "./network-paused.css";
import "./news-marquee.css";
import "./landing.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {window.location.pathname.startsWith(`${import.meta.env.BASE_URL}os`) ? (
      <App />
    ) : (
      <Landing />
    )}
  </React.StrictMode>,
);
