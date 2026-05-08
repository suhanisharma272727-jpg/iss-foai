import { useState, useEffect, useRef } from 'react';

const AI_TOKEN = import.meta.env.VITE_AI_TOKEN;
const MAX_MESSAGES = 30;
const STORAGE_KEY = 'chat_history';

function buildContext(issData, newsData) {
  const lines = ['You are an AI assistant for a live dashboard. Answer using the dashboard data below. You know about all charts and features on the dashboard.'];
  lines.push('\n=== ISS Data ===');
  if (issData.position) {
    lines.push(`ISS Latitude: ${issData.position.lat?.toFixed(4)}`);
    lines.push(`ISS Longitude: ${issData.position.lon?.toFixed(4)}`);
  }
  lines.push(`ISS Speed: ${issData.speed} km/h`);
  lines.push(`ISS Location: ${issData.locationName}`);
  lines.push(`Positions Tracked: ${issData.trajectory?.length || 0}`);
  if (issData.astronauts) {
    lines.push(`People in Space: ${issData.astronauts.number}`);
    issData.astronauts.people?.forEach(p => lines.push(`  - ${p.name} on ${p.craft}`));
  }

  // Speed history for chart context
  if (issData.speedHistory?.length > 0) {
    lines.push(`\n=== ISS Speed Chart (Line Graph) ===`);
    lines.push(`The dashboard has a line chart showing ISS speed over time.`);
    lines.push(`Data points recorded: ${issData.speedHistory.length}`);
    const speeds = issData.speedHistory.map(s => s.speed);
    lines.push(`Min speed: ${Math.min(...speeds)} km/h`);
    lines.push(`Max speed: ${Math.max(...speeds)} km/h`);
    lines.push(`Avg speed: ${Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length)} km/h`);
    lines.push(`Latest readings: ${speeds.slice(-5).join(', ')} km/h`);
  }

  lines.push('\n=== News Data ===');
  lines.push(`Total Articles: ${newsData.length}`);
  const cats = {};
  newsData.forEach(a => { cats[a.category] = (cats[a.category] || 0) + 1; });
  Object.entries(cats).forEach(([k, v]) => lines.push(`${k}: ${v} articles`));

  lines.push('\n=== News Distribution Chart (Doughnut/Pie) ===');
  lines.push('The dashboard has a doughnut chart showing article count per category.');
  Object.entries(cats).forEach(([k, v]) => lines.push(`  ${k}: ${v} articles`));

  newsData.slice(0, 6).forEach((a, i) => {
    lines.push(`\nArticle ${i + 1}: ${a.title}`);
    lines.push(`  Source: ${a.source}`);
    lines.push(`  Summary: ${a.description?.substring(0, 100)}`);
  });

  lines.push('\n=== Dashboard Features ===');
  lines.push('- ISS Tracker tab: Live map, position stats, astronauts list');
  lines.push('- News tab: Articles with search, sort, and category filters');
  lines.push('- Charts tab: ISS Speed line chart and News distribution doughnut chart');

  return lines.join('\n');
}

export default function Chatbot({ issData, newsArticles }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEnd = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)));
  }, [messages]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    try {
      const context = buildContext(issData, newsArticles);

      const isProd = import.meta.env.PROD;
      const url = isProd ? '/api/chat' : 'https://api.groq.com/openai/v1/chat/completions';
      const headers = {
        'Content-Type': 'application/json',
      };
      if (!isProd) {
        headers['Authorization'] = `Bearer ${AI_TOKEN}`;
      }

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: context },
            { role: 'user', content: text },
          ],
          max_tokens: 300,
          temperature: 0.3,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`AI error ${res.status}: ${errBody.substring(0, 100)}`);
      }

      const data = await res.json();
      const botText = data.choices?.[0]?.message?.content?.trim() || 'Sorry, I could not generate a response.';
      setMessages(prev => [...prev, { role: 'bot', content: botText }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', content: `Error: ${err.message}. Please try again.` }]);
    } finally {
      setTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen(!open)} id="chat-toggle" aria-label="Toggle chat">
        {open ? '✕' : '💬'}
      </button>

      {open && (
        <div className="chat-window">
          <div className="chat-header">
            <h3>🤖 Assistant</h3>
            <div className="chat-header-actions">
              <button className="btn-icon" onClick={clearChat} title="Clear" style={{ width: 28, height: 28, fontSize: '0.8rem', background: 'transparent', border: 'none', color: 'var(--text-muted)' }}>🗑️</button>
              <button className="btn-icon" onClick={() => setOpen(false)} title="Close" style={{ width: 28, height: 28, fontSize: '0.8rem', background: 'transparent', border: 'none', color: 'var(--text-muted)' }}>✕</button>
            </div>
          </div>

          <div className="chat-messages">
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 40, padding: '0 20px' }}>
                I can answer questions about the ISS and news articles on this dashboard.
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.role}`}>
                {msg.content}
              </div>
            ))}
            {typing && (
              <div className="typing-indicator">
                <span /><span /><span />
              </div>
            )}
            <div ref={messagesEnd} />
          </div>

          <div className="chat-input-area">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              id="chat-input"
            />
            <button className="chat-send" onClick={sendMessage} disabled={typing}>
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}
