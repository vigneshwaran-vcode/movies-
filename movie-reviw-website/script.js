// ========== INITIAL DATA ==========

// Start with empty movies array - NO DEFAULT MOVIES
let movies = [];

// User ratings storage
let movieRatings = [];

// User activities tracking
let userActivities = [];

// Load from localStorage if exists
function loadFromStorage() {
    try {
        const storedMovies = localStorage.getItem('movies');
        if (storedMovies) {
            movies = JSON.parse(storedMovies);
            console.log('Loaded movies from localStorage:', movies.length);
        } else {
            movies = [];
            console.log('No movies in localStorage, starting empty');
        }
        
        const ratingsStored = localStorage.getItem('movieRatings');
        if (ratingsStored) {
            movieRatings = JSON.parse(ratingsStored);
        }
        
        const activitiesStored = localStorage.getItem('userActivities');
        if (activitiesStored) {
            userActivities = JSON.parse(activitiesStored);
        }
    } catch (e) {
        console.warn('Failed to load from localStorage', e);
        movies = [];
        movieRatings = [];
        userActivities = [];
    }
}

// Call this immediately
loadFromStorage();

// User credentials
let users = [
    {
        id: 1,
        name: "John User",
        email: "user@example.com",
        password: "user123",
        role: "user",
        joined: "2024-01-15",
        totalRatings: 0
    }
];

let admins = [
    {
        id: 1,
        name: "Admin User",
        email: "admin@example.com",
        password: "admin123",
        adminKey: "ADMIN2024",
        role: "admin",
        joined: "2024-01-01"
    }
];

let currentUser = null;

// ========== UTILITY FUNCTIONS ==========
function showNotification(message) {
    alert(message);
}

function saveMoviesToStorage() {
    try {
        localStorage.setItem('movies', JSON.stringify(movies));
        console.log('Saved movies to localStorage:', movies.length);
    } catch (e) {
        console.error('Failed to save movies', e);
        alert('Failed to save. The image might be too large. Try a smaller image (under 2MB).');
    }
}

function saveRatingsToStorage() {
    try {
        localStorage.setItem('movieRatings', JSON.stringify(movieRatings));
    } catch (e) {
        console.error('Failed to save ratings', e);
    }
}

function saveActivitiesToStorage() {
    try {
        localStorage.setItem('userActivities', JSON.stringify(userActivities));
    } catch (e) {
        console.error('Failed to save activities', e);
    }
}

// Track user activity
function trackActivity(userId, userName, action, details) {
    const activity = {
        id: Date.now() + Math.random(),
        userId: userId,
        userName: userName,
        action: action,
        details: details,
        timestamp: new Date().toISOString()
    };
    userActivities.unshift(activity);
    if (userActivities.length > 100) {
        userActivities = userActivities.slice(0, 100);
    }
    saveActivitiesToStorage();
}

// Calculate average rating for a movie
function getMovieAverageRating(movieId) {
    const movieRatingsList = movieRatings.filter(r => r.movieId === movieId);
    if (movieRatingsList.length === 0) return 0;
    const sum = movieRatingsList.reduce((total, r) => total + r.rating, 0);
    return (sum / movieRatingsList.length).toFixed(1);
}

// Get user rating for a movie
function getUserRating(movieId, userId) {
    if (!userId) return 0;
    const rating = movieRatings.find(r => r.movieId === movieId && r.userId === userId);
    return rating ? rating.rating : 0;
}

// ========== NAVIGATION ==========
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
}

document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ========== CHECK IF USER IS LOGGED IN ==========
function isUserLoggedIn() {
    return currentUser !== null && currentUser.role === 'user';
}

function isAdminLoggedIn() {
    return currentUser !== null && currentUser.role === 'admin';
}

