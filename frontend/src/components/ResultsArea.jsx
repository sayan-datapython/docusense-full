import { FileSearch, FileText, Search, Sparkles } from "lucide-react";
export default function ResultsArea({ hasSearched, results, query, highlightText }) {
  return (
    <div className="results-area">
      {!hasSearched ? (
        <div className="search-empty">
          <div className="empty-search-icon"><FileSearch size={30} /></div>
          <h3>Your answers are in there.</h3>
          <p>Enter a topic above to find matching text and its page number.</p>
          <div className="tip"><Sparkles size={15} /> Try searching for a phrase like “annual leave”</div>
        </div>
      ) : (
        <>
          <div className="results-header">
            <div><span className="section-kicker">SEARCH RESULTS</span><h3>{results.length} {results.length === 1 ? "match" : "matches"} found</h3></div>
            <span className="query-chip">“{query}”</span>
          </div>
          {results.length === 0 ? (
            <div className="no-results"><Search size={25} /><strong>No matching text found</strong><span>Try another keyword or search across all documents.</span></div>
          ) : (
            <div className="result-list">
              {results.map((result, index) => (
                <article className="result-card" key={`${result.documentId}-${result.pageNumber}-${index}`}>
                  <div className="result-meta">
                    <span className="result-file"><FileText size={15} /> {result.documentName}</span>
                    <span className="page-pill">Page {result.pageNumber}</span>
                  </div>
                  <p className="result-text">{highlightText(result.matchedText, query)}</p>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
