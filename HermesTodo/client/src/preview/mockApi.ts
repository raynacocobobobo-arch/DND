import type { Execution } from "../../../shared/execution";
import { repeatProgress, type Checkin } from "../cloud/checkins";
import { DEFAULT_SCENE_COLOR } from "../sceneAppearance";
import { LOCAL_DATA_KEY } from "../local/backup";
/**
 * Standalone, browser-only API for the public HermesTodo preview.
 * Does not call the production API or handle real credentials.
 * The regular app build excludes this module.
 */
type ListItem = {
  id: string; name: string; icon: string; color: string; sortOrder: number;
  createdAt: string; updatedAt: string;
};
type ContextItem = {
  id: string; name: string; icon: string; color: string; sortOrder: number;
  listId: string | null;
  createdAt: string; updatedAt: string;
};
type TaskItem = {
  execution?: Execution;
  id: string; title: string; notes: string; priority: "high" | "medium" | "low";
  dueAt: string | null; isCompleted: boolean; completedAt: string | null;
  contextId: string | null; parentTaskId: string | null;
  repeatInterval: "none" | "daily" | "weekly" | "monthly" | "yearly" | "custom";
  repeatRule: string; createdAt: string; updatedAt: string;
};
type DemoStore = { lists: ListItem[]; contexts: ContextItem[]; tasks: TaskItem[]; checkins: Checkin[] };
const STORAGE_KEY = LOCAL_DATA_KEY;
const nowISO = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const shanghaiDate = () => new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit"
}).format(new Date());
const today = shanghaiDate();
const due = (offset: number) => new Date(`${today}T09:00:00+08:00`).getTime() + offset * 86400000;
const isoDue = (offset: number) => new Date(due(offset)).toISOString();
const demoLists: ListItem[] = [
  { id: "travel-list", name: "出国旅行", icon: "harbor", color: DEFAULT_SCENE_COLOR, sortOrder: 0, createdAt: nowISO(), updatedAt: nowISO() }
];
const demoContexts: ContextItem[] = [
  { id: "work", name: "工作项目", icon: "briefcase", color: DEFAULT_SCENE_COLOR, sortOrder: 0, listId: "travel-list", createdAt: nowISO(), updatedAt: nowISO() },
  { id: "life", name: "个人生活", icon: "house", color: DEFAULT_SCENE_COLOR, sortOrder: 1, listId: "travel-list", createdAt: nowISO(), updatedAt: nowISO() },
  { id: "creative", name: "创作灵感", icon: "book-open", color: DEFAULT_SCENE_COLOR, sortOrder: 2, listId: "travel-list", createdAt: nowISO(), updatedAt: nowISO() }
];
const makeTask = (title: string, contextId: string | null, dueAt: string | null, priority: TaskItem["priority"] = "medium"): TaskItem => ({
  id: id(), title, notes: "", priority, dueAt, isCompleted: false, completedAt: null,
  contextId, parentTaskId: null, repeatInterval: "none", repeatRule: "",
  createdAt: nowISO(), updatedAt: nowISO()
});
// Each synchronous request starts from the last saved snapshot. A failed
// write must never become the basis for a later edit.
function read(): DemoStore {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return { lists: [], contexts: [], tasks: [], checkins: [] };
  const data = JSON.parse(raw);
  const { lists = [], contexts, tasks, checkins = [] } = data;
  if (![lists, contexts, tasks, checkins].every(Array.isArray)) {
    throw new Error("Invalid local task data");
  }
  return { ...data, lists, checkins };
}
function getTasks(store: DemoStore, search: URLSearchParams) {
  let records = store.tasks.filter(t => t.parentTaskId === null);
  if (search.has("contextId")) records = records.filter(t => t.contextId === search.get("contextId"));
  if (search.get("scope") === "inbox") records = records.filter(t => t.contextId === null);
  const keyword = search.get("search")?.trim().toLocaleLowerCase() ?? "";
  if (keyword) records = records.filter(t => (t.title + " " + t.notes).toLocaleLowerCase().includes(keyword));
  const weight = { high: 0, medium: 1, low: 2 };
  const sort = search.get("sort");
  records = [...records].sort((a, b) => {
    if (sort === "createdAt") return b.createdAt.localeCompare(a.createdAt);
    if (sort === "dueDate") return (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999") || weight[a.priority] - weight[b.priority];
    return weight[a.priority] - weight[b.priority] || (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999");
  });
  return records.map(task => taskRecord(store, task));
}
function getContexts(store: DemoStore, search = new URLSearchParams()) {
  const listId = search.get("listId");
  return store.contexts.filter(c => !listId || c.listId === listId)
    .sort((a, b) => a.sortOrder - b.sortOrder).map(c => ({
      ...c,
      incompleteCount: store.tasks.filter(t => t.contextId === c.id && !t.isCompleted).length
    }));
}
function getLists(store: DemoStore) {
  return [...store.lists].sort((a,b)=>a.sortOrder-b.sortOrder).map(list => {
    const scenes=store.contexts.filter(c=>c.listId===list.id);
    const sceneIds=new Set(scenes.map(c=>c.id));
    const rootIds=new Set(store.tasks.filter(t=>t.contextId&&sceneIds.has(t.contextId)).map(t=>t.id));
    const listTasks=store.tasks.filter(t=>
      (t.contextId&&sceneIds.has(t.contextId)) ||
      (t.parentTaskId&&rootIds.has(t.parentTaskId))
    );
    return {
      ...list,
      sceneCount:scenes.length,
      taskCount:listTasks.length,
      incompleteCount:listTasks.filter(t=>!t.isCompleted).length
    };
  });
}
function taskRecord(store: DemoStore, task: TaskItem) {
  const decorate=(item:TaskItem) => {
    const history=store.checkins.filter(x=>x.taskId===item.id);
    const parent=item.parentTaskId ? store.tasks.find(x=>x.id===item.parentTaskId) : null;
    const schedule=item.repeatInterval==="none" && parent?.repeatInterval!=="none" && parent ? parent : item;
    const recurring=schedule.repeatInterval!=="none";
    const progress=repeatProgress(schedule,history);
    return {...item,
      isCompleted:recurring?progress.cycleCompleted:item.isCompleted,
      completedAt:recurring?history.find(x=>x.cycleAt===progress.cycleAt)?.completedAt??null:item.completedAt,
      checkins:history,
      inheritsRepeat:schedule!==item,
      checkinCount:progress.checkinCount,scheduledCount:progress.scheduledCount,
      completionRate:progress.completionRate,cycleAt:progress.cycleAt
    };
  };
  return {...decorate(task),subtasks:store.tasks.filter(t=>t.parentTaskId===task.id).map(t=>({...decorate(t),subtasks:[]}))};
}
function createTask(store: DemoStore, data: Partial<TaskItem>) {
  const task = { ...makeTask(String(data.title ?? "").trim(), data.contextId ?? null, data.dueAt ?? null), ...data };
  if (task.parentTaskId) {
    task.contextId = null;
    task.dueAt = null;

  }
  store.tasks.push(task);
  return taskRecord(store, task);
}
function bodyOf(init?: RequestInit): Record<string, any> {
  try { return JSON.parse(String(init?.body ?? "{}")) as Record<string, any>; } catch { return {}; }
}
const reply = (payload: unknown, status = 200) => new Response(status === 204 ? null : JSON.stringify(payload), {
  status, headers: status === 204 ? undefined : { "content-type": "application/json" }
});
const error = (message: string, status = 400) => reply({ error: { code: "DEMO_ERROR", message } }, status);
const originalFetch = window.fetch.bind(window);
window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = new URL(input instanceof Request ? input.url : String(input), location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) return originalFetch(input, init);
  const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
  const path = url.pathname;
  const data = bodyOf(init);
  if (path === "/api/session") return reply({ authenticated: true });
  if (path === "/api/auth/login") return reply({ authenticated: true });
  if (path === "/api/auth/logout") return reply(null, 204);
  let store: DemoStore;
  try {
    store = read();
  } catch {
    return error("无法读取本机数据，已停止写入。请检查浏览器存储权限或从备份恢复。", 500);
  }
  const response = handleRequest(store, url, method, data);
  if (response.ok && method !== "GET") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      return error("未保存，请检查设备剩余空间和浏览器存储权限后重试。", 507);
    }
  }
  return response;
};

