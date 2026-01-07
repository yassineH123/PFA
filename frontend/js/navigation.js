// js/navigation.js - Navigation style BlaBlaCar
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('header nav, #mainNav');
  if (!nav) return;

  const token = localStorage.getItem('token');

  if (token) {
    // Utilisateur connecté → menu professionnel
    nav.innerHTML = `
      <a href="publish.html" class="btn-primary" style="padding: 8px 20px;">
        <i class="fas fa-plus-circle"></i> Publier un trajet
      </a>
      <a href="search.html"><i class="fas fa-search"></i> Rechercher</a>
      <a href="bookings.html"><i class="fas fa-ticket-alt"></i> Mes réservations</a>
      <a href="profile.html"><i class="fas fa-user"></i> Mon profil</a>
      <a href="#" id="logout" style="color: var(--danger);">
        <i class="fas fa-sign-out-alt"></i> Déconnexion
      </a>
    `;
  } else {
    // Pas connecté → seulement login/signup
    nav.innerHTML = `
      <a href="login.html"><i class="fas fa-sign-in-alt"></i> Se connecter</a>
      <a href="signup.html" class="btn-outline">
        <i class="fas fa-user-plus"></i> S'inscrire
      </a>
    `;
  }

  // Gestion déconnexion
  const logoutLink = document.getElementById('logout');
  if (logoutLink) {
    logoutLink.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.clear();
      showAlert('Déconnexion réussie !', 'success');
      setTimeout(() => window.location.href = 'index.html', 1000);
    });
  }
});

// Fonction showAlert si elle n'existe pas
if (typeof showAlert !== 'function') {
  window.showAlert = function(message, type = 'danger') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      padding: 16px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
      alertDiv.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => alertDiv.remove(), 300);
    }, 4000);
  };
}