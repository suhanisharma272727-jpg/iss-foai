import { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useISS } from './hooks/useISS';
import { useNews } from './hooks/useNews';
import ISSPanel from './components/ISSPanel';
import NewsPanel from './components/NewsPanel';
import ChartsPanel from './components/ChartsPanel';
import Chatbot from './components/Chatbot';

const TABS = [
  { id: 'iss', icon: '🛰️', label: 'ISS Tracker' },
  { id: 'news', icon: '📰', label: 'News' },
  { id: 'charts', icon: '📊', label: 'Charts' },
];

function formatToday() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState('iss');

  const iss = useISS();
  const news = useNews();

  useEffect(() => {
    if (iss.position && iss.trajectory.length > 1) {
      toast.info(`ISS updated: ${iss.position.lat.toFixed(2)}, ${iss.position.lon.toFixed(2)}`, {
        autoClose: 2000, hideProgressBar: true, position: 'bottom-left',
      });
    }
  }, [iss.trajectory.length]);

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">🌍</div>
        <nav className="sidebar-nav">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`sidebar-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              title={tab.label}
              id={`nav-${tab.id}`}
            >
              {tab.icon}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Area */}
      <div className="main-area">
        {/* Top Bar */}
        <header className="topbar">
          <div className="topbar-title">
            {TABS.find(t => t.id === activeTab)?.icon}{' '}
            {TABS.find(t => t.id === activeTab)?.label}
          </div>

          <div className="topbar-search">
            <span className="topbar-search-icon">🔍</span>
            <input placeholder="Search dashboard..." id="global-search" />
          </div>

          <div className="topbar-right">
            <div className="topbar-date">
              📅 {formatToday()}
            </div>
            <div className="topbar-avatar">H</div>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          {activeTab === 'iss' && <ISSPanel iss={iss} />}
          {activeTab === 'news' && <NewsPanel news={news} />}
          {activeTab === 'charts' && (
            <ChartsPanel
              speedHistory={iss.speedHistory}
              articles={news.allArticles}
              onCategoryClick={(cat) => {
                setActiveTab('news');
                toast.info(`Filtered to: ${cat}`);
              }}
            />
          )}
        </main>
      </div>

      <Chatbot
        issData={{
          position: iss.position,
          speed: iss.speed,
          speedHistory: iss.speedHistory,
          locationName: iss.locationName,
          trajectory: iss.trajectory,
          astronauts: iss.astronauts,
        }}
        newsArticles={news.allArticles}
      />

      <ToastContainer theme="dark" toastStyle={{ fontSize: '0.8rem' }} />
    </div>
  );
}
