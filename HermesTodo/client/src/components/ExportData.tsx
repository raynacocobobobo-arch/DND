import { useState } from "react";
import { apiRequest } from "../api/client";
import { parseBackup, saveLocal } from "../local/backup";

type Backup = {format:string; source:string; lists:unknown[]; contexts:unknown[]; tasks:unknown[]; checkins:unknown[]};

export function ExportData() {
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function download() {
    setBusy(true); setMessage("");
    try {
      const data=await apiRequest<Backup>("/api/data/export");
      if (!data || ![data.lists,data.contexts,data.tasks,data.checkins].every(Array.isArray)) throw new Error("数据读取不完整，请重试");
      const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
      const link=document.createElement("a");
      link.href=url; link.download=`HermesTodo备份-${new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Shanghai"})}.json`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      setMessage(`已生成备份：${data.lists.length} 个场景、${data.contexts.length} 个分类、${data.tasks.length} 条任务、${data.checkins.length} 条循环记录。`);
    } catch(error) { setMessage(error instanceof Error ? error.message : "导出失败，请重试"); }
    finally { setBusy(false); }
  }
  async function restore(file:File) {
    setMessage("");
    try {
      const data=parseBackup(JSON.parse(await file.text()));
      if(!window.confirm(`将恢复 ${data.lists.length} 个场景、${data.contexts.length} 个分类、${data.tasks.length} 条任务。这会替换当前设备的本地数据，请先导出当前备份。确定恢复？`))return;
      saveLocal(data);
      window.location.reload();
    } catch(error) {setMessage(error instanceof Error?error.message:"备份读取失败");}
  }
  return <div className="backup-section">
    <button type="button" className="secondary-button" disabled={busy} onClick={()=>void download()}>{busy?"正在导出…":"导出全部数据 JSON"}</button>
    <details className="backup-details"><summary>数据备份与恢复</summary>
      <p>数据保存在当前设备。换设备或清除浏览器数据前，请先导出备份。</p>
      <label className="restore-label">从 JSON 备份恢复<input type="file" accept=".json,application/json" onChange={e=>{const file=e.currentTarget.files?.[0];if(file)void restore(file);e.currentTarget.value="";}} /></label>
    </details>
    {message?<p role="status">{message}</p>:null}
  </div>;
}
