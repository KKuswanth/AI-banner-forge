import React, { useState } from 'react';
import axios from 'axios';
import BannerForm from './components/BannerForm';
import AIBannerForm from './components/AIBannerForm';
import BannerPreview from './components/BannerPreview';
import './index.css';

function App() {
  const [bannerUrl, setBannerUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('ai'); // 'ai' or 'manual'

  const handleGenerate = async (data, isAi = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const endpoint = isAi 
        ? 'http://localhost:5000/api/banners/generate-from-prompt' 
        : 'http://localhost:5000/api/banners/generate';
      
      const response = await axios.post(endpoint, data);
      setBannerUrl(response.data.imageUrl);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to generate banner. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>AI Banner Forge</h1>
        <p>Instantly generate professional, premium banners and tiles.</p>
      </header>
      
      {error && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.5)', textAlign: 'center', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', gap: '1rem' }}>
        <button 
          className={`btn ${activeTab === 'ai' ? 'btn-primary' : ''}`}
          style={activeTab !== 'ai' ? { background: 'transparent', border: '1px solid #475569' } : {}}
          onClick={() => setActiveTab('ai')}
        >
          ✨ Magic Prompt
        </button>
        <button 
          className={`btn ${activeTab === 'manual' ? 'btn-primary' : ''}`}
          style={activeTab !== 'manual' ? { background: 'transparent', border: '1px solid #475569' } : {}}
          onClick={() => setActiveTab('manual')}
        >
          ✍️ Manual Fields
        </button>
      </div>

      <main className="main-content">
        {activeTab === 'ai' ? (
          <AIBannerForm onGenerate={handleGenerate} isLoading={isLoading} />
        ) : (
          <BannerForm onGenerate={(data) => handleGenerate(data, false)} isLoading={isLoading} />
        )}
        <BannerPreview bannerUrl={bannerUrl} />
      </main>
    </div>
  );
}

export default App;
