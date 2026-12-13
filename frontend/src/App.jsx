import { useEffect, useState } from "react";
import axios from "axios";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Notice from "./components/Notice";
import UploadPanel from "./components/UploadPanel";
import DocumentsPanel from "./components/DocumentsPanel";
import SearchPanel from "./components/SearchPanel";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [query, setQuery] = useState("");
  const [selectedDocument, setSelectedDocument] = useState("all");
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(null);

  async function loadDocuments() {
    try {
      const response = await axios.get(`${API_URL}/documents`);
      setDocuments(response.data.documents || []);
    } catch {
      setNotice({ type: "error", text: "Cannot connect to the backend. Start the backend server and refresh." });
    }
  }

  useEffect(() => { loadDocuments(); }, []);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setNotice(null);
        const params = { query: trimmedQuery };
        if (selectedDocument !== "all") {
          params.documentId = selectedDocument;
        }
        const response = await axios.get(`${API_URL}/documents/search`, { params });
        setResults(response.data.results || []);
        setHasSearched(true);
      } catch (error) {
        setNotice({
          type: "error",
          text: error.response?.data?.message || "Search failed."
        });
      } finally {
        setLoading(false);
      }
    }, 3);

    return () => clearTimeout(timer);
  }, [query, selectedDocument]);

  async function handleUpload(event) {
    event.preventDefault();
    if (!selectedFile) {
      setNotice({ type: "error", text: "Choose a PDF file first." });
      return;
    }
    const formData = new FormData();
    formData.append("document", selectedFile);
    try {
      setUploading(true);
      setNotice(null);
      const response = await axios.post(`${API_URL}/documents/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setNotice({ type: "success", text: response.data.message });
      setSelectedFile(null);
      event.target.reset();
      await loadDocuments();
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Upload failed. Please try again." });
    } finally { setUploading(false); }
  }

  async function handleSearch(event) {
    event.preventDefault();
    if (!query.trim()) {
      setNotice({ type: "error", text: "Type a word or phrase to search." });
      return;
    }
    try {
      setLoading(true);
      setNotice(null);
      const params = { query: query.trim() };
      if (selectedDocument !== "all") params.documentId = selectedDocument;
      const response = await axios.get(`${API_URL}/documents/search`, { params });
      setResults(response.data.results || []);
      setHasSearched(true);
    } catch (error) {
      setNotice({ type: "error", text: error.response?.data?.message || "Search failed." });
    } finally { setLoading(false); }
  }

  async function handleDelete(id, name) {
    const confirmed = window.confirm(`Delete "${name}"? This cannot be undone.`);
    if (!confirmed) return;
    try {
      await axios.delete(`${API_URL}/documents/${id}`);
      setDocuments((current) => current.filter((doc) => doc._id !== id));
      setResults((current) => current.filter((item) => item.documentId !== id));
      setNotice({ type: "success", text: "Document deleted." });
    } catch {
      setNotice({ type: "error", text: "Could not delete this document." });
    }
  }

  function highlightText(text, search) {
    if (!text) return "";
    if (!search || !search.trim()) return text;
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = String(text).split(new RegExp(`(${escaped})`, "ig"));
    return parts.map((part, index) =>
      part.toLowerCase() === search.trim().toLowerCase() ? <mark key={index}>{part}</mark> : part
    );
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <Hero />
        <Notice notice={notice} onDismiss={() => setNotice(null)} />
        <section className="workspace-grid">
          <aside className="sidebar">
            <UploadPanel selectedFile={selectedFile} onFileChange={setSelectedFile}
              onUpload={handleUpload} uploading={uploading} />
            <DocumentsPanel documents={documents} selectedDocument={selectedDocument}
              onSelectDocument={setSelectedDocument} onDelete={handleDelete} />
          </aside>
          <SearchPanel query={query} onQueryChange={setQuery} onSearch={handleSearch}
            loading={loading} selectedDocument={selectedDocument}
            onSelectedDocumentChange={setSelectedDocument} documents={documents}
            hasSearched={hasSearched} results={results} highlightText={highlightText} />
        </section>
        <footer>DocuSense <span>·</span> Your documents, easier to search.</footer>
      </main>
    </div>
  );
}
export default App;
