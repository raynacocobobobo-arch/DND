export const LOCAL_DATA_KEY = import.meta.env.VITE_INK_PREVIEW === "true" ? "hermestodo-ink-sample-data-v1" : "hermestodo-local-data-v1";
export const LOCAL_MODE_KEY = import.meta.env.VITE_INK_PREVIEW === "true" ? "hermestodo-ink-sample-mode-v1" : "hermestodo-local-mode-v1";
type Row = Record<string, any>;
export type LocalData = {lists:Row[];contexts:Row[];tasks:Row[];checkins:Row[]};

/** Preserve IDs and all fields while adapting cloud database names to local API names. */
export function parseBackup(value: unknown): LocalData {
  if (!value || typeof value !== "object") throw new Error("备份文件格式不正确");
  const data=value as Row;
  if (data.format!=="hermestodo-backup-v2" || ![data.lists,data.contexts,data.tasks,data.checkins].every(Array.isArray)) throw new Error("请选择 HermesTodo JSON 备份文件");
  for (const row of [...data.lists,...data.contexts,...data.tasks]) {
    if (!row || typeof row.id!=="string" || !(typeof row.name==="string" || typeof row.title==="string")) throw new Error("备份中存在无效记录，未导入");
  }
  const camel=(r:Row, mapping:Record<string,string>)=>{
    const result={...r};
    for(const [oldKey,newKey] of Object.entries(mapping)) if(Object.prototype.hasOwnProperty.call(r,oldKey)) result[newKey]=r[oldKey];
    return result;
  };
  const common={sort_order:"sortOrder",created_at:"createdAt",updated_at:"updatedAt"};
  const lists=data.lists.map((r:Row)=>camel(r,common));
  const contexts=data.contexts.map((r:Row)=>camel(r,{...common,list_id:"listId"}));
  const tasks=data.tasks.map((r:Row)=>camel(r,{...common,due_at:"dueAt",is_completed:"isCompleted",completed_at:"completedAt",context_id:"contextId",parent_task_id:"parentTaskId",repeat_interval:"repeatInterval",repeat_rule:"repeatRule"}));
  const checkins=data.checkins.map((r:Row)=>camel(r,{task_id:"taskId",cycle_at:"cycleAt",completed_at:"completedAt"}));
  if (tasks.some((r:Row)=>typeof r.title!=="string" || typeof r.isCompleted!=="boolean" || typeof r.createdAt!=="string") ||
      contexts.some((r:Row)=>typeof r.name!=="string") || lists.some((r:Row)=>typeof r.name!=="string") ||
      checkins.some((r:Row)=>typeof r.taskId!=="string" || typeof r.cycleAt!=="string" || typeof r.completedAt!=="string")) throw new Error("备份内容不完整，未导入");
  return {lists,contexts,tasks,checkins};
}

export function saveLocal(data:LocalData) {
  const serialized=JSON.stringify(data);
  localStorage.setItem(LOCAL_DATA_KEY,serialized);
  if(localStorage.getItem(LOCAL_DATA_KEY)!==serialized) throw new Error("本机保存失败，请检查浏览器存储空间");
  localStorage.setItem(LOCAL_MODE_KEY,"1");
}
