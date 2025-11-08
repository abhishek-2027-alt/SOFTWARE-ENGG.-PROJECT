const API_KEY = '6fa846f5 '; 
const searchInput = document.getElementById('movie-search');
const searchBtn = document.getElementById('search-btn');
const searchSuggestions = document.getElementById('search-suggestions');
const tabs = document.querySelectorAll('.tab');
const genreSections = document.querySelectorAll('.genre-section');
const searchResultsSection = document.getElementById('search-results-section');
const actionGrid = document.getElementById('action-grid');
const comedyGrid = document.getElementById('comedy-grid');
const horrorGrid = document.getElementById('horror-grid');
const sciFiGrid = document.getElementById('sci-fi-grid');
const searchResultsContainer = document.getElementById('search-results-container');
const movieDetailsSection = document.getElementById('movie-details-section');
const moviePoster = document.getElementById('movie-poster');
const movieTitle = document.getElementById('movie-title');
const movieYear = document.getElementById('movie-year');
const moviePlot = document.getElementById('movie-plot');
const imdbLink = document.getElementById('imdb-link');
const starRatingContainer = document.getElementById('star-rating');
const reviewForm = document.getElementById('review-form');
const movieReviewTextarea = document.getElementById('movie-review');
const savedReviewsList = document.getElementById('saved-reviews-list');
const messageContainer = document.getElementById('message-container');
const loadingSpinner = document.getElementById('loading-spinner');

let currentMovieID = null;
let currentRating = 0;


const showSection = (section) => {
    genreSections.forEach(sec => sec.classList.add('hidden'));
    searchResultsSection.classList.add('hidden');
    movieDetailsSection.classList.add('hidden');
    section.classList.remove('hidden');
};

const showLoading = (show) => {
    loadingSpinner.classList.toggle('hidden', !show);
};


const fetchMovie = async (query, byID = false) => {
    showLoading(true);
    messageContainer.textContent = '';
    const url = byID ? `https://www.omdbapi.com/?i=${query}&apikey=${API_KEY}` : `https://www.omdbapi.com/?t=${encodeURIComponent(query)}&apikey=${API_KEY}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        showLoading(false);
        return data;
    } catch (error) {
        console.error('Error fetching movie data:', error);
        showLoading(false);
        messageContainer.textContent = 'Error fetching movie data. Please try again.';
        return null;
    }
};


const fetchMoviesList = async (query) => {
    showLoading(true);
    messageContainer.textContent = '';
    const url = `https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=movie&apikey=${API_KEY}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        showLoading(false);
        if (data.Response === 'True') {
            return data.Search;
        } else {
            return [];
        }
    } catch (error) {
        showLoading(false);
        messageContainer.textContent = 'Error fetching movie list.';
        return [];
    }
};


const renderMovieCards = (movies, container) => {
    container.innerHTML = '';
    if (movies.length > 0) {
        movies.forEach(movie => {
            const card = document.createElement('div');
            card.classList.add('movie-card');
            card.dataset.imdbID = movie.imdbID;

            const poster = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/200x300.png?text=No+Image';
            
            card.innerHTML = `
                <img src="${poster}" alt="${movie.Title} Poster">
                <h4>${movie.Title} (${movie.Year})</h4>
            `;
            card.addEventListener('click', () => {
                displayMovieDetails(movie.imdbID);
            });
            container.appendChild(card);
        });
    } else {
        container.innerHTML = '<p>No movies found.</p>';
    }
};


const displayMovieDetails = async (id) => {
    showLoading(true);
    const movie = await fetchMovie(id, true);
    if (movie && movie.Response === 'True') {
        currentMovieID = movie.imdbID;
        showSection(movieDetailsSection);
        
        moviePoster.src = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/250x375.png?text=No+Image';
        movieTitle.textContent = movie.Title;
        movieYear.textContent = `(${movie.Year})`;
        moviePlot.textContent = movie.Plot;
        imdbLink.href = `https://www.imdb.com/title/${movie.imdbID}/`;

        loadReviews(currentMovieID);
        resetStarRating();
    } else {
        genreSections[0].classList.remove('hidden');
        tabs[0].classList.add('active');
        messageContainer.textContent = 'Movie details not found.';
    }
};


const searchMovies = async () => {
    const query = searchInput.value.trim();
    if (query.length > 2) {
        const movies = await fetchMoviesList(query);
        renderMovieCards(movies, searchResultsContainer);
        showSection(searchResultsSection);
    }
};

