// Restore clean client-side routes redirected by public/404.html on GitHub Pages
// before React Router reads the URL.
if (window.location.search[1] === "/") {
  const decoded = window.location.search
    .slice(1)
    .split("&")
    .map((part) => part.replace(/~and~/g, "&"))
    .join("?");
  window.history.replaceState(
    null,
    "",
    window.location.pathname.slice(0, -1) + decoded + window.location.hash
  );
}

import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import "react-responsive-carousel/lib/styles/carousel.min.css";

const rootElement = document.getElementById("root");

const routerBase = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "") || "/";

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <BrowserRouter basename={routerBase}>
      <App />
    </BrowserRouter>
  );
} else {
  console.error("Unable to find the root element for your application.");
}
