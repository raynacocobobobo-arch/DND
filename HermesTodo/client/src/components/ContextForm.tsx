import { useState, type FormEvent } from "react";
import { MedievalCrest, canonicalCrestName } from "./MedievalCrest";

import type { ContextRecord } from "../hooks/useContexts";
import { DEFAULT_SCENE_COLOR } from "../sceneAppearance";

const icons = [
  {value:"lion",label:"金狮"}, {value:"fleur",label:"百合花"},
  {value:"compass",label:"罗盘"}, {value:"tree",label:"生命树"},
  {value:"book",label:"典籍"}, {value:"swords",label:"双剑"},
  {value:"crown",label:"王冠"}, {value:"scroll",label:"羽笔卷轴"}
];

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
  const [icon, setIcon] = useState(canonicalCrestName(context?.icon ?? "folder"));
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
          <div className="context-crest-field"><div className="context-crest-label" id="crest-picker-label">选择{entityLabel}纹章</div>
  <div className="heraldic-icon-picker" role="group" aria-labelledby="crest-picker-label">
    {icons.map(({value,label}) => <button type="button" className="heraldic-icon-choice"
      key={value} aria-label={label} aria-pressed={icon===value} onClick={() => setIcon(canonicalCrestName(value))}>
      <MedievalCrest name={value} size={38}/><span>{label}</span>
    </button>)}
  </div>
</div>
          {error && <p role="alert" className="form-error">{error}</p>}
          <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onCancel}>取消</button><button type="submit" className="primary-button" disabled={pending || !name.trim()}>{context ? "保存" : `创建${entityLabel}`}</button></div>
        </form>
      </section>
    </div>
  );
}
