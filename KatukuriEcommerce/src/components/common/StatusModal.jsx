// Success / error pop-up (same look as your "Congratulations / Sorry" reference)
export default function StatusModal({ type, title, message, buttonText, onClose }) {
  if (!type) return null;
  const ok = type === "success";
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className={`status-card ${ok ? "is-success" : "is-error"}`} onClick={(e) => e.stopPropagation()}>
        <div className="status-body">
          <h3>{title}</h3>
          <div className="status-halo">
            <div className="status-icon">
              {ok ? (
                <svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              )}
            </div>
          </div>
          <p className="status-msg">{message}</p>
        </div>
        <button className="status-btn" onClick={onClose} autoFocus>{buttonText}</button>
      </div>
    </div>
  );
}