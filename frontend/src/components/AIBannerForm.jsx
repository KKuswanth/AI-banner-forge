import React, { useState } from 'react';

const sizes = [
  { value: '1080x1080', label: '1080x1080 (Square / Instagram)' },
  { value: '1200x628', label: '1200x628 (Landscape / Facebook)' }
];

const AIBannerForm = ({ onGenerate, isLoading }) => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState('1080x1080');
  const [format, setFormat] = useState('png');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerate({ prompt, size, format }, true);
  };

  return (
    <div className="glass-panel">
      <h2 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Create Premium Banner via AI</h2>
      <p style={{ marginBottom: '1rem', color: '#cbd5e1', fontSize: '0.9rem' }}>
        Just describe the banner you want. The AI will detect the occasion, business type, and any offers automatically.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="size">Banner Size</label>
          <select
            id="size"
            className="form-control"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            disabled={isLoading}
          >
            {sizes.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="format">Export Format</label>
          <select
            id="format"
            className="form-control"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            disabled={isLoading}
          >
            <option value="png">Static Image (PNG)</option>
            <option value="gif">Animated Video (GIF)</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="prompt">Magic Prompt</label>
          <textarea
            id="prompt"
            className="form-control"
            style={{ minHeight: '120px' }}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Grand Theatre Opening on Diwali, 20% Off Per Ticket. We are selling movie tickets."
            maxLength={500}
            required
            disabled={isLoading}
          ></textarea>
        </div>

        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }} disabled={isLoading || !prompt.trim()}>
          {isLoading ? (
            <>
              <span className="loader"></span>
              Analyzing & Rendering...
            </>
          ) : (
            'Generate Premium Banner'
          )}
        </button>
      </form>
    </div>
  );
};

export default AIBannerForm;
