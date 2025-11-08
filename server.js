const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = 5501;

// Your OMDB API key (keep this secure, don't commit to version control)
const API_KEY = '6fa846f5'; // Replace with your actual key

app.use(cors());
app.use(express.static(path.join(__dirname))); // Serve static files

// Proxy endpoint for movie search
app.get('/api/search', async (req, res) => {
    const query = req.query.q;
    if (!query) {
        return res.status(400).json({ error: 'Query parameter required' });
    }
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=movie&apikey=${API_KEY}`);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch movies' });
    }
});

// Proxy endpoint for movie details
app.get('/api/movie', async (req, res) => {
    const id = req.query.id;
    if (!id) {
        return res.status(400).json({ error: 'ID parameter required' });
    }
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}`);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch movie details' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
