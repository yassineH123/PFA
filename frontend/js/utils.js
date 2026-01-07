// js/utils.js - Fonctions utilitaires

// ================ VALIDATION ================
export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateMoroccanPhone(phone) {
  return /^\+212[67]\d{8}$/.test(phone);
}

// ================ ALERTES ================
export function showAlert(message, type = 'danger') {
  // Supprimer les anciennes alertes
  const oldAlerts = document.querySelectorAll('.alert');
  oldAlerts.forEach(alert => alert.remove());
  
  // Créer nouvelle alerte
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type}`;
  alertDiv.textContent = message;
  alertDiv.style.cssText = `
    padding: 16px 20px;
    border-radius: 10px;
    margin-bottom: 24px;
    background: ${type === 'success' ? '#E8F5E9' : 
                 type === 'warning' ? '#FFF3CD' : '#FFEBEE'};
    border: 1px solid ${type === 'success' ? '#00B894' : 
                          type === 'warning' ? '#FFC107' : '#E74C3C'};
    color: ${type === 'success' ? '#006652' : 
             type === 'warning' ? '#856404' : '#A82316'};
    animation: fadeIn 0.3s ease;
  `;
  
  // Insérer au début du conteneur principal
  const mainContent = document.querySelector('.auth-card, .login-card, .signup-card, main, .container');
  if (mainContent) {
    mainContent.insertBefore(alertDiv, mainContent.firstChild);
  }
  
  // Supprimer après 5 secondes
  setTimeout(() => {
    if (alertDiv.parentNode) {
      alertDiv.style.opacity = '0';
      alertDiv.style.transition = 'opacity 0.3s';
      setTimeout(() => alertDiv.remove(), 300);
    }
  }, 5000);
  
  return alertDiv;
}

// ================ BADGE STYLES ================
export function createBadge(text, type = 'secondary') {
  const badge = document.createElement('span');
  badge.className = `badge badge-${type}`;
  badge.textContent = text;
  return badge;
}

// ================ LOADER ================
export function showLoader(element) {
  if (!element) return;
  const loader = document.createElement('span');
  loader.className = 'loader';
  element.innerHTML = '';
  element.appendChild(loader);
  element.disabled = true;
}

export function hideLoader(element, originalText) {
  if (!element) return;
  element.innerHTML = originalText;
  element.disabled = false;
}

// ================ SESSION STORAGE HELPERS ================
export function saveTempData(key, data) {
  sessionStorage.setItem(key, JSON.stringify(data));
}

export function getTempData(key) {
  const data = sessionStorage.getItem(key);
  return data ? JSON.parse(data) : null;
}

export function clearTempData(key) {
  sessionStorage.removeItem(key);
}

// ================ FORMAT CURRENCY ================
export function formatCurrency(amount, currency = 'MAD') {
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: currency
  }).format(amount);
}

// ================ DEBOUNCE ================
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// ================ API FETCH HELPER ================
export async function apiFetch(endpoint, options = {}) {
  const API_BASE_URL = 'http://localhost:5000/api';
  const token = localStorage.getItem('token');
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    }
  };
  
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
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