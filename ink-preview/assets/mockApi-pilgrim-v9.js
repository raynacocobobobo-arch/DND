export function installMockApi({ defaultColor: g, dataKey: S, repeatProgress: T }) {
const y=S,a=()=>new Date().toISOString(),x=()=>crypto.randomUUID(),O=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date);O();g,a(),a();g,a(),a(),g,a(),a(),g,a(),a();const retention = 30 * 86400000
const initial=localStorage.getItem(y)
if(initial){
 const state=JSON.parse(initial)
 if(state.trash?.length){
  const count=state.trash.length
  pruneTrash(state)
  if(count!==state.trash.length)localStorage.setItem(y,JSON.stringify(state))
 }
}
const w=(t,s,r,e="medium")=>({id:x(),title:t,notes:"",priority:e,dueAt:r,isCompleted:!1,completedAt:null,contextId:s,parentTaskId:null,repeatInterval:"none",repeatRule:"",createdAt:a(),updatedAt:a()});function E(){const t=localStorage.getItem(y);if(t===null)return{lists:[],contexts:[],tasks:[],checkins:[]};const s=JSON.parse(t),{lists:r=[],contexts:e,tasks:o,checkins:f=[]}=s;if(![r,e,o,f].every(Array.isArray))throw new Error("Invalid local task data");return{...s,lists:r,checkins:f}}function v(t,s){let r=t.tasks.filter(i=>i.parentTaskId===null);s.has("contextId")&&(r=r.filter(i=>i.contextId===s.get("contextId"))),s.get("scope")==="inbox"&&(r=r.filter(i=>i.contextId===null));const e=s.get("search")?.trim().toLocaleLowerCase()??"";e&&(r=r.filter(i=>(i.title+" "+i.notes).toLocaleLowerCase().includes(e)));const o={high:0,medium:1,low:2},f=s.get("sort");return r=[...r].sort((i,m)=>f==="createdAt"?m.createdAt.localeCompare(i.createdAt):f==="dueDate"?(i.dueAt??"9999").localeCompare(m.dueAt??"9999")||o[i.priority]-o[m.priority]:o[i.priority]-o[m.priority]||(i.dueAt??"9999").localeCompare(m.dueAt??"9999")),r.map(i=>h(t,i))}  // The same cycle controls the list count, batch actions and an individual check.
  function occurrence(db, task) {
    const parent = task.parentTaskId && db.tasks.find(row => row.id === task.parentTaskId)
    const schedule = parent && task.repeatInterval === "none" ? parent : task
    const checks = db.checkins.filter(item => item.taskId === task.id)
    const progress = T(schedule, checks)
    const recurring = schedule.repeatInterval !== "none"
    const done = recurring ? progress.cycleCompleted : task.isCompleted
    const at = recurring ? checks.find(item => item.cycleAt === progress.cycleAt)?.completedAt ?? null : task.completedAt
    return { done, at, recurring, inherited: schedule !== task && recurring, checks, progress }
  }
  function h(db, task) {
    function row(item) {
      const { done, at, checks, inherited, progress } = occurrence(db, item)
      return { ...item, isCompleted: done, completedAt: at, checkins: checks, inheritsRepeat: inherited,
        checkinCount: progress.checkinCount, scheduledCount: progress.scheduledCount,
        completionRate: progress.completionRate, cycleAt: progress.cycleAt, subtasks: [] }
    }
    return { ...row(task), subtasks: db.tasks.filter(child => child.parentTaskId === task.id).map(row) }
  }
  function groupRows(db, contexts) {
    const roots = new Set(db.tasks.filter(task => contexts.has(task.contextId)).map(task => task.id))
    return db.tasks.filter(task => roots.has(task.id) || roots.has(task.parentTaskId))
      .map(task => ({task, ...occurrence(db, task)}))
  }
  function actionable(rows) {
    return rows.filter(row => !row.recurring || row.progress.cycleAt)
  }
  function C(db) {
    return [...db.lists].sort((a,b)=>Number(b.active===true)-Number(a.active===true) || a.sortOrder-b.sortOrder)
      .map(list => {
        const ids = new Set(db.contexts.filter(ctx => ctx.listId === list.id).map(ctx => ctx.id))
        const rows = groupRows(db, ids), current = actionable(rows)
        return { ...list, sceneCount: ids.size, taskCount: rows.length, actionableCount: current.length,
          incompleteCount: current.filter(row => !row.done).length }
      })
  }
  function R(db, params=new URLSearchParams) {
    const list = params.get("listId")
    return db.contexts.filter(ctx => !list || ctx.listId === list).sort((a,b)=>a.sortOrder-b.sortOrder)
      .map(ctx => ({...ctx, incompleteCount: actionable(groupRows(db,new Set([ctx.id]))).filter(row => !row.done).length}))
  }
  function setDone(db, row, completed, now) {
    const { task, done, progress, recurring } = row
    if (done === completed) return
    if (recurring) {
      const cycleAt = progress.cycleAt
      if (completed) db.checkins.push({taskId: task.id, cycleAt, completedAt: now})
      else db.checkins = db.checkins.filter(item => item.taskId !== task.id || item.cycleAt !== cycleAt)
    } else {
      task.isCompleted = completed
      task.completedAt = completed ? now : null
    }
    task.updatedAt = now
  }
  function completeGroup(db, contextIds, completed) {
    const rows = actionable(groupRows(db, contextIds))
    const target = completed ?? rows.some(row => !row.done)
    const changed = rows.filter(row => row.done !== target)
    const now = a()
    for (const row of changed) setDone(db, row, target, now)
    return d({updatedCount: changed.length, completed: target})
  }
  function scheduleTasks(db, changes) {
    if (!Array.isArray(changes) || !changes.length) return I("请选择待办")
    const rows = changes.map(change => db.tasks.find(t => t.id === change.id))
    if (rows.some((task,i) => !task || task.isCompleted || occurrence(db,task).recurring ||
          !Number.isFinite(Date.parse(changes[i].dueAt)))) return I("任务已变更，请重新选择")
    const now = a()
    rows.forEach((task,i) => { task.dueAt = changes[i].dueAt; task.updatedAt = now })
    return d({updatedCount: rows.length})
  }
  // Store only explicitly deleted tasks. A single write commits deletion and recovery data.
  function pruneTrash(db) {
    if (db.trash?.length) db.trash = db.trash.filter(item => Date.parse(item.deletedAt) > Date.now()-retention)
  }
  function recycle(db, task) {
    const tasks = [task, ...db.tasks.filter(row => row.parentTaskId === task.id)]
    const ids = new Set(tasks.map(row => row.id))
    const checkins = db.checkins.filter(row => ids.has(row.taskId))
    db.checkins = db.checkins.filter(row => !ids.has(row.taskId))
    db.tasks = db.tasks.filter(row => !ids.has(row.id))
    const links = []
    for (const row of db.tasks) {
      const deps = row.execution?.dependencyIds
      if (!deps?.some(id => ids.has(id))) continue
      links.push({taskId:row.id, ids:deps.filter(id => ids.has(id))})
      row.execution.dependencyIds = deps.filter(id => !ids.has(id))
    }
    db.trash ??= []
    db.trash.unshift({id:x(),deletedAt:a(),tasks,checkins,links})
    return d(null,204)
  }
  function restore(db, id) {
    const item = db.trash?.find(entry => entry.id === id)
    if (!item) return I("记录已过期或已恢复")
    const ids = new Set(db.tasks.map(t=>t.id))
    if (item.tasks.some(row => ids.has(row.id))) return I("同一任务已存在，未覆盖")
    for (const row of item.tasks) ids.add(row.id)
    for (const row of item.tasks) {
      if (row.contextId && !db.contexts.some(c => c.id === row.contextId)) row.contextId = null
      if (row.parentTaskId && !ids.has(row.parentTaskId)) row.parentTaskId = null
      if (row.execution?.dependencyIds) row.execution.dependencyIds = row.execution.dependencyIds.filter(id => ids.has(id))
    }
    db.tasks.push(...item.tasks)
    db.checkins.push(...item.checkins)
    for (const link of item.links) {
      const row = db.tasks.find(task=>task.id===link.taskId)
      if (row?.execution?.dependencyIds) row.execution.dependencyIds = [...new Set([...row.execution.dependencyIds,...link.ids])]
    }
    db.trash = db.trash.filter(entry=>entry.id!==id)
    return d({restored:item.tasks.length})
  }

