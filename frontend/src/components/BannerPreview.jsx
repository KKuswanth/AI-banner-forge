import React from 'react';

const BannerPreview = ({ bannerUrl }) => {
  const handleDownload = () => {
    if (!bannerUrl) return;
    const isGif = bannerUrl.startsWith('data:image/gif');
    const ext = isGif ? 'gif' : 'png';
    const link = document.createElement('a');
    link.href = bannerUrl;
    link.download = `banner_${Date.now()}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Your AI Preview</h2>
      <div className="preview-container">
        {bannerUrl ? (
          <>
            <img src={bannerUrl} alt="Generated Banner" className="preview-image" />
            <button className="btn btn-secondary" onClick={handleDownload} style={{ marginTop: 'auto' }}>
              Download Banner
            </button>
          </>
        ) : (
          <div className="preview-placeholder">
            <span>Your banner will appear here.</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default BannerPreview;
