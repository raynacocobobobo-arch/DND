import { useState, type FormEvent } from "react";
import type { ContextRecord } from "../hooks/useContexts";
import { DEFAULT_SCENE_COLOR } from "../sceneAppearance";

export function ContextForm({
  context,
  pending,
  onSubmit,
  onCancel,
  entityLabel = "分类"
}: {
  context?: ContextRecord;
  pending?: boolean;
  onSubmit(input: { name: string; icon: string; color: string }): void | Promise<void>;
  onCancel(): void;
  entityLabel?: string;
}) {
  const [name, setName] = useState(context?.name ?? "");
  const icon = context?.icon ?? "fleur";
  const color = context?.color ?? DEFAULT_SCENE_COLOR;

  const [error,setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setError("");
    try {
      await onSubmit({ name: name.trim(), icon, color });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "未保存，请重试");
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation">
      <section className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="context-form-title">
        <div className="dialog-heading"><h2 id="context-form-title">{context ? `编辑${entityLabel}` : `新建${entityLabel}`}</h2><button type="button" aria-label="关闭" onClick={onCancel}>×</button></div>
        <form className="stacked-form" onSubmit={submit}>
          <label>{entityLabel}名称<input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} autoFocus /></label>
          {error && <p role="alert" className="form-error">{error}</p>}
          <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onCancel}>取消</button><button type="submit" className="primary-button" disabled={pending || !name.trim()}>{context ? "保存" : `创建${entityLabel}`}</button></div>
        </form>
      </section>
    </div>
  );
}