function L(t,s){const r={...w(String(s.title??"").trim(),s.contextId??null,s.dueAt??null),...s};return r.parentTaskId&&(r.contextId=null,r.dueAt=null),t.tasks.push(r),h(t,r)}function D(t){try{return JSON.parse(String(t?.body??"{}"))}catch{return{}}}const d=(t,s=200)=>new Response(s===204?null:JSON.stringify(t),{status:s,headers:s===204?void 0:{"content-type":"application/json"}}),I=(t,s=400)=>d({error:{code:"DEMO_ERROR",message:t}},s),P=window.fetch.bind(window);window.fetch=async(t,s)=>{const r=new URL(t instanceof Request?t.url:String(t),location.href);if(r.origin!==location.origin||!r.pathname.startsWith("/api/"))return P(t,s);const e=(s?.method??(t instanceof Request?t.method:"GET")).toUpperCase(),o=r.pathname,f=D(s);if(o==="/api/session")return d({authenticated:!0});if(o==="/api/auth/login")return d({authenticated:!0});if(o==="/api/auth/logout")return d(null,204);let i;try{i=E();pruneTrash(i)}catch{return I("无法读取本机数据，已停止写入。请检查浏览器存储权限或从备份恢复。",500)}const m=b(i,r,e,f);if(m.ok&&e!=="GET")try{localStorage.setItem(y,JSON.stringify(i))}catch{return I("未保存，请检查设备剩余空间和浏览器存储权限后重试。",507)}return m};function b(t,s,r,e){
const o=s.pathname
if(o==="/api/data/export"&&r==="GET"){
  const ids = new Set(t.tasks.map(task=>task.id))
  return d({format:"hermestodo-backup-v2",exportedAt:a(),source:"browser",lists:t.lists,contexts:t.contexts,
    tasks:t.tasks,checkins:t.checkins.filter(check=>ids.has(check.taskId))})
}
if(o==="/api/trash"&&r==="GET")return d(t.trash??[])
if(o==="/api/trash/restore"&&r==="POST")return restore(t,e.id)
if(o==="/api/tasks/schedule"&&r==="POST")return scheduleTasks(t,e.changes)
if(o==="/api/lists"&&r==="GET")return d(C(t));if(o==="/api/lists"&&r==="POST"){const n=String(e.name??"").trim();if(!n)return I("请输入清单名称");const c={id:x(),name:n,icon:String(e.icon||"stairs"),color:String(e.color||g),active:!1,sortOrder:t.lists.length,createdAt:a(),updatedAt:a()};return t.lists.push(c),d({...c,sceneCount:0,taskCount:0,incompleteCount:0},201)}if((o==="/api/lists/reorder"||o==="/api/contexts/reorder")&&r==="POST"){const n=o==="/api/lists/reorder"?t.lists:t.contexts.filter(p=>p.listId===e.listId),c=Array.isArray(e.orderedIds)?e.orderedIds.map(String):[],l=new Map(c.map((p,A)=>[p,A]));if(c.length!==n.length||n.some(p=>!l.has(p.id)))return I("场景已变更，请刷新后重新排序");for(const p of n)p.sortOrder=l.get(p.id);return d({ok:!0})}const f=/^\/api\/lists\/([^/]+)\/complete$/.exec(o);if(f&&r==="POST") {
 return completeGroup(t,new Set(t.contexts.filter(ctx=>ctx.listId===f[1]).map(ctx=>ctx.id)),e.completed)
}
const i=/^\/api\/lists\/([^/]+)$/.exec(o);if(i){const n=t.lists.find(c=>c.id===i[1]);if(!n)return I("清单不存在",404);if(r==="PATCH"){typeof e.name=="string"&&e.name.trim()&&(n.name=e.name.trim()),typeof e.icon=="string"&&(n.icon=e.icon),typeof e.color=="string"&&(n.color=e.color),typeof e.active=="boolean"&&(n.active=e.active),n.updatedAt=a();const c=C(t).find(l=>l.id===n.id);return d(c)}if(r==="DELETE"){const c=new Set(t.contexts.filter(l=>l.listId===n.id).map(l=>l.id));t.lists=t.lists.filter(l=>l.id!==n.id),t.contexts=t.contexts.filter(l=>l.listId!==n.id);for(const l of t.tasks)l.contextId&&c.has(l.contextId)&&(l.contextId=null);return d(null,204)}}if(o==="/api/contexts"&&r==="GET")return d(R(t,s.searchParams));if(o==="/api/contexts"&&r==="POST"){if(!String(e.name??"").trim())return I("请输入情境名称");const n=String(e.listId||t.lists[0]?.id||""),c={id:x(),name:e.name.trim(),icon:e.icon||"folder",color:e.color||g,sortOrder:t.contexts.filter(l=>l.listId===n).length,listId:n||null,createdAt:a(),updatedAt:a()};return t.contexts.push(c),d({...c,incompleteCount:0},201)}const categoryComplete=/^\/api\/contexts\/([^/]+)\/complete$/.exec(o);if(categoryComplete&&r==="POST"){
 const id=decodeURIComponent(categoryComplete[1])
 if(!t.contexts.some(ctx=>ctx.id===id)||e.completed!==true)return I("任务不存在",404)
 return completeGroup(t,new Set([id]),true)
}
const m=/^\/api\/contexts\/([^/]+)$/.exec(o);if(m){const n=t.contexts.find(c=>c.id===m[1]);if(!n)return I("情境不存在",404);if(r==="PATCH")return Object.assign(n,e,{updatedAt:a()}),d({...n,incompleteCount:t.tasks.filter(c=>c.contextId===n.id&&!c.isCompleted).length});if(r==="DELETE"){t.contexts=t.contexts.filter(c=>c.id!==n.id);for(const c of t.tasks)c.contextId===n.id&&(c.contextId=null);return d(null,204)}}if(o==="/api/tasks"&&r==="GET")return d(v(t,s.searchParams));if(o==="/api/tasks"&&r==="POST")return String(e.title??"").trim()?e.parentTaskId&&!t.tasks.some(n=>n.id===e.parentTaskId)?I("父任务不存在"):d(L(t,e),201):I("请输入任务名称");const k=/^\/api\/tasks\/([^/]+)(\/toggle)?$/.exec(o);if(k){const n=t.tasks.find(c=>c.id===k[1]);if(!n)return I("任务不存在",404);if(k[2]==="/toggle"&&r==="POST"){
  const row={task:n,...occurrence(t,n)}
  if(row.recurring&&!row.progress.cycleAt)return I("首次循环日期尚未到来")
  setDone(t,row,e.desiredCompleted??!row.done,a())
  return d(h(t,n))
}
if(r==="PATCH"&&e.contextId&&!t.contexts.some(ctx=>ctx.id===e.contextId))return I("目标任务已不存在")

if(r==="PATCH")return Object.assign(n,e,{updatedAt:a()}),e.repeatInterval&&e.repeatInterval!=="none"&&(n.isCompleted=!1,n.completedAt=null),d(h(t,n));if(r==="DELETE")return recycle(t,n)}return I(`该功能未包含在演示版：${r} ${o}`,404)}
  return {read:E, recycle};
}

