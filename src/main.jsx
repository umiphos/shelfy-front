import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

const themeColor = document.querySelector('meta[name="theme-color"]');
if (themeColor) {
  themeColor.content = getComputedStyle(document.body).backgroundColor;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
