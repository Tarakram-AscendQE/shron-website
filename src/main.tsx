import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App";
import { getPageMeta } from "./routes/pageMeta";

// Tells the failsafe in index.html that the script is running, so scroll reveal can stay on.
document.documentElement.setAttribute("data-app", "");

const container = document.getElementById("root");
if (!container) throw new Error("The page is missing its #root element.");

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

/*
  Built pages arrive prerendered, and the root records which page that HTML is (data-page).
  Attach to it when it belongs to this address. Otherwise (the development server, or a host
  that answers unknown addresses with another page's HTML) render the page fresh.
*/
const prerenderedFor = container.dataset.page;
if (container.firstElementChild && prerenderedFor === getPageMeta(window.location.pathname).path) {
  hydrateRoot(container, app, {
    onRecoverableError(error) {
      console.warn("Recovered while attaching to the prerendered page:", error);
    },
  });
} else {
  container.replaceChildren();
  createRoot(container).render(app);
}
