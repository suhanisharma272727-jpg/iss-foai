import { useState, useCallback } from 'react';
import { setWithExpiry, getWithExpiry } from '../utils';

const API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

const CATEGORIES = ['technology', 'science'];

export function useNews() {
  const [articles, setArticles] = useState({ technology: [], science: [] });
  const [loading, setLoading] = useState({});
  const [error, setError] = useState(null);

  const fetchCategory = useCallback(async (category) => {
    const cacheKey = `news_${category}`;
    const cached = getWithExpiry(cacheKey);
    if (cached) {
      setArticles(prev => ({ ...prev, [category]: cached }));
      return;
    }

    setLoading(prev => ({ ...prev, [category]: true }));
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    
    try {
      const isProd = import.meta.env.PROD;
      const url = isProd 
        ? `/api/news?category=${category}`
        : `https://newsapi.org/v2/top-headlines?category=${category}&country=us&pageSize=5&apiKey=${API_KEY}`;
      
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      
      if (!res.ok) throw new Error(`News API error: ${res.status}`);
      const data = await res.json();
      const items = (data.articles || []).map(a => ({
        title: a.title,
        source: a.source?.name || 'Unknown',
        author: a.author || 'Unknown',
        date: a.publishedAt,
        image: a.urlToImage || null,
        description: a.description || 'No description available.',
        url: a.url,
        category,
      }));
      setWithExpiry(cacheKey, items, CACHE_TTL);
      setArticles(prev => ({ ...prev, [category]: items }));
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(prev => ({ ...prev, [category]: false }));
    }
  }, []);

  const fetchAll = useCallback(async () => {
    await Promise.all(CATEGORIES.map(c => fetchCategory(c)));
  }, [fetchCategory]);

  const allArticles = [...(articles.technology || []), ...(articles.science || [])];

  return {
    articles,
    allArticles,
    loading,
    error,
    fetchAll,
    fetchCategory,
    categories: CATEGORIES,
  };
}
