class AuthGuard {
    static checkAuth() {
        const token = localStorage.getItem('token');
        const currentPage = window.location.pathname.split('/').pop();
        
        // Pages publiques (accessibles sans connexion)
        const publicPages = ['index.html', 'login.html', 'signup.html', 'verify-otp.html'];
        
        // Pages protégées (nécessitent une connexion)
        const protectedPages = [
            'publish.html', 'search.html', 'bookings.html', 
            'profile.html', 'booking.html', 'mes-reservations.html'
        ];
        
        // Si l'utilisateur est sur une page protégée sans token
        if (protectedPages.includes(currentPage) && !token) {
            window.location.href = 'login.html';
            return false;
        }
        
        // Si l'utilisateur est connecté et essaie d'accéder à login/signup
        if (token && (currentPage === 'login.html' || currentPage === 'signup.html')) {
            window.location.href = 'index.html';
            return false;
        }
        
        return true;
    }
    
    static async validateToken() {
        const token = localStorage.getItem('token');
        
        if (!token) return false;
        
        try {
            const response = await fetch('http://localhost:5000/api/auth/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            return response.ok;
        } catch (error) {
            return false;
        }
    }
    
    static logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
        window.location.href = 'login.html';
    }
}

// Vérifier l'authentification au chargement de chaque page
document.addEventListener('DOMContentLoaded', () => {
    AuthGuard.checkAuth();
    
    // Afficher/masquer les éléments selon l'état de connexion
    const token = localStorage.getItem('token');
    const loginLinks = document.querySelectorAll('.login-link');
    const logoutLinks = document.querySelectorAll('.logout-link');
    const userInfo = document.querySelector('.user-info');
    
    if (token) {
        loginLinks.forEach(link => link.style.display = 'none');
        logoutLinks.forEach(link => link.style.display = 'block');
        
        // Charger les infos utilisateur
        if (userInfo) {
            api.getProfile()
                .then(response => {
                    if (response.success) {
                        userInfo.textContent = `Bonjour, ${response.data.prenom}`;
                        localStorage.setItem('userData', JSON.stringify(response.data));
                    }
                })
                .catch(() => {
                    userInfo.textContent = 'Utilisateur';
                });
        }
    } else {
        loginLinks.forEach(link => link.style.display = 'block');
        logoutLinks.forEach(link => link.style.display = 'none');
    }
    
    // Gestion du bouton déconnexion
    document.querySelectorAll('.logout-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            AuthGuard.logout();
        });
    });
});