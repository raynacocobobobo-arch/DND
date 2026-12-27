import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { registerServiceWorker } from "./pwa/registerServiceWorker";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/heraldic.css";
import "./styles/art-direction.css";
import "./styles/editorial-home.css";
import "./styles/final-art.css";
import "./styles/v4-execution.css";
import "./styles/v6-ui.css";
import "./styles/manuscript-v7.css";
import "./styles/scene-home.css";
import "./styles/heraldic-ui.css";
import "./styles/cloud-sync.css";
import "./styles/daily.css";
import "./styles/mobile-polish.css";
import "./styles/mobile-redesign.css";
import { LOCAL_MODE_KEY, parseBackup, saveLocal } from "./local/backup";

async function prepareLocalMode(): Promise<void> {
  if (localStorage.getItem(LOCAL_MODE_KEY)==="1") return;
  const session=localStorage.getItem("hermestodo-supabase-session-v1");
  if (!session) { localStorage.setItem(LOCAL_MODE_KEY,"1"); return; }
  const { installCloudBridge } = await import("./cloud/bridge");
  installCloudBridge();
  async function migrate() {
    const response=await fetch("/api/data/export");
    const data=await response.json();
    if(!response.ok) throw new Error(data?.error?.message || "无法读取云端数据");
    saveLocal(parseBackup(data));
    window.location.reload();
  }
  try { await migrate(); return; } catch { /* Show recovery choices without losing cloud data. */ }
  const root=document.getElementById("root")!;
  root.innerHTML='<main class="local-migration"><h1>把待办保存到这台设备</h1><p>暂时无法读取原来的云端数据。请检查网络后重试，或选择之前导出的 JSON 备份。原云端数据不会被删除。</p><p class="migration-error" role="alert"></p><button type="button" class="migration-retry">重试迁移</button><label class="migration-import">从 JSON 备份恢复<input type="file" accept=".json,application/json"></label><button type="button" class="migration-empty">先使用空白清单</button></main>';
  const error=root.querySelector<HTMLElement>(".migration-error")!;
  root.querySelector<HTMLButtonElement>(".migration-retry")!.onclick=()=>{error.textContent="正在迁移…";void migrate().catch(e=>{error.textContent=e instanceof Error?e.message:"迁移失败，请重试";});};
  root.querySelector<HTMLInputElement>('input[type="file"]')!.onchange=event=>{void (async()=>{try{
    const file=(event.target as HTMLInputElement).files?.[0]; if(!file)return;
    const data=parseBackup(JSON.parse(await file.text()));
    if(!window.confirm(`恢复 ${data.lists.length} 个场景、${data.contexts.length} 个分类、${data.tasks.length} 条任务到此设备？`))return;
    saveLocal(data);window.location.reload();
  }catch(e){error.textContent=e instanceof Error?e.message:"备份读取失败";}})();};
  root.querySelector<HTMLButtonElement>(".migration-empty")!.onclick=()=>{
    if(window.confirm("本机将从空清单开始，云端原数据仍保留。确定继续？")){localStorage.setItem(LOCAL_MODE_KEY,"1");window.location.reload();}
  };
  await new Promise<void>(()=>{});
}

async function bootstrap() {
  // A public preview uses a self-contained local demo API; production is unchanged.
  if (import.meta.env.VITE_STATIC_PREVIEW === "true") {
    // Keep local demo intact. Cloud mode overrides only its API while offline AI remains available.
    await import("./preview/mockApi");
    await prepareLocalMode();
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

