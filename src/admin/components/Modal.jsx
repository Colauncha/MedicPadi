import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import { Button, ErrorBanner, inputClass } from "./ui";

/** Render it only while open (`{open && <Modal …/>}`) so its state resets each time. */
export function Modal({ title, onClose, children, footer, wide = false }) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`flex max-h-[90vh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}
      >
        <div className="flex items-center justify-between border-b border-[#E6E6EF] px-5 py-4">
          <h2 id={titleId} className="text-base font-semibold text-[#121212]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#5B5B6B] hover:bg-[#f0f2f8]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-[#E6E6EF] px-5 py-3">{footer}</div>
        )}
      </div>
    </div>
  );
}

/**
 * Confirmation for destructive actions. With `requireText`, the confirm
 * button stays disabled until that exact text is typed.
 */
export function ConfirmDialog({
  title,
  children,
  confirmLabel = "Confirm",
  tone = "danger",
  requireText,
  onConfirm,
  onClose,
}) {
  const inputId = useId();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const blocked = Boolean(requireText) && typed.trim() !== requireText;

  const handleConfirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={title}
      onClose={busy ? () => {} : onClose}
      footer={
        <>
          <Button tone="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button tone={tone} onClick={handleConfirm} busy={busy} disabled={blocked}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <ErrorBanner error={error} />
      <div className="space-y-3 text-sm text-[#3A3A4A]">{children}</div>
      {requireText && (
        <div className="mt-4">
          <label htmlFor={inputId} className="mb-1.5 block text-sm text-[#3A3A4A]">
            Type <span className="font-mono font-semibold">{requireText}</span> to confirm.
          </label>
          <input
            id={inputId}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className={inputClass}
            autoComplete="off"
            autoFocus
          />
        </div>
      )}
    </Modal>
  );
}