// ========== STAR RATING SYSTEM ==========
function initializeStarRatings() {
    console.log('Initializing star ratings...');
    console.log('Current user:', currentUser);
    console.log('Is user logged in?', isUserLoggedIn());
    
    document.querySelectorAll('.movie-card').forEach(card => {
        const movieId = parseInt(card.dataset.id);
        const ratingContainer = card.querySelector('.star-rating');
        if (!ratingContainer) return;
        
        const stars = ratingContainer.querySelectorAll('.star');
        const ratingValue = ratingContainer.querySelector('.rating-value');
        
        // Get average rating
        const avgRating = parseFloat(getMovieAverageRating(movieId));
        const displayRating = avgRating > 0 ? avgRating : 0;
        
        // Get user's personal rating if logged in as user
        const userRating = isUserLoggedIn() ? getUserRating(movieId, currentUser.id) : 0;
        
        // Show user's rating if available, otherwise show average
        const activeRating = userRating > 0 ? userRating : displayRating;
        
        // Update rating display
        if (ratingValue) {
            ratingValue.textContent = `(${activeRating.toFixed(1)})`;
        }
        
        // Remove existing event listeners by cloning and replacing stars
        stars.forEach(star => {
            const newStar = star.cloneNode(true);
            star.parentNode.replaceChild(newStar, star);
        });
        
        // Get fresh references
        const newStars = ratingContainer.querySelectorAll('.star');
        
        // Set star colors
        newStars.forEach((star, index) => {
            if (index < activeRating) {
                star.style.color = '#ff6b6b';
                star.classList.add('active');
            } else {
                star.style.color = '#ffd700';
                star.classList.remove('active');
            }
        });
        
        // Add event listeners based on user status
        if (isUserLoggedIn()) {
            console.log('Adding rating handlers for logged-in user:', currentUser.name);
            
            newStars.forEach((star, index) => {
                // Hover effect
                star.addEventListener('mouseover', () => {
                    newStars.forEach((s, i) => {
                        s.style.color = i <= index ? '#ff6b6b' : '#ffd700';
                    });
                });
                
                // Mouseout - reset to current rating
                star.addEventListener('mouseout', () => {
                    const currentUserRating = getUserRating(movieId, currentUser.id);
                    const currentDisplay = currentUserRating > 0 ? currentUserRating : displayRating;
                    newStars.forEach((s, i) => {
                        s.style.color = i < currentDisplay ? '#ff6b6b' : '#ffd700';
                    });
                });
                
                // Click to rate
                star.addEventListener('click', () => {
                    const newRating = index + 1;
                    console.log(`User ${currentUser.name} rated movie ${movieId} with ${newRating} stars`);
                    
                    const existingRatingIndex = movieRatings.findIndex(r => 
                        r.movieId === movieId && r.userId === currentUser.id
                    );
                    
                    if (existingRatingIndex !== -1) {
                        movieRatings[existingRatingIndex].rating = newRating;
                        movieRatings[existingRatingIndex].date = new Date().toISOString();
                    } else {
                        const movie = movies.find(m => m.id === movieId);
                        movieRatings.push({
                            id: Date.now() + Math.random(),
                            movieId: movieId,
                            userId: currentUser.id,
                            userName: currentUser.name,
                            rating: newRating,
                            date: new Date().toISOString()
                        });
                        
                        const user = users.find(u => u.id === currentUser.id);
                        if (user) {
                            user.totalRatings = (user.totalRatings || 0) + 1;
                        }
                    }
                    
                    const movie = movies.find(m => m.id === movieId);
                    trackActivity(
                        currentUser.id, 
                        currentUser.name, 
                        'rated', 
                        `Rated movie "${movie?.title}" with ${newRating} stars`
                    );
                    
                    saveRatingsToStorage();
                    
                    const newAvgRating = getMovieAverageRating(movieId);
                    if (ratingValue) {
                        ratingValue.textContent = `(${newAvgRating})`;
                    }
                    
                    newStars.forEach((s, i) => {
                        s.style.color = i < newRating ? '#ff6b6b' : '#ffd700';
                    });
                    
                    showNotification(`You rated this movie ${newRating} stars!`);
                });
            });
        } else if (isAdminLoggedIn()) {
            newStars.forEach(star => {
                star.addEventListener('mouseover', () => {
                    showNotification('Admins cannot rate movies');
                });
            });
        } else {
            newStars.forEach(star => {
                star.addEventListener('mouseover', () => {
                    showNotification('Please login to rate movies');
                });
                star.addEventListener('click', () => {
                    showNotification('Please login to rate movies');
                });
            });
        }
    });
}

