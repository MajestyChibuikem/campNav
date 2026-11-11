
import type { SearchResult } from '../core/search';

interface ResultsListProps {
  results: SearchResult[];
  onSelect: (r: SearchResult) => void;
}

export function ResultsList({ results, onSelect }: ResultsListProps) {
  return (
    <div style={{
      marginTop: 8,
      background: 'white',
      borderRadius: 8,
      boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
      maxHeight: 300,
      overflowY: 'auto',
      pointerEvents: 'auto', // Ensure clicks work over canvas
    }}>
      {results.slice(0, 8).map(result => (
        <div 
          key={result.id} 
          onClick={() => onSelect(result)}
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid #f0f0f0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <span style={{ fontSize: 24, marginRight: 12 }}>
            {result.type === 'building' ? '🏢' : result.type === 'person' ? '🧑‍🏫' : '📍'}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, color: '#333' }}>{result.title}</div>
            {result.subtitle && (
              <div style={{ fontSize: 12, color: '#777', marginTop: 2 }}>
                {result.subtitle}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