const migrationKey = "pilgrim-remove-demo-content-v1";
const exampleLists = new Map([
  ["work-list", ["工作项目", "bridge", 0]],
  ["travel-list", ["出国旅行", "harbor", 1]],
  ["learn-list", ["学习研究", "sanctuary", 2]],
  ["life-list", ["日常生活", "tree", 3]]
]);
const exampleContexts = new Map([
  ["work", ["项目制作", "work-list"]],
  ["travel", ["旅行准备", "travel-list"]],
  ["learn", ["读书学习", "learn-list"]],
  ["life", ["生活安排", "life-list"]]
]);
const exampleTasks = new Map([
  ["work1", ["整理项目拍摄方案", "work", null, true]],
  ["work2", ["核对交付清单", "work", null, false]],
  ["travel1", ["准备出行装备", "travel", null, false]],
  ["learn1", ["整理今日阅读笔记", "learn", null, true]],
  ["life1", ["完成日常整理", "life", null, true]],
  ["p1", ["完成新项目方案", null, null, true]],
  ["p1a", ["梳理需求与参考资料", null, "p1", false]],
  ["p1b", ["整理执行清单", null, "p1", false]],
  ["p2", ["准备下周工作计划", null, null, false]],
  ["p3", ["个人学习计划", null, null, false]]
]);

