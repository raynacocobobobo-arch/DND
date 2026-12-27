import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { useState, type FormEvent } from "react";

import type { RepeatInterval } from "../../../shared/contracts";
import type { ContextRecord } from "../hooks/useContexts";
import type { TaskInput, TaskRecord } from "../hooks/useTasks";

const customRepeatPattern = /^(?:每周[一二三四五六日天]|每月(?:[1-9]|[12]\d|3[01])日)$/u;

export function TaskForm({
  task,
  contexts,
  pending,
  onSave,
  initialContextId = null,
  initialDueAt = null,
  allowContextSelection = true
}: {
  task?: TaskRecord;
  contexts: ContextRecord[];
  pending?: boolean;
  onSave(input: TaskInput): void;
  initialContextId?: string | null;
  initialDueAt?: string | null;
  allowContextSelection?: boolean;
}) {
  const dueAt = task?.dueAt ?? initialDueAt;
  const [title, setTitle] = useState(task?.title ?? "");
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [contextId, setContextId] = useState(task?.contextId ?? initialContextId ?? "");
  const [dueDate, setDueDate] = useState(dueAt ? formatInTimeZone(dueAt, "Asia/Shanghai", "yyyy-MM-dd") : "");
  const [dueTime, setDueTime] = useState(dueAt ? formatInTimeZone(dueAt, "Asia/Shanghai", "HH:mm") : "09:00");
  const [repeatInterval, setRepeatInterval] = useState<RepeatInterval>(task?.repeatInterval ?? "none");
  const [repeatRule, setRepeatRule] = useState(task?.repeatRule ?? "");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (repeatInterval === "custom" && !customRepeatPattern.test(repeatRule.trim())) {
      setError("自定义重复只支持“每周X”或“每月N日”");
      return;
    }
    onSave({
      title: title.trim(),
      notes: notes.trim(),
      contextId: contextId || null,
      dueAt: dueDate ? fromZonedTime(`${dueDate}T${dueTime || "09:00"}:00`, "Asia/Shanghai").toISOString() : null,
      repeatInterval,
      repeatRule: repeatInterval === "custom" ? repeatRule.trim() : ""
    });
  }

  return (
    <form className="stacked-form task-form" onSubmit={submit}>
      <label>任务标题<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} required /></label>
      <div className="form-grid">
        {allowContextSelection ? <div className="task-context-field"><label>任务归属<select value={contextId} onChange={(event) => setContextId(event.target.value)}><option value="">待办清单（独立项目）</option>{contexts.map((context) => <option key={context.id} value={context.id}>{context.name}</option>)}</select></label>{task ? <small className="context-move-hint">修改归属后，任务会移到对应情境，不会生成副本。</small> : null}</div> : null}
        <label>截止日期<input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
        <label>截止时间<input type="time" value={dueTime} onChange={(event) => setDueTime(event.target.value)} disabled={!dueDate} /></label>
      </div>
      <details className="task-more-options" open={Boolean(task?.notes || (task && task.repeatInterval !== "none"))}>
        <summary>更多选项 <span>备注、重复</span></summary>
        <div className="task-extra-fields">
          <label>备注<textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={4000} rows={3} /></label>
          <label>重复<select value={repeatInterval} onChange={(event) => setRepeatInterval(event.target.value as RepeatInterval)}><option value="none">不重复</option><option value="daily">每天</option><option value="weekly">每周</option><option value="monthly">每月</option><option value="yearly">每年</option><option value="custom">自定义</option></select></label>
          {repeatInterval === "custom" ? <label>自定义重复<input value={repeatRule} onChange={(event) => setRepeatRule(event.target.value)} placeholder="每周一 / 每月15日" /></label> : null}
        </div>
      </details>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button type="submit" className="primary-button" disabled={pending || !title.trim()}>保存任务</button>
    </form>
  );
}
