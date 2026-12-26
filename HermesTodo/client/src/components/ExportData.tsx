import { useState } from "react";
import { apiRequest } from "../api/client";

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
  return <div className="backup-section">
    <button type="button" className="secondary-button" disabled={busy} onClick={()=>void download()}>{busy?"正在导出…":"导出全部数据 JSON"}</button>
    <p>保存场景、分类、任务和循环记录。其他平台可能需要转换格式后导入。</p>
    {message?<p role="status">{message}</p>:null}
  </div>;
}