function originalDueDate(createdAt) {
  if (!createdAt || !Number.isFinite(Date.parse(createdAt))) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date(createdAt));
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return new Date(`${p.year}-${p.month}-${p.day}T10:00:00+08:00`).toISOString();
}

function hasOriginalDates(record) {
  return Number.isFinite(Date.parse(record.createdAt)) && record.updatedAt === record.createdAt;
}

function cleanupSamples(data) {
  if (!data || ![data.lists, data.contexts, data.tasks, data.checkins ?? []].every(Array.isArray)) {
    throw new Error("Invalid local task data; no data changed");
  }
  const checkins = data.checkins ?? [];
  const dependencies = new Set(data.tasks.flatMap(task => task.execution?.dependencyIds ?? []));
  const taskRemove = new Set(data.tasks.filter(task => {
    const seed = exampleTasks.get(task.id);
    // The original sample marked only life1 complete at creation.
    const completedAtCreation = task.id === "life1";
    if (!seed || !hasOriginalDates(task) || task.execution != null || dependencies.has(task.id) ||
        task.isCompleted !== completedAtCreation ||
        task.completedAt !== (completedAtCreation ? task.createdAt : null) ||
        task.title !== seed[0] || (task.contextId ?? null) !== seed[1] ||
        (task.parentTaskId ?? null) !== seed[2] || (task.notes ?? "") !== "" ||
        task.priority !== "medium" || (task.repeatInterval ?? "none") !== "none" ||
        (task.repeatRule ?? "") !== "" || checkins.some(c => c.taskId === task.id)) return false;
    const expectedDate = seed[3] ? originalDueDate(task.createdAt) : null;
    return (task.dueAt ?? null) === expectedDate;
  }).map(task => task.id));

  // Keep an example parent when an actual or edited child depends on it.
  let changed;
  do {
    changed = false;
    for (const task of data.tasks) {
      if (!taskRemove.has(task.id) && task.parentTaskId && taskRemove.delete(task.parentTaskId)) changed = true;
    }
  } while (changed);
  const tasks = data.tasks.filter(task => !taskRemove.has(task.id));
  const contextRemove = new Set(data.contexts.filter(context => {
    const seed = exampleContexts.get(context.id);
    return seed && hasOriginalDates(context) && context.sortOrder === 0 &&
      context.name === seed[0] && context.listId === seed[1] &&
      context.icon === "folder" && context.color === "#555555" &&
      !tasks.some(task => task.contextId === context.id);
  }).map(context => context.id));
  const contexts = data.contexts.filter(context => !contextRemove.has(context.id));
  const lists = data.lists.filter(list => {
    const seed = exampleLists.get(list.id);
    return !(seed && hasOriginalDates(list) && list.active == null && list.sortOrder === seed[2] &&
      list.name === seed[0] && list.icon === seed[1] &&
      list.color === "#555555" && !contexts.some(context => context.listId === list.id));
  });
  return { ...data, lists, contexts, tasks, checkins };
}

function seedInkPreview({ dataKey, saveData, modeKey }) {
  const raw = localStorage.getItem(dataKey);
  if (raw === null) {
    saveData({ lists: [], contexts: [], tasks: [], checkins: [] });
    localStorage.setItem(migrationKey, "1");
    return;
  }
  if (!localStorage.getItem(migrationKey)) {
    const before = JSON.parse(raw);
    const after = cleanupSamples(before);
    if (JSON.stringify(before) !== JSON.stringify(after)) saveData(after);
    localStorage.setItem(migrationKey, "1");
  }
  localStorage.setItem(modeKey, "1");
}
export { seedInkPreview, cleanupSamples };
