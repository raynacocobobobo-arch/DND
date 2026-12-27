import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { prepareLocalMode } from "./local/prepareLocalMode";
import { registerServiceWorker } from "./pwa/registerServiceWorker";
import "./styles/index.css";

async function bootstrap() {
  // A public preview uses a self-contained local demo API; production is unchanged.
  if (import.meta.env.VITE_STATIC_PREVIEW === "true") {
    // Preserve the current preview API and local migration behavior.
    await import("./preview/mockApi");
    try {
      if (import.meta.env.VITE_INK_PREVIEW === "true") {
        const { seedInkPreview } = await import("./preview/inkSample");
        seedInkPreview();
      } else await prepareLocalMode();
    } catch {
      createRoot(document.getElementById("root")!).render(
        <main className="local-migration">
          <p role="alert">无法打开本机待办。请检查浏览器存储权限和设备剩余空间。</p>
          <button onClick={() => window.location.reload()}>重试</button>
        </main>
      );
      return;
    }
  }

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );

  if (import.meta.env.VITE_STATIC_PREVIEW !== "true") {
    if (document.readyState === "complete") {
      void registerServiceWorker();
    } else {
      window.addEventListener("load", () => void registerServiceWorker(), { once: true });
    }
  }
}

void bootstrap();

