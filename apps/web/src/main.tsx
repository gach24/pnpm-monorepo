import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { greet } from "@repo/utils";

function App() {
  return <h1>{greet("web")}</h1>;
}

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root element");

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