// ========== CARD CREATORS ==========
function createMovieCard(movie) {
    const avgRating = getMovieAverageRating(movie.id);
    const displayRating = avgRating > 0 ? avgRating : 0;
    const userRating = isUserLoggedIn() ? getUserRating(movie.id, currentUser.id) : 0;
    const activeRating = userRating > 0 ? userRating : displayRating;
    
    return `
        <div class="movie-card" data-genre="${movie.genre}" data-id="${movie.id}">
            <img src="${movie.image}" alt="${movie.title}" style="width: 100%; height: 350px; object-fit: cover;">
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>${movie.year} | ${movie.genre.toUpperCase()}</p>
                <div class="star-rating" data-movie-id="${movie.id}">
                    <i class="fas fa-star star"></i>
                    <i class="fas fa-star star"></i>
                    <i class="fas fa-star star"></i>
                    <i class="fas fa-star star"></i>
                    <i class="fas fa-star star"></i>
                    <span class="rating-value">(${activeRating.toFixed(1)})</span>
                </div>
                <p class="movie-description">${movie.description.substring(0, 100)}...</p>
            </div>
        </div>
    `;
}

function createTrailerCard(movie) {
    return `
        <div class="trailer-card">
            <iframe src="${movie.trailer}" allowfullscreen></iframe>
            <div class="trailer-info">
                <h3>${movie.title}</h3>
                <p>${movie.year}</p>
            </div>
        </div>
    `;
}

// ========== FILTER ==========
function filterMoviesByGenre(genre) {
    if (genre === 'all') return movies;
    return movies.filter(movie => movie.genre === genre);
}

// ========== LOAD CONTENT ==========
function loadMovies() {
    console.log('Loading movies... Current movies count:', movies.length);
    
    const moviesGrid = document.getElementById('movies-grid');
    const featuredGrid = document.getElementById('featured-movies-grid');
    const topRatedGrid = document.getElementById('top-rated-grid');
    
    if (moviesGrid) {
        if (movies.length === 0) {
            moviesGrid.innerHTML = '<p class="no-movies">No movies available. Please check back later.</p>';
        } else {
            moviesGrid.innerHTML = movies.map(createMovieCard).join('');
            setTimeout(initializeStarRatings, 100);
        }
    }
    
    if (featuredGrid) {
        if (movies.length === 0) {
            featuredGrid.innerHTML = '<p class="no-movies">No featured movies available.</p>';
        } else {
            const featured = movies.slice(0, 3);
            featuredGrid.innerHTML = featured.map(createMovieCard).join('');
            setTimeout(initializeStarRatings, 100);
        }
    }
    
    if (topRatedGrid) {
        if (movies.length === 0) {
            topRatedGrid.innerHTML = '<p class="no-movies">No movies to rate yet.</p>';
        } else {
            const moviesWithRatings = movies.map(movie => ({
                ...movie,
                avgRating: parseFloat(getMovieAverageRating(movie.id)) || 0
            }));
            const topRated = moviesWithRatings
                .sort((a, b) => b.avgRating - a.avgRating)
                .slice(0, 6);
            topRatedGrid.innerHTML = topRated.map(createMovieCard).join('');
            setTimeout(initializeStarRatings, 100);
        }
    }
}

function loadTrailers() {
    const trailersGrid = document.getElementById('trailers-grid');
    if (trailersGrid) {
        if (movies.length === 0) {
            trailersGrid.innerHTML = '<p class="no-movies">No trailers available.</p>';
        } else {
            trailersGrid.innerHTML = movies.map(createTrailerCard).join('');
        }
    }
}

// ========== GENRE FILTER ==========
document.querySelectorAll('.genre-filter .filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.genre-filter .filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        const genre = e.target.dataset.genre;
        const filteredMovies = filterMoviesByGenre(genre);
        
        const moviesGrid = document.getElementById('movies-grid');
        const featuredGrid = document.getElementById('featured-movies-grid');
        
        if (moviesGrid) {
            if (filteredMovies.length === 0) {
                moviesGrid.innerHTML = '<p class="no-movies">No movies found in this genre.</p>';
            } else {
                moviesGrid.innerHTML = filteredMovies.map(createMovieCard).join('');
                setTimeout(initializeStarRatings, 100);
            }
        }
        
        if (featuredGrid) {
            if (filteredMovies.length === 0) {
                featuredGrid.innerHTML = '<p class="no-movies">No featured movies available.</p>';
            } else {
                featuredGrid.innerHTML = filteredMovies.slice(0, 3).map(createMovieCard).join('');
                setTimeout(initializeStarRatings, 100);
            }
        }
    });
});

