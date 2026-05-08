export default async function handler(req, res) {
  const { category = 'technology' } = req.query;
  const API_KEY = process.env.VITE_NEWS_API_KEY;

  if (!API_KEY) {
    return res.status(500).json({ error: 'News API key not configured' });
  }

  try {
    const response = await fetch(
      `https://newsapi.org/v2/top-headlines?category=${category}&country=us&pageSize=10&apiKey=${API_KEY}`
    );
    
    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to fetch news' });
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
