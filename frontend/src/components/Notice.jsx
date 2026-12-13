import { CheckCircle2, AlertCircle } from "lucide-react";
export default function Notice({ notice, onDismiss }) {
  if (!notice) return null;
  return (
    <div className={`notice ${notice.type}`}>
      {notice.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
      <span>{notice.text}</span>
      <button className="notice-close" onClick={onDismiss} aria-label="Dismiss">×</button>
    </div>
  );
}