// ========== CONTACT FORM ==========
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thank you for your message!');
        contactForm.reset();
    });
}

// ========== MOVIE CLICK ==========
document.addEventListener('click', (e) => {
    const movieCard = e.target.closest('.movie-card');
    if (movieCard && !e.target.closest('.star')) {
        const movieId = movieCard.dataset.id;
        const movie = movies.find(m => m.id == movieId);
        if (movie) {
            const avgRating = getMovieAverageRating(movie.id);
            const userRating = isUserLoggedIn() ? getUserRating(movie.id, currentUser.id) : 0;
            const ratingText = avgRating > 0 ? avgRating : 'No ratings yet';
            const userRatingText = userRating > 0 ? userRating : 'Not rated';
            alert(`${movie.title}\nYear: ${movie.year}\nGenre: ${movie.genre}\nAverage Rating: ${ratingText}\nYour Rating: ${userRatingText}\n\n${movie.description}`);
        }
    }
});

// ========== AUTHENTICATION ==========
function checkAuthStatus() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        try {
            currentUser = JSON.parse(user);
            console.log('User logged in:', currentUser);
            updateNavForLoggedInUser();
            
            // Reload movies to update rating display with user context
            setTimeout(() => {
                loadMovies();
            }, 100);
        } catch (e) {
            console.error('Error parsing user:', e);
            localStorage.removeItem('currentUser');
        }
    } else {
        console.log('No user logged in');
        currentUser = null;
    }
    
    const path = window.location.pathname;
    if (path.includes('admin-dashboard.html') && (!currentUser || currentUser.role !== 'admin')) {
        window.location.href = 'login.html';
    }
    if (path.includes('user-dashboard.html') && (!currentUser || currentUser.role !== 'user')) {
        window.location.href = 'login.html';
    }
}

function updateNavForLoggedInUser() {
    const navMenu = document.querySelector('.nav-menu');
    if (!navMenu || !currentUser) return;
    
    const loginLink = navMenu.querySelector('a[href="login.html"]');
    if (loginLink) {
        loginLink.parentElement.remove();
    }
    
    const li = document.createElement('li');
    li.innerHTML = currentUser.role === 'admin' 
        ? `<a href="admin-dashboard.html"><i class="fas fa-shield-alt"></i> Admin</a>`
        : `<a href="user-dashboard.html"><i class="fas fa-user"></i> ${currentUser.name || 'Profile'}</a>`;
    navMenu.appendChild(li);
    
    const logoutLi = document.createElement('li');
    logoutLi.innerHTML = `<a href="#" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Logout</a>`;
    navMenu.appendChild(logoutLi);
}

window.logout = function() {
    if (currentUser) {
        trackActivity(currentUser.id, currentUser.name, 'logout', 'User logged out');
    }
    localStorage.removeItem('currentUser');
    currentUser = null;
    showNotification('Logged out successfully!');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
};

// ========== LOGIN FUNCTIONS ==========
window.showLogin = function(type) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.login-form').forEach(form => form.classList.remove('active'));
    
    if (type === 'user') {
        document.querySelector('.tab-btn').classList.add('active');
        document.getElementById('user-login').classList.add('active');
    } else {
        document.querySelectorAll('.tab-btn')[1].classList.add('active');
        document.getElementById('admin-login').classList.add('active');
    }
};

window.showRegister = function() {
    document.getElementById('registerModal').style.display = 'block';
};

window.closeModal = function() {
    document.getElementById('registerModal').style.display = 'none';
};

// ========== ADMIN FUNCTIONS ==========
window.showAdminTab = function(tab) {
    document.querySelectorAll('.admin-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.admin-tab-content').forEach(content => content.classList.remove('active'));
    
    if (tab === 'movies') {
        document.querySelectorAll('.admin-tabs .tab-btn')[0].classList.add('active');
        document.getElementById('admin-movies').classList.add('active');
    } else if (tab === 'users') {
        document.querySelectorAll('.admin-tabs .tab-btn')[1].classList.add('active');
        document.getElementById('admin-users').classList.add('active');
    } else {
        document.querySelectorAll('.admin-tabs .tab-btn')[2].classList.add('active');
        document.getElementById('admin-activities').classList.add('active');
    }
};