searchInput.addEventListener('input', async () => {
    const query = searchInput.value.trim();
    searchSuggestions.innerHTML = '';
    if (query.length > 2) {
        const movies = await fetchMoviesList(query);
        if (movies.length > 0) {
            movies.forEach(movie => {
                const suggestionItem = document.createElement('div');
                suggestionItem.classList.add('suggestion-item');
                suggestionItem.textContent = `${movie.Title} (${movie.Year})`;
                suggestionItem.addEventListener('click', () => {
                    searchInput.value = movie.Title;
                    searchSuggestions.innerHTML = '';
                    displayMovieDetails(movie.imdbID);
                });
                searchSuggestions.appendChild(suggestionItem);
            });
        }
    }
    searchSuggestions.classList.toggle('hidden', searchSuggestions.innerHTML === '');
});

searchBtn.addEventListener('click', searchMovies);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchMovies();
    }
});


const stars = starRatingContainer.querySelectorAll('.fa-star');
stars.forEach(star => {
    star.addEventListener('click', () => {
        currentRating = parseInt(star.dataset.rating);
        updateStarRating();
    });
    star.addEventListener('mouseover', () => {
        stars.forEach(s => {
            const rating = parseInt(s.dataset.rating);
            s.classList.toggle('fas', rating <= star.dataset.rating);
            s.classList.toggle('far', rating > star.dataset.rating);
        });
    });
    star.addEventListener('mouseout', () => {
        updateStarRating();
    });
});

const updateStarRating = () => {
    stars.forEach(star => {
        const rating = parseInt(star.dataset.rating);
        star.classList.toggle('fas', rating <= currentRating);
        star.classList.toggle('far', rating > currentRating);
    });
};

const resetStarRating = () => {
    currentRating = 0;
    updateStarRating();
};


const saveReview = (id, rating, review) => {
    const reviews = JSON.parse(localStorage.getItem('movieReviews')) || {};
    if (!reviews[id]) {
        reviews[id] = [];
    }
    reviews[id].unshift({ rating, review, timestamp: new Date().toLocaleString() });
    localStorage.setItem('movieReviews', JSON.stringify(reviews));
};

const loadReviews = (id) => {
    const reviews = JSON.parse(localStorage.getItem('movieReviews')) || {};
    const movieReviews = reviews[id] || [];
    
    savedReviewsList.innerHTML = '';
    
    if (movieReviews.length > 0) {
        movieReviews.forEach(r => {
            const listItem = document.createElement('li');
            const starsHTML = '<span class="star-rating">' + '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating) + '</span>';
            listItem.innerHTML = `
                <p><strong>${r.rating} Stars</strong> ${starsHTML}</p>
                <p>${r.review}</p>
                <small>(${r.timestamp})</small>
            `;
            savedReviewsList.appendChild(listItem);
        });
    } else {
        const noReviewsItem = document.createElement('li');
        noReviewsItem.textContent = 'No reviews yet. Be the first!';
        savedReviewsList.appendChild(noReviewsItem);
    }
};

reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (currentMovieID && movieReviewTextarea.value.trim() && currentRating > 0) {
        saveReview(currentMovieID, currentRating, movieReviewTextarea.value.trim());
        loadReviews(currentMovieID);
        movieReviewTextarea.value = '';
        resetStarRating();
    } else {
        alert('Please provide a rating and a review.');
    }
});


const loadGenres = async () => {
    const genres = [
        { name: 'action', query: 'action', grid: actionGrid },
        { name: 'comedy', query: 'comedy', grid: comedyGrid },
        { name: 'horror', query: 'horror', grid: horrorGrid },
        { name: 'sci-fi', query: 'sci-fi', grid: sciFiGrid }
    ];

    for (const genre of genres) {
        let allMovies = [];
        const seenIds = new Set();
        for (let page = 1; page <= 3; page++) {
            const url = `https://www.omdbapi.com/?s=${encodeURIComponent(genre.query)}&type=movie&apikey=${API_KEY}&page=${page}`;
            try {
                const response = await fetch(url);
                const data = await response.json();
                if (data.Response === 'True') {
                    data.Search.forEach(movie => {
                        if (!seenIds.has(movie.imdbID)) {
                            seenIds.add(movie.imdbID);
                            allMovies.push(movie);
                        }
                    });
                }
            } catch (error) {
                console.error(`Error fetching page ${page} for ${genre.name}:`, error);
            }
        }
        renderMovieCards(allMovies.slice(0, 20), genre.grid); // Limit to 20 to avoid overload
    }
};

document.addEventListener('DOMContentLoaded', () => {
    loadGenres();
});
