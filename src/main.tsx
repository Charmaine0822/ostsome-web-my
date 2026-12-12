
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";
  import { captureWarrantySource } from "./app/data/warranty";

  // Must run before the app tidies the address bar, so the QR card's ?src= tag is not lost.
  captureWarrantySource();

  createRoot(document.getElementById("root")!).render(<App />);
  