window.showAddMovieModal = function() {
    document.getElementById('movieModalTitle').textContent = 'Add New Movie';
    document.getElementById('movieForm').reset();
    document.getElementById('movie-id').value = '';
    document.getElementById('image-preview').style.display = 'none';
    document.getElementById('movie-image').value = '';
    document.getElementById('movieModal').style.display = 'block';
};

window.closeMovieModal = function() {
    document.getElementById('movieModal').style.display = 'none';
};

window.editMovie = function(id) {
    const movie = movies.find(m => m.id === id);
    if (movie) {
        document.getElementById('movieModalTitle').textContent = 'Edit Movie';
        document.getElementById('movie-id').value = movie.id;
        document.getElementById('movie-title').value = movie.title;
        document.getElementById('movie-genre').value = movie.genre;
        document.getElementById('movie-year').value = movie.year;
        document.getElementById('movie-trailer').value = movie.trailer;
        document.getElementById('movie-description').value = movie.description;
        
        if (movie.image && movie.image.startsWith('data:image')) {
            document.getElementById('image-preview').src = movie.image;
            document.getElementById('image-preview').style.display = 'block';
            document.getElementById('movie-image').value = movie.image;
        }
        
        document.getElementById('movieModal').style.display = 'block';
    }
};

window.deleteMovie = function(id) {
    if (confirm('Delete this movie?')) {
        const movie = movies.find(m => m.id === id);
        movies = movies.filter(m => m.id !== id);
        movieRatings = movieRatings.filter(r => r.movieId !== id);
        saveMoviesToStorage();
        saveRatingsToStorage();
        if (currentUser) {
            trackActivity(currentUser.id, currentUser.name, 'deleted', `Deleted movie: ${movie?.title}`);
        }
        if (window.location.pathname.includes('admin-dashboard.html')) {
            loadAdminDashboard();
        }
        loadMovies();
        loadTrailers();
    }
};

