import { BookOpen, FileText, Trash2 } from "lucide-react";
export default function DocumentsPanel({ documents, selectedDocument, onSelectDocument, onDelete }) {
  return (
    <div className="panel documents-panel">
      <div className="documents-title">
        <div><span className="section-kicker">YOUR LIBRARY</span><h2>Documents <span className="count">{documents.length}</span></h2></div>
        <BookOpen size={19} className="muted-icon" />
      </div>
      {documents.length === 0 ? (
        <div className="empty-library">Your uploaded PDFs will appear here.</div>
      ) : (
        <div className="document-list">
          {documents.map((doc) => (
            <div className="document-item" key={doc._id}>
              <span className="pdf-icon"><FileText size={18} /></span>
              <button className={`document-name ${selectedDocument === doc._id ? "selected" : ""}`}
                onClick={() => onSelectDocument(selectedDocument === doc._id ? "all" : doc._id)}
                title={doc.originalName}>
                <strong>{doc.originalName}</strong><small>{doc.totalPages} pages</small>
              </button>
              <button className="icon-button delete-button"
                onClick={() => onDelete(doc._id, doc.originalName)} title="Delete document">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
