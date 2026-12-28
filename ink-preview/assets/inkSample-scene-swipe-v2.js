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