function loadAdminDashboard() {
    document.getElementById('total-movies').textContent = movies.length;
    document.getElementById('total-users').textContent = users.length;
    document.getElementById('total-ratings').textContent = movieRatings.length;
    
    const allRatings = movieRatings.map(r => r.rating);
    const avgRating = allRatings.length > 0 
        ? (allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(1)
        : 0;
    document.getElementById('avg-rating').textContent = avgRating;
    
    const moviesTbody = document.getElementById('movies-table-body');
    if (moviesTbody) {
        if (movies.length === 0) {
            moviesTbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No movies added yet. Click "Add Movie" to create one.</td></tr>';
        } else {
            moviesTbody.innerHTML = movies.map(movie => {
                const avgRating = getMovieAverageRating(movie.id);
                const ratingCount = movieRatings.filter(r => r.movieId === movie.id).length;
                return `
                <tr>
                    <td>${movie.id}</td>
                    <td>${movie.title}</td>
                    <td>${movie.genre}</td>
                    <td>${movie.year}</td>
                    <td>${avgRating > 0 ? avgRating : 'No ratings'}</td>
                    <td>${ratingCount}</td>
                    <td>
                        <button class="btn-edit" onclick="editMovie(${movie.id})">Edit</button>
                        <button class="btn-delete" onclick="deleteMovie(${movie.id})">Delete</button>
                    </td>
                </tr>
            `}).join('');
        }
    }
    
    const usersTbody = document.getElementById('users-table-body');
    if (usersTbody) {
        usersTbody.innerHTML = users.map(user => {
            const userRatingCount = movieRatings.filter(r => r.userId === user.id).length;
            return `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.role}</td>
                <td>${userRatingCount}</td>
                <td>${user.joined}</td>
                <td>
                    <button class="btn-edit" onclick="editUser(${user.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteUser(${user.id})">Delete</button>
                </td>
            </tr>
        `}).join('');
    }
    
    const activitiesTbody = document.getElementById('activities-table-body');
    if (activitiesTbody) {
        if (userActivities.length === 0) {
            activitiesTbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No user activities yet.</td></tr>';
        } else {
            activitiesTbody.innerHTML = userActivities.slice(0, 50).map(activity => `
                <tr>
                    <td>${new Date(activity.timestamp).toLocaleString()}</td>
                    <td>${activity.userName}</td>
                    <td>${activity.action}</td>
                    <td>${activity.details}</td>
                </tr>
            `).join('');
        }
    }
}

window.editUser = function(id) {
    const user = users.find(u => u.id === id);
    if (user) {
        const newName = prompt('Enter new name:', user.name);
        if (newName) user.name = newName;
        const newEmail = prompt('Enter new email:', user.email);
        if (newEmail) user.email = newEmail;
        loadAdminDashboard();
    }
};

window.deleteUser = function(id) {
    if (confirm('Delete this user? Their ratings will also be deleted.')) {
        const user = users.find(u => u.id === id);
        movieRatings = movieRatings.filter(r => r.userId !== id);
        users = users.filter(u => u.id !== id);
        saveRatingsToStorage();
        if (currentUser) {
            trackActivity(currentUser.id, currentUser.name, 'deleted', `Deleted user: ${user?.name}`);
        }
        loadAdminDashboard();
    }
};

// ========== USER PROFILE FUNCTIONS ==========
window.showProfileTab = function(tab) {
    document.querySelectorAll('.profile-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.profile-tab-content').forEach(content => content.classList.remove('active'));
    
    if (tab === 'ratings') {
        document.querySelectorAll('.profile-tabs .tab-btn')[0].classList.add('active');
        document.getElementById('profile-ratings').classList.add('active');
    } else {
        document.querySelectorAll('.profile-tabs .tab-btn')[1].classList.add('active');
        document.getElementById('profile-settings').classList.add('active');
    }
};

function loadUserProfile() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        document.getElementById('user-name').textContent = user.name || 'User';
        document.getElementById('user-email').textContent = user.email || '';
        document.getElementById('member-since').textContent = user.joined || '2024-01-15';
        
        const userRatings = movieRatings.filter(r => r.userId === user.id);
        document.getElementById('user-ratings-count').textContent = userRatings.length;
        
        const ratingsList = document.getElementById('user-ratings-list');
        if (ratingsList) {
            if (userRatings.length === 0) {
                ratingsList.innerHTML = '<p>You haven\'t rated any movies yet.</p>';
            } else {
                ratingsList.innerHTML = userRatings.map(rating => {
                    const movie = movies.find(m => m.id === rating.movieId);
                    return `
                        <div class="review-card">
                            <h4>${movie ? movie.title : 'Unknown Movie'}</h4>
                            <div class="star-rating" style="pointer-events: none;">
                                ${Array(5).fill().map((_, i) => 
                                    `<i class="fas fa-star ${i < rating.rating ? 'active' : ''}" style="color: ${i < rating.rating ? '#ff6b6b' : '#ffd700'};"></i>`
                                ).join('')}
                                <span>${rating.rating}.0</span>
                            </div>
                            <p>Rated on: ${new Date(rating.date).toLocaleDateString()}</p>
                        </div>
                    `;
                }).join('');
            }
        }
        
        document.getElementById('settings-name').value = user.name || '';
        document.getElementById('settings-email').value = user.email || '';
    }
}