function handleRequest(store: DemoStore, url: URL, method: string, data: ReturnType<typeof bodyOf>) {
  const path = url.pathname;
  if (path === "/api/data/export" && method === "GET") return reply({format:"hermestodo-backup-v2",exportedAt:nowISO(),source:"browser",...store});
  if (path === "/api/lists" && method === "GET") return reply(getLists(store));
  if (path === "/api/lists" && method === "POST") {
    const name=String(data.name ?? "").trim();
    if(!name) return error("请输入清单名称");
    const item: ListItem = { id:id(), name, icon:String(data.icon||"stairs"), color:String(data.color||DEFAULT_SCENE_COLOR),
      sortOrder:store.lists.length, createdAt:nowISO(), updatedAt:nowISO() };
    store.lists.push(item);
    return reply({ ...item, sceneCount:0, taskCount:0, incompleteCount:0 },201);
  }
  if ((path === "/api/lists/reorder" || path === "/api/contexts/reorder") && method === "POST") {
    const items=path === "/api/lists/reorder" ? store.lists : store.contexts.filter(c=>c.listId===data.listId);
    const ids=Array.isArray(data.orderedIds)?data.orderedIds.map(String):[];
    const positions = new Map<string, number>(ids.map((id:string, index:number) => [id, index]));
    if (ids.length !== items.length || items.some(item => !positions.has(item.id))) {
      return error("场景已变更，请刷新后重新排序");
    }
    for (const item of items) item.sortOrder = positions.get(item.id)!;
    return reply({ok:true});
  }
  const lcm=/^\/api\/lists\/([^/]+)\/complete$/.exec(path);
  if(lcm && method==="POST"){
    const sceneIds=new Set(store.contexts.filter(x=>x.listId===lcm[1]).map(x=>x.id));
    const rootIds=new Set(store.tasks.filter(t=>t.contextId&&sceneIds.has(t.contextId)).map(t=>t.id));
    const listTasks=store.tasks.filter(t=>
      (t.contextId&&sceneIds.has(t.contextId)) ||
      (t.parentTaskId&&rootIds.has(t.parentTaskId))
    );
    if(!listTasks.length) return reply({updatedCount:0,completed:false});
    const completed=listTasks.some(t=>!t.isCompleted);
    let updatedCount=0;
    for(const task of listTasks){
      if(task.isCompleted!==completed){
        task.isCompleted=completed;
        task.completedAt=completed?nowISO():null;
        task.updatedAt=nowISO();
        updatedCount++;
      }
    }
    return reply({updatedCount,completed});
  }
  const lm=/^\/api\/lists\/([^/]+)$/.exec(path);
  if(lm){
    const item=store.lists.find(x=>x.id===lm[1]);
    if(!item) return error("清单不存在",404);
    if(method==="PATCH"){
      if(typeof data.name==="string"&&data.name.trim()) item.name=data.name.trim();
      if(typeof data.icon==="string") item.icon=data.icon;
      if(typeof data.color==="string") item.color=data.color;
      item.updatedAt=nowISO();
      const view=getLists(store).find(x=>x.id===item.id);
      return reply(view);
    }
    if(method==="DELETE"){
      const sceneIds=new Set(store.contexts.filter(x=>x.listId===item.id).map(x=>x.id));
      store.lists=store.lists.filter(x=>x.id!==item.id);
      store.contexts=store.contexts.filter(x=>x.listId!==item.id);
      for(const task of store.tasks) if(task.contextId&&sceneIds.has(task.contextId)) task.contextId=null;
      return reply(null,204);
    }
  }
  if (path === "/api/contexts" && method === "GET") return reply(getContexts(store, url.searchParams));
  if (path === "/api/contexts" && method === "POST") {
    if (!String(data.name ?? "").trim()) return error("请输入情境名称");
    const listId=String(data.listId || store.lists[0]?.id || "");
    const item: ContextItem = { id: id(), name: data.name.trim(), icon: data.icon || "folder",
      color: data.color || DEFAULT_SCENE_COLOR, sortOrder: store.contexts.filter(x=>x.listId===listId).length,
      listId: listId || null, createdAt: nowISO(), updatedAt: nowISO() };
    store.contexts.push(item); return reply({ ...item, incompleteCount: 0 }, 201);
  }
  const cm = /^\/api\/contexts\/([^/]+)$/.exec(path);
  if (cm) {
    const c = store.contexts.find(x => x.id === cm[1]);
    if (!c) return error("情境不存在", 404);
    if (method === "PATCH") {
      Object.assign(c, data, { updatedAt: nowISO() });
      return reply({ ...c, incompleteCount: store.tasks.filter(x => x.contextId === c.id && !x.isCompleted).length });
    }
    if (method === "DELETE") {
      store.contexts = store.contexts.filter(x => x.id !== c.id);
      for (const t of store.tasks) if (t.contextId === c.id) t.contextId = null;
      return reply(null, 204);
    }
  }
  if (path === "/api/tasks" && method === "GET") return reply(getTasks(store, url.searchParams));
  if (path === "/api/tasks" && method === "POST") {
    if (!String(data.title ?? "").trim()) return error("请输入任务名称");
    if (data.parentTaskId && !store.tasks.some(x => x.id === data.parentTaskId)) return error("父任务不存在");
    return reply(createTask(store, data), 201);
  }
  const tm = /^\/api\/tasks\/([^/]+)(\/toggle)?$/.exec(path);
  if (tm) {
    const t = store.tasks.find(x => x.id === tm[1]);
    if (!t) return error("任务不存在", 404);
    if (tm[2] === "/toggle" && method === "POST") {
      const parent=t.parentTaskId ? store.tasks.find(x=>x.id===t.parentTaskId) : null;
      const schedule=t.repeatInterval==="none" && parent?.repeatInterval!=="none" && parent ? parent : t;
      if (schedule.repeatInterval !== "none") {
        const progress=repeatProgress(schedule,store.checkins.filter(x=>x.taskId===t.id));
        if (!progress.cycleAt) return error("首次循环日期尚未到来",400);
        if(progress.cycleCompleted) {
          store.checkins=store.checkins.filter(x=>x.taskId!==t.id||x.cycleAt!==progress.cycleAt);
        } else {
          store.checkins.push({taskId:t.id,cycleAt:progress.cycleAt,completedAt:nowISO()});
        }
        return reply(taskRecord(store, t));
      }
      t.isCompleted = !t.isCompleted;
      t.completedAt = t.isCompleted ? nowISO() : null;
      t.updatedAt = nowISO(); return reply(taskRecord(store, t));
    }
    if (method === "PATCH") {
      Object.assign(t, data, { updatedAt: nowISO() });
      if(data.repeatInterval&&data.repeatInterval!=="none"){t.isCompleted=false;t.completedAt=null;}
      return reply(taskRecord(store, t));
    }
    if (method === "DELETE") {
      store.tasks = store.tasks.filter(x => x.id !== t.id && x.parentTaskId !== t.id);
      return reply(null, 204);
    }
  }
  return error(`该功能未包含在演示版：${method} ${path}`, 404);
}
