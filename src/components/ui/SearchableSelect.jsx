import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

export function SearchableSelect({ options = [], value, onChange, placeholder = 'Select option…', searchPlaceholder = 'Type to filter…' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const selected = options.find((o) => o.value === value);
  const filtered = options.filter((o) =>
    `${o.label} ${o.sublabel || ''}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="searchable-select" ref={wrapRef}>
      <button type="button" className="searchable-trigger" onClick={() => setOpen((v) => !v)}>
        <span style={{ color: selected ? 'var(--text-strong)' : 'var(--text-muted)' }}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={15} style={{ color: 'var(--text-muted)' }} />
      </button>

      {open && (
        <div className="searchable-menu">
          <div className="searchable-input-row">
            <Search size={14} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              autoFocus
            />
          </div>
          <div className="searchable-options">
            {filtered.length === 0 ? (
              <div style={{ padding: '10px 8px', fontSize: 11, color: 'var(--text-muted)' }}>No matching items</div>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`searchable-option ${opt.value === value ? 'selected' : ''}`}
                  onClick={() => {
                    onChange?.(opt.value);
                    setOpen(false);
                    setQuery('');
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{opt.label}</div>
                    {opt.sublabel && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{opt.sublabel}</div>}
                  </div>
                  {opt.value === value && <Check size={14} />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
