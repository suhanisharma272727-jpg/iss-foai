import { useState, useEffect, useCallback, useRef } from 'react';
import { haversineDistance, calculateSpeed, reverseGeocode } from '../utils';

export function useISS() {
  const [position, setPosition] = useState(null);
  const [speed, setSpeed] = useState(0);
  const [trajectory, setTrajectory] = useState([]);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [locationName, setLocationName] = useState('Calculating...');
  const [astronauts, setAstronauts] = useState({ number: 0, people: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const prevPos = useRef(null);
  const prevTime = useRef(null);

  const fetchPosition = useCallback(async () => {
    try {
      const res = await fetch('http://api.open-notify.org/iss-now.json');
      if (!res.ok) throw new Error('Failed to fetch ISS position');
      const data = await res.json();
      const lat = parseFloat(data.iss_position.latitude);
      const lon = parseFloat(data.iss_position.longitude);
      const now = data.timestamp * 1000;

      setPosition({ lat, lon });

      // Calculate speed
      if (prevPos.current && prevTime.current) {
        const dist = haversineDistance(
          prevPos.current.lat, prevPos.current.lon, lat, lon
        );
        const timeDiff = (now - prevTime.current) / 1000;
        const spd = calculateSpeed(dist, timeDiff);
        if (spd > 0 && spd < 40000) {
          setSpeed(Math.round(spd));
          setSpeedHistory(prev => {
            const updated = [...prev, { time: now, speed: Math.round(spd) }];
            return updated.slice(-30);
          });
        }
      }

      prevPos.current = { lat, lon };
      prevTime.current = now;

      // Update trajectory (last 15)
      setTrajectory(prev => {
        const updated = [...prev, [lat, lon]];
        return updated.slice(-15);
      });

      setLoading(false);
      setError(null);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const fetchAstronauts = useCallback(async () => {
    try {
      const res = await fetch('http://api.open-notify.org/astros.json');
      if (!res.ok) throw new Error('Failed to fetch astronauts');
      const data = await res.json();
      setAstronauts({ number: data.number, people: data.people || [] });
    } catch {
      // silently fail for astronauts
    }
  }, []);

  const updateLocation = useCallback(async (lat, lon) => {
    const name = await reverseGeocode(lat, lon);
    setLocationName(name);
  }, []);

  // Fetch position every 15 seconds
  useEffect(() => {
    fetchPosition();
    fetchAstronauts();
    const interval = setInterval(fetchPosition, 15000);
    return () => clearInterval(interval);
  }, [fetchPosition, fetchAstronauts]);

  // Update location name when position changes (throttled)
  useEffect(() => {
    if (position) {
      updateLocation(position.lat, position.lon);
    }
  }, [position, updateLocation]);

  return {
    position,
    speed,
    trajectory,
    speedHistory,
    locationName,
    astronauts,
    loading,
    error,
    refresh: fetchPosition,
  };
}
