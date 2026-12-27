import { useState } from "react";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm(): void | Promise<void>;
  onCancel(): void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "确认删除",
  pending = false,
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  const [error,setError] = useState("");
  async function confirm() {
    setError("");
    try {
      await onConfirm();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "操作失败，请重试");
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (!pending && event.target === event.currentTarget) onCancel();
    }}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-message">{message}</p>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="secondary-button" disabled={pending} onClick={onCancel}>取消</button>
          <button type="button" className="danger-button" disabled={pending} onClick={confirm}>{confirmLabel}</button>
        </div>
      </section>
    </div>
  );
}
