const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    removeToken() {
        this.token = null;
        localStorage.removeItem('token');
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        
        const config = {
            ...options,
            headers: {
                ...this.getHeaders(),
                ...options.headers
            }
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Erreur API');
            }

            return data;
        } catch (error) {
            console.error('Erreur API:', error);
            throw error;
        }
    }

    // Auth
    async signup(userData) {
        return await this.request('/auth/signup', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async verifyOTP(otpData) {
        return await this.request('/auth/verify-otp', {
            method: 'POST',
            body: JSON.stringify(otpData)
        });
    }

    async login(credentials) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });

        if (data.success && data.data.token) {
            this.setToken(data.data.token);
        }

        return data;
    }

    async getProfile() {
        return await this.request('/auth/profile');
    }

    async updateProfile(profileData) {
        return await this.request('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }

    // Rides
    async publishRide(rideData) {
        return await this.request('/rides/publish', {
            method: 'POST',
            body: JSON.stringify(rideData)
        });
    }

    async searchRides(queryParams = {}) {
        const params = new URLSearchParams(queryParams).toString();
        return await this.request(`/rides/search?${params}`);
    }

    async getMyRides() {
        return await this.request('/rides/my-rides');
    }

    async getRideById(rideId) {
        return await this.request(`/rides/${rideId}`);
    }

    // Bookings
    async bookRide(bookingData) {
        return await this.request('/bookings/book', {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
    }

    async getMyBookings(type = '') {
        return await this.request(`/bookings/my-bookings${type ? `?type=${type}` : ''}`);
    }

    async confirmBooking(bookingId) {
        return await this.request(`/bookings/${bookingId}/confirm`, {
            method: 'PUT'
        });
    }

    async cancelBooking(bookingId) {
        return await this.request(`/bookings/${bookingId}/cancel`, {
            method: 'PUT'
        });
    }

    // Ratings
    async createRating(ratingData) {
        return await this.request('/ratings', {
            method: 'POST',
            body: JSON.stringify(ratingData)
        });
    }

    async getUserRatings(userId) {
        return await this.request(`/ratings/user/${userId}`);
    }
}

// Instance globale
const api = new ApiService();
window.api = api;