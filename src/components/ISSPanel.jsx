import ISSMap from './ISSMap';

export default function ISSPanel({ iss }) {
  const {
    position, speed, trajectory, locationName,
    astronauts, loading, error, refresh
  } = iss;

  const isInitialLoading = loading && !position;

  return (
    <div>
      {error && (
        <div className="error-box" style={{ padding: '10px', marginBottom: '15px', borderRadius: '8px', background: 'rgba(242, 85, 85, 0.1)', border: '1px solid var(--red)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--red)' }}>⚠️ {error}</p>
        </div>
      )}

      {/* Stats Row */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Latitude</div>
          <div className={`stat-value ${isInitialLoading ? 'skeleton' : ''}`} style={{ minWidth: '80px', height: isInitialLoading ? '1.8rem' : 'auto' }}>
            {position?.lat?.toFixed(4) || (isInitialLoading ? '' : '—')}
          </div>
          <div className="stat-change up">📍 Real-time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Longitude</div>
          <div className={`stat-value ${isInitialLoading ? 'skeleton' : ''}`} style={{ minWidth: '80px', height: isInitialLoading ? '1.8rem' : 'auto' }}>
            {position?.lon?.toFixed(4) || (isInitialLoading ? '' : '—')}
          </div>
          <div className="stat-change up">📍 Real-time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Current Speed</div>
          <div className={`stat-value accent ${isInitialLoading ? 'skeleton' : ''}`} style={{ minWidth: '120px', height: isInitialLoading ? '1.8rem' : 'auto' }}>
            {speed ? `${speed.toLocaleString()} ` : (isInitialLoading ? '' : '— ')}
            {!isInitialLoading && speed > 0 && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>km/h</span>}
          </div>
          <div className="stat-change up">↗ Orbiting</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Astronauts</div>
          <div className={`stat-value green ${isInitialLoading ? 'skeleton' : ''}`} style={{ minWidth: '40px', height: isInitialLoading ? '1.8rem' : 'auto' }}>
            {astronauts.number || (isInitialLoading ? '' : '0')}
          </div>
          <div className="stat-change">on board</div>
        </div>
      </div>

      {/* Map + Info */}
      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">🛰️ Global ISS Tracking</div>
              <div className="card-subtitle">Live position and trajectory path</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={refresh}>↻ Sync</button>
          </div>
          <div className="map-wrapper">
            <ISSMap position={position} trajectory={trajectory} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Location Card */}
          <div className="card">
            <div className="card-title">📍 Current Ground Position</div>
            <div className="card-inner" style={{ marginTop: 12 }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', lineHeight: 1.6 }}>
                {locationName}
              </p>
            </div>
          </div>

          {/* Astronauts Card */}
          <div className="card" style={{ flex: 1 }}>
            <div className="card-header">
              <div>
                <div className="card-title">👨‍🚀 Crew Members</div>
                <div className="card-subtitle">Latest update from OpenNotify</div>
              </div>
            </div>
            <div className="astro-grid">
              {astronauts.people.map((p, i) => (
                <span key={i} className="astro-chip">
                  {p.name}
                  <span className="craft">{p.craft}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
