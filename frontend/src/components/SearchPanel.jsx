import { LoaderCircle, Search } from "lucide-react";
import ResultsArea from "./ResultsArea";
export default function SearchPanel({
  query, onQueryChange, onSearch, loading, selectedDocument,
  onSelectedDocumentChange, documents, hasSearched, results, highlightText
}) {
  return (
    <section className="panel search-panel">
      <div className="search-heading">
        <div>
          <span className="section-kicker">SEARCH YOUR LIBRARY</span>
          <h2>What are you looking for?</h2>
          <p>Search for an exact phrase or a keyword from your PDF documents.</p>
        </div>
        <div className="search-art"><Search size={25} /></div>
      </div>
      <form className="search-form" onSubmit={onSearch}>
        <div className="search-input-wrap">
          <Search size={19} />
          <input type="text" value={query} onChange={(event) => onQueryChange(event.target.value)}
            placeholder="e.g. work from home policy" />
          {query && <button type="button" className="clear-search" onClick={() => onQueryChange("")}>×</button>}
        </div>
      </form>
      <div className="search-options">
        <span>Searching in:</span>
        <select value={selectedDocument} onChange={(event) => onSelectedDocumentChange(event.target.value)}>
          <option value="all">All documents</option>
          {documents.map((doc) => <option value={doc._id} key={doc._id}>{doc.originalName}</option>)}
        </select>
      </div>
      <ResultsArea hasSearched={hasSearched} results={results} query={query} highlightText={highlightText} />
    </section>
  );
}