// ========== IMAGE UPLOAD HANDLER ==========
document.addEventListener('DOMContentLoaded', function() {
    const imageUpload = document.getElementById('movie-image-upload');
    if (imageUpload) {
        imageUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                if (!file.type.startsWith('image/')) {
                    alert('Please select an image file');
                    this.value = '';
                    return;
                }
                
                if (file.size > 2 * 1024 * 1024) {
                    alert('Image too large. Please select an image under 2MB.');
                    this.value = '';
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = function(e) {
                    const preview = document.getElementById('image-preview');
                    preview.src = e.target.result;
                    preview.style.display = 'block';
                    document.getElementById('movie-image').value = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM ready - initializing...');
    
    // Ensure movies are loaded from storage
    loadFromStorage();
    
    // Check authentication first
    checkAuthStatus();
    
    // Then load content
    setTimeout(() => {
        loadMovies();
        loadTrailers();
    }, 200);
    
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-menu a').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
    
    const userLoginForm = document.getElementById('userLoginForm');
    if (userLoginForm) {
        userLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('user-email').value;
            const password = document.getElementById('user-password').value;
            
            const user = users.find(u => u.email === email && u.password === password);
            
            if (user) {
                currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                trackActivity(user.id, user.name, 'login', 'User logged in');
                showNotification('Login successful!');
                
                if (user.role === 'admin') {
                    window.location.href = 'admin-dashboard.html';
                } else {
                    window.location.href = 'index.html';
                }
            } else {
                showNotification('Invalid email or password!');
            }
        });
    }
    
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('admin-email').value;
            const password = document.getElementById('admin-password').value;
            const key = document.getElementById('admin-key').value;
            
            const admin = admins.find(a => a.email === email && a.password === password && a.adminKey === key);
            
            if (admin) {
                currentUser = admin;
                localStorage.setItem('currentUser', JSON.stringify(admin));
                trackActivity(admin.id, admin.name, 'login', 'Admin logged in');
                showNotification('Admin login successful!');
                window.location.href = 'admin-dashboard.html';
            } else {
                showNotification('Invalid admin credentials!');
            }
        });
    }
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;
            
            if (password !== confirmPassword) {
                showNotification('Passwords do not match!');
                return;
            }
            
            if (users.some(u => u.email === email)) {
                showNotification('Email already registered!');
                return;
            }
            
            const newUser = {
                id: users.length + 1,
                name: name,
                email: email,
                password: password,
                role: 'user',
                joined: new Date().toISOString().split('T')[0],
                totalRatings: 0
            };
            
            users.push(newUser);
            showNotification('Registration successful! Please login.');
            closeModal();
            registerForm.reset();
        });
    }
    
    const movieForm = document.getElementById('movieForm');
    if (movieForm) {
        movieForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const movieId = document.getElementById('movie-id').value;
            const imageValue = document.getElementById('movie-image').value;
            const defaultImage = 'https://placehold.co/300x450/667eea/white?text=' + 
                encodeURIComponent(document.getElementById('movie-title').value);
            
            const movieData = {
                id: movieId ? parseInt(movieId) : Date.now(),
                title: document.getElementById('movie-title').value,
                genre: document.getElementById('movie-genre').value,
                year: parseInt(document.getElementById('movie-year').value),
                image: imageValue || defaultImage,
                trailer: document.getElementById('movie-trailer').value,
                description: document.getElementById('movie-description').value
            };
            
            if (movieId) {
                const index = movies.findIndex(m => m.id == movieId);
                if (index !== -1) {
                    movies[index] = movieData;
                    if (currentUser) {
                        trackActivity(currentUser.id, currentUser.name, 'edited', `Edited movie: ${movieData.title}`);
                    }
                }
            } else {
                movies.push(movieData);
                if (currentUser) {
                    trackActivity(currentUser.id, currentUser.name, 'added', `Added new movie: ${movieData.title}`);
                }
            }
            
            saveMoviesToStorage();
            closeMovieModal();
            
            if (window.location.pathname.includes('admin-dashboard.html')) {
                loadAdminDashboard();
            }
            
            loadMovies();
            loadTrailers();
            alert('Movie saved successfully!');
        });
    }
    
    const settingsForm = document.getElementById('settingsForm');
    if (settingsForm) {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (user) {
            document.getElementById('settings-name').value = user.name || '';
            document.getElementById('settings-email').value = user.email || '';
        }
        
        settingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const newPassword = document.getElementById('settings-new-password').value;
            const confirmPassword = document.getElementById('settings-confirm-password').value;
            
            if (newPassword && newPassword !== confirmPassword) {
                showNotification('New passwords do not match!');
                return;
            }
            
            const user = JSON.parse(localStorage.getItem('currentUser'));
            if (user) {
                user.name = document.getElementById('settings-name').value;
                user.email = document.getElementById('settings-email').value;
                if (newPassword) {
                    user.password = newPassword;
                }
                
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                const index = users.findIndex(u => u.id === user.id);
                if (index !== -1) {
                    users[index] = user;
                }
                
                trackActivity(user.id, user.name, 'updated', 'Updated profile settings');
                showNotification('Settings updated successfully!');
            }
        });
    }
    
    if (window.location.pathname.includes('admin-dashboard.html')) {
        loadAdminDashboard();
    }
    
    if (window.location.pathname.includes('user-dashboard.html')) {
        loadUserProfile();
    }
});