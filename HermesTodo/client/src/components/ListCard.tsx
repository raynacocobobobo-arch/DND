import { SceneMenu } from "./SceneMenu";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Link } from "react-router-dom";
import { SceneMark } from "./SceneMark";
import type { ListRecord } from "../hooks/useLists";

export function ListCard({
  list, position, count, onMove, onEdit, onDelete, onCopy, onComplete
}: {
  list: ListRecord;
  position: number;
  count: number;
  onMove(to: number): void;
  onEdit(): void;
  onDelete(): void;
  onCopy(): void;
  onComplete(): void;
}) {
  const { setNodeRef, setActivatorNodeRef, listeners, transform, transition, isDragging } =
    useSortable({ id: list.id });

  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`context-card list-card${isDragging ? " list-card-dragging" : ""}`}>
      <Link ref={setActivatorNodeRef} {...listeners} draggable={false}
        className="context-card-link" to={`/lists/${list.id}`}>
        <SceneMark name={list.icon} size={320}/>
        <span className="context-name">{list.name}</span>
      </Link>
      <SceneMenu label={`更多操作 ${list.name}`} group={`${list.name} 更多场景操作`}
        actions={[{text:"编辑场景",run:onEdit},{text:"复制场景内容",run:onCopy},
          {text:"一键勾选",run:onComplete,disabled:list.taskCount===0}]}
        onDelete={{text:"删除场景",run:onDelete}} position={position} count={count} onMove={onMove}/>
    </li>
  );
}
