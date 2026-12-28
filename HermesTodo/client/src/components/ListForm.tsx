import { useState, type FormEvent } from "react";
import { SceneMark, icons, sceneKey } from "./SceneMark";
import type { ListRecord } from "../hooks/useLists";
import { DEFAULT_SCENE_COLOR } from "../sceneAppearance";



export function ListForm({
  list, choices, choose, initialName="", initialIcon="stairs", pending, onSubmit, onCancel
}: {
  choices?:ListRecord[]; choose?:(item?:ListRecord)=>void; list?: ListRecord; initialName?:string; initialIcon?:string;
  pending?: boolean;
  onSubmit(input: { name: string; icon: string; color: string }): void | Promise<void>;
  onCancel(): void;
}) {
  const [name,setName]=useState(list?.name ?? initialName);
  const [icon,setIcon]=useState(list?.icon ?? initialIcon);
  const color = list?.color ?? DEFAULT_SCENE_COLOR;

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

  return <div className="dialog-backdrop" role="presentation">
    <section className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="list-form-title">
      <div className="dialog-heading"><h2 id="list-form-title">{list ? "编辑场景" : "新建场景"}</h2><button type="button" aria-label="关闭" onClick={onCancel}>×</button></div>
      <form className="stacked-form" onSubmit={submit}>
        {choices?.length&&choose?<label>应用到<select value={list?.id??""} onChange={e=>choose(choices.find(x=>x.id===e.target.value))}><option value="">新建场景</option>{choices.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>:null}
        <label>场景名称<input value={name} onChange={(e)=>setName(e.target.value)} maxLength={40} autoFocus={false} placeholder="例如：出国旅行"/></label>
        <div className="context-crest-field">
          <div className="context-crest-label" id="list-crest-picker-label">场景图标</div>
          <div className="heraldic-icon-picker scene-icon-picker" role="group" aria-labelledby="list-crest-picker-label">
            {icons.map(({value,label})=><button type="button" className="heraldic-icon-choice" key={value}
              aria-label={label} aria-pressed={sceneKey(icon)===value} onClick={()=>setIcon(value)}>
              <SceneMark name={value} size={96}/>
            </button>)}
          </div>
        </div>
        {error && <p role="alert" className="form-error">{error}</p>}
          <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onCancel}>取消</button>
          <button type="submit" className="primary-button" disabled={pending||!name.trim()}>{list ? "保存" : "创建场景"}</button></div>
      </form>
    </section>
  </div>;
}
