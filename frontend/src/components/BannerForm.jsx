import React, { useState } from 'react';

const sizes = [
  { value: '1080x1080', label: '1080x1080 (Square / Instagram)' },
  { value: '1200x628', label: '1200x628 (Landscape / Facebook)' }
];

const BannerForm = ({ onGenerate, isLoading }) => {
  const [occasion, setOccasion] = useState('Diwali Celebration');
  const [message, setMessage] = useState('');
  const [subHeadline, setSubHeadline] = useState('');
  const [size, setSize] = useState('1080x1080');
  const [format, setFormat] = useState('png');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || !occasion.trim()) return;
    onGenerate({ occasion, message, subHeadline, size, format });
  };

  return (
    <div className="glass-panel">
      <h2 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Create Premium Banner</h2>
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
          <label htmlFor="occasion">Theme / Event (Keywords auto-select graphics)</label>
          <input
            id="occasion"
            type="text"
            className="form-control"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            placeholder="e.g. Diwali Celebration Banner"
            required
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="message">Main Headline</label>
          <textarea
            id="message"
            className="form-control"
            style={{ minHeight: '80px' }}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. Happy Diwali - Celebrate with light!"
            maxLength={100}
            required
            disabled={isLoading}
          ></textarea>
        </div>

        <div className="form-group">
          <label htmlFor="subHeadline">Sub-Headline (Optional)</label>
          <input
            id="subHeadline"
            type="text"
            className="form-control"
            value={subHeadline}
            onChange={(e) => setSubHeadline(e.target.value)}
            placeholder="e.g. Up to 50% Off Site-wide"
            disabled={isLoading}
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }} disabled={isLoading || !message.trim() || !occasion.trim()}>
          {isLoading ? (
            <>
              <span className="loader"></span>
              Rendering...
            </>
          ) : (
            'Generate Premium Banner'
          )}
        </button>
      </form>
    </div>
  );
};

export default BannerForm;
