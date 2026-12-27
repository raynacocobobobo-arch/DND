import { Link } from "react-router-dom";

import type { ContextRecord } from "../hooks/useContexts";
import { ContextIcon } from "./ContextIcon";

export function ContextCard({ context, onEdit, onCopy, onDelete }: { context: ContextRecord; onEdit(): void; onCopy(): void; onDelete(): void }) {
  return (
    <li className="context-card">
      <Link className="context-card-link" to={`/contexts/${context.id}`}>
        <span className="context-card-top">
          <span className="context-icon"><ContextIcon name={context.icon} size={48} /></span>
          <strong>{context.incompleteCount}</strong>
        </span>
        <span className="context-name">{context.name}</span>
        <span className="context-count">未完成任务</span>
      </Link>
      <div className="context-card-actions">
        <button type="button" aria-label={`编辑 ${context.name}`} onClick={onEdit}>编辑</button>
        <button type="button" aria-label={`复制 ${context.name}`} onClick={onCopy}>复制</button>
        <button type="button" aria-label={`删除 ${context.name}`} onClick={onDelete}>删除</button>
      </div>
    </li>
  );
}

