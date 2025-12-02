import React, { useState } from 'react';
import { ragQuery } from '../api';
import './RagQuery.css';

function RagQuery() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await ragQuery(query);
      setResponse(result);
    } catch (err) {
      setError(err.message || 'Failed to get response');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rag-query">
      <h3>Ask About Ocean Intelligence</h3>
      <form onSubmit={handleSubmit} className="rag-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., Why is low oxygen harmful for fish?"
          className="rag-input"
          disabled={loading}
        />
        <button type="submit" disabled={loading} className="rag-button">
          {loading ? 'Searching...' : 'Ask'}
        </button>
      </form>

      {error && (
        <div className="rag-error">
          {error}
        </div>
      )}

      {response && (
        <div className="rag-response">
          <div className="rag-answer">
            <h4>Answer:</h4>
            <p>{response.answer}</p>
          </div>
          {response.context && response.context.length > 0 && (
            <div className="rag-context">
              <h4>Retrieved Context:</h4>
              {response.context.map((ctx, idx) => (
                <div key={idx} className="context-item">
                  <p>{ctx}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RagQuery;

