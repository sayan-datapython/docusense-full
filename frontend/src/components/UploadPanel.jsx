import { FileText, UploadCloud, LoaderCircle } from "lucide-react";
export default function UploadPanel({ selectedFile, onFileChange, onUpload, uploading }) {
  return (
    <div className="panel upload-panel">
      <div className="panel-heading">
        <div><span className="section-kicker">GET STARTED</span><h2>Add a document</h2></div>
        <span className="heading-icon"><UploadCloud size={19} /></span>
      </div>
      <form onSubmit={onUpload}>
        <label className="drop-zone">
          <input type="file" accept="application/pdf,.pdf"
            onChange={(event) => onFileChange(event.target.files[0] || null)} />
          <span className="upload-symbol"><FileText size={25} /></span>
          <strong>{selectedFile ? selectedFile.name : "Choose a PDF file"}</strong>
          <span>{selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` : "Click to browse · Max 15 MB"}</span>
        </label>
        <button className="primary-button upload-button" type="submit" disabled={uploading || !selectedFile}>
          {uploading ? <><LoaderCircle className="spin" size={17} /> Processing PDF...</> : <><UploadCloud size={17} /> Upload document</>}
        </button>
      </form>
      <p className="small-note">Text-based PDFs are supported. Scanned PDFs need OCR.</p>
    </div>
  );
}
