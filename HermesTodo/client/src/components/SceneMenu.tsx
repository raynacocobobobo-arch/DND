import { useEffect, useId, useRef, useState } from "react";
import { InkGlyph } from "./InkGlyph";

export function SceneMenu({ label, group, actions, onDelete, position=0, count=0, onMove }: {
  label:string;
  group:string;
  actions:{text:string;run:()=>void;disabled?:boolean}[];
  onDelete?:{text:string;run:()=>void};
  position?:number;
  count?:number;
  onMove?(to:number):void;
}) {
  const [menu, setMenu] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!menu) return;
    document.getElementById(menuId)?.scrollIntoView?.({ block: "nearest" });
    function handlePointerDown(event: PointerEvent) {
      if (!actionsRef.current?.contains(event.target as Node)) setMenu(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenu(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menu, menuId]);

  function runAction(action: () => void) {
    setMenu(false);
    triggerRef.current?.focus({ preventScroll: true });
    action();
  }

  return (
      <div ref={actionsRef} className="list-card-actions">
        <button type="button" className="scene-more" ref={triggerRef}
          aria-label={label} aria-expanded={menu}
          aria-controls={menu ? menuId : undefined} onClick={() => setMenu(!menu)}>
          <InkGlyph name="more" size={26}/>
        </button>
        {menu && <div id={menuId} className="list-card-menu" role="group" aria-label={group}>
          {actions.map(({text,run,disabled})=><button type="button" key={text} disabled={disabled}
            onClick={()=>runAction(run)}>{text}</button>)}
          {onMove && count > 1 && <div className="scene-move">
            <button type="button" disabled={position === 0} onClick={() => runAction(() => onMove(position - 1))}>上移</button>
            <button type="button" disabled={position === count - 1} onClick={() => runAction(() => onMove(position + 1))}>下移</button>
          </div>}
          {onDelete && <button type="button" className="list-menu-danger" onClick={() => runAction(onDelete.run)}>{onDelete.text}</button>}
        </div>}
      </div>
  );
}
