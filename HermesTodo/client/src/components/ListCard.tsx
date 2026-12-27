import { useEffect, useRef, useState } from "react";
import { InkGlyph } from "./InkGlyph";
import { Link } from "react-router-dom";
import { MedievalCrest } from "./MedievalCrest";
import type { ListRecord } from "../hooks/useLists";

export function ListCard({
  list, dragging, position, count, onMove, onEdit, onDelete, onCopy, onComplete, onDragStart, onDragOver, onDrop, onDragEnd
}: {
  list: ListRecord;
  dragging?: boolean;
  position: number;
  count: number;
  onMove(to: number): void;
  onEdit(): void;
  onDelete(): void;
  onCopy(): void;
  onComplete(): void;
  onDragStart(): void;
  onDragOver(): void;
  onDrop(): void;
  onDragEnd(): void;
}) {
  const [menu, setMenu] = useState<"move" | "more" | null>(null);
  const moveRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = `scene-actions-${list.id}`;

  useEffect(() => {
    if (!menu) return;
    document.getElementById(menuId)?.scrollIntoView?.({ block: "nearest" });
    function handlePointerDown(event: PointerEvent) {
      if (!actionsRef.current?.contains(event.target as Node)) setMenu(null);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenu(null);
        (menu === "move" ? moveRef : triggerRef).current?.focus();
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
    setMenu(null);
    action();
  }

  return (
    <li className={`context-card list-card${dragging ? " list-card-dragging" : ""}${menu ? " list-card-menu-open" : ""}`}
      onDragOver={(event)=>{event.preventDefault(); onDragOver();}}
      onDrop={(event)=>{event.preventDefault(); onDrop();}}>
      <Link className="context-card-link" to={`/lists/${list.id}`}>
        <span className="context-card-top">
          <span className="context-icon"><MedievalCrest name={list.icon} size={62}/></span>
          <span className="ink-card-enter"><InkGlyph name="arrow" size={21}/></span>
        </span>
        <span className="context-name">{list.name}</span>
        <span className="context-count">{list.sceneCount} 个分类 · {list.incompleteCount} 件待办</span>
      </Link>
      <div ref={actionsRef} className="context-card-actions list-card-actions" aria-label={`${list.name} 场景操作`}>
        <button type="button" className="list-text-action list-drag-handle" draggable
          aria-label={`移动 ${list.name}`} title="点击移动或按住拖动排序" ref={moveRef}
          aria-expanded={menu === "move"} aria-controls={menuId}
          onClick={() => setMenu(menu === "move" ? null : "move")}
          onDragStart={(event)=>{event.stopPropagation(); setMenu(null); onDragStart();}}
          onDragEnd={(event)=>{event.stopPropagation(); onDragEnd();}}>移动</button>
        <button type="button" className="list-text-action" aria-label={`编辑 ${list.name}`} onClick={() => runAction(onEdit)}>编辑</button>
        <div className="list-card-more">
          <button type="button" className="list-text-action list-more-trigger"
            ref={triggerRef} aria-label={`更多操作 ${list.name}`} aria-expanded={menu === "more"}
            aria-controls={menuId} onClick={() => setMenu(menu === "more" ? null : "more")}>
            <InkGlyph name="more" size={17}/>
            <span>更多</span>
          </button>
        </div>
        {menu === "move" ? <div id={menuId} className="list-card-menu" role="group" aria-label={`移动 ${list.name}`}>
          <button type="button" disabled={position === 0} onClick={() => runAction(() => onMove(position - 1))}>上移</button>
          <button type="button" disabled={position === count - 1} onClick={() => runAction(() => onMove(position + 1))}>下移</button>
        </div> : menu === "more" ? <div id={menuId} className="list-card-menu" role="group" aria-label={`${list.name} 更多场景操作`}>
          <button type="button" onClick={() => runAction(onCopy)}>复制场景内容</button>
          <button type="button" disabled={list.taskCount === 0}
            onClick={() => runAction(onComplete)}>一键勾选</button>
          <button type="button" className="list-menu-danger" onClick={() => runAction(onDelete)}>删除场景</button>
        </div> : null}
      </div>
    </li>
  );
}
