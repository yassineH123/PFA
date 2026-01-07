// js/auth.js - LOGIQUE D'AUTHENTIFICATION PREMIUM
import { showAlert, validateEmail, validateMoroccanPhone, debounce } from './utils.js';

// ================ LOGIN PREMIUM ================
export function setupLogin() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  // Toggle mot de passe
  const passwordToggle = document.querySelector('.password-toggle');
  const passwordInput = document.getElementById('password');
  
  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      passwordToggle.innerHTML = type === 'password' 
        ? '<i class="fas fa-eye"></i>' 
        : '<i class="fas fa-eye-slash"></i>';
    });
  }

  // Remember me
  const rememberMe = document.getElementById('rememberMe');
  if (rememberMe) {
    const savedIdentifier = localStorage.getItem('rememberedIdentifier');
    if (savedIdentifier) {
      document.getElementById('identifier').value = savedIdentifier;
      rememberMe.checked = true;
    }
  }

  // Soumission du formulaire
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const identifier = document.getElementById('identifier').value.trim();
    const password = document.getElementById('password').value;
    const remember = rememberMe ? rememberMe.checked : false;
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;

    // Validation
    if (!identifier || !password) {
      showAlert('Veuillez remplir tous les champs', 'danger');
      return;
    }

    // Désactiver le bouton
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Connexion en cours...';

    // API URL
    const API_URL = 'http://localhost:5000/api/auth/login';

    try {
      // Animation de chargement
      loginForm.classList.add('loading');

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          identifier, 
          password,
          device: navigator.userAgent,
          platform: 'web'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Échec de la connexion');
      }

      // Succès
      if (data.success) {
        // Stocker le token
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        
        // Remember me
        if (remember) {
          localStorage.setItem('rememberedIdentifier', identifier);
        } else {
          localStorage.removeItem('rememberedIdentifier');
        }
        
        // Stocker la session
        sessionStorage.setItem('session_start', new Date().toISOString());
        
        // Animation de succès
        btn.innerHTML = '<i class="fas fa-check"></i> Connecté !';
        btn.style.background = 'var(--blablacar-green)';
        
        showAlert(`Bienvenue ${data.data.user.name} !`, 'success');
        
        // Redirection après 1.5 secondes
        setTimeout(() => {
          const redirectTo = getRedirectUrl() || 'search.html';
          window.location.href = redirectTo;
        }, 1500);
        
      } else {
        throw new Error(data.message || 'Identifiants incorrects');
      }
      
    } catch (error) {
      console.error('Erreur de connexion:', error);
      
      // Messages d'erreur personnalisés
      let message = error.message;
      let type = 'danger';
      
      if (error.message.includes('Failed to fetch')) {
        message = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
        type = 'warning';
      } else if (error.message.includes('404')) {
        message = 'Service temporairement indisponible. Veuillez réessayer plus tard.';
        type = 'warning';
      } else if (error.message.includes('401')) {
        message = 'Identifiant ou mot de passe incorrect.';
        type = 'danger';
      } else if (error.message.includes('429')) {
        message = 'Trop de tentatives. Veuillez réessayer dans quelques minutes.';
        type = 'warning';
      }
      
      showAlert(message, type);
      
      // Effacer le mot de passe
      if (passwordInput) {
        passwordInput.value = '';
        passwordInput.focus();
      }
      
      // Réactiver le bouton
      btn.disabled = false;
      btn.innerHTML = originalText;
      
    } finally {
      loginForm.classList.remove('loading');
    }
  });

  // Validation en temps réel
  const identifierInput = document.getElementById('identifier');
  if (identifierInput) {
    identifierInput.addEventListener('input', debounce(() => {
      const value = identifierInput.value.trim();
      if (value && !validateEmail(value) && !validateMoroccanPhone(value)) {
        showAlert('Veuillez entrer un email valide ou un numéro marocain (+212...)', 'warning');
      }
    }, 500));
  }
}

// ================ SIGNUP PREMIUM ================
export function setupSignup() {
  const signupForm = document.getElementById('signupForm');
  const otpSection = document.getElementById('otpSection');
  const otpForm = document.getElementById('otpForm');
  
  if (!signupForm) return;

  let tempData = {};
  let signupStep = 1;

  // Password strength
  const passwordInput = document.getElementById('password');
  const strengthMeter = document.getElementById('strengthMeter');
  const strengthText = document.getElementById('strengthText');
  
  if (passwordInput && strengthMeter && strengthText) {
    passwordInput.addEventListener('input', () => {
      const password = passwordInput.value;
      const strength = calculatePasswordStrength(password);
      
      // Mettre à jour la barre de force
      strengthMeter.style.width = `${strength.score * 20}%`;
      strengthMeter.style.background = getStrengthColor(strength.score);
      strengthText.textContent = strength.text;
      strengthText.style.color = getStrengthColor(strength.score);
    });
  }

  // Password toggle
  const passwordToggle = document.querySelector('.password-toggle');
  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      passwordToggle.innerHTML = type === 'password' 
        ? '<i class="fas fa-eye"></i>' 
        : '<i class="fas fa-eye-slash"></i>';
    });
  }

  // Terms and conditions
  const termsCheckbox = document.getElementById('terms');
  if (termsCheckbox) {
    termsCheckbox.addEventListener('change', updateSignupButton);
  }

  // Mettre à jour l'état du bouton d'inscription
  function updateSignupButton() {
    const submitBtn = signupForm.querySelector('button[type="submit"]');
    if (!submitBtn) return;
    
    const name = document.getElementById('name')?.value.trim();
    const identifier = document.getElementById('identifier')?.value.trim();
    const password = document.getElementById('password')?.value;
    const terms = termsCheckbox ? termsCheckbox.checked : true;
    
    const isValid = name && identifier && password && password.length >= 6 && terms;
    submitBtn.disabled = !isValid;
  }

  // Écouter les changements dans le formulaire
  signupForm.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', updateSignupButton);
  });

  // Formulaire d'inscription
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const identifier = document.getElementById('identifier').value.trim();
    const password = document.getElementById('password').value;
    const phone = document.getElementById('phone')?.value.trim() || '';
    
    // Validation
    if (!name || !identifier || !password) {
      showAlert('Veuillez remplir tous les champs obligatoires', 'danger');
      return;
    }
    
    if (password.length < 6) {
      showAlert('Le mot de passe doit contenir au moins 6 caractères', 'danger');
      return;
    }
    
    if (!validateEmail(identifier) && !validateMoroccanPhone(identifier)) {
      showAlert('Veuillez entrer un email valide ou un numéro marocain (+212...)', 'danger');
      return;
    }
    
    if (termsCheckbox && !termsCheckbox.checked) {
      showAlert('Veuillez accepter les conditions générales', 'danger');
      return;
    }
    
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Création du compte...';
    
    // Animation de chargement
    signupForm.classList.add('loading');
    
    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          name, 
          identifier, 
          password,
          phone: phone || undefined,
          source: 'web',
          marketing_optin: document.getElementById('marketingOptin')?.checked || false
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de l\'inscription');
      }
      
      // Succès - passer à l'étape OTP
      tempData = { name, identifier, password, phone };
      
      // Afficher la section OTP
      signupForm.style.display = 'none';
      otpSection.style.display = 'block';
      signupStep = 2;
      
      // Mettre à jour la progression
      updateProgressIndicator();
      
      // Focus sur le premier champ OTP
      setTimeout(() => {
        const firstOtpInput = document.querySelector('.otp-input');
        if (firstOtpInput) firstOtpInput.focus();
      }, 100);
      
      // Afficher le code OTP en développement
      if (data.data && data.data.otp) {
        showAlert(
          `Code OTP envoyé !<br><strong style="font-size: 1.2em;">${data.data.otp}</strong><br><small>Ce code est affiché uniquement en mode développement.</small>`,
          'info'
        );
      } else {
        showAlert('Code OTP envoyé avec succès ! Vérifiez vos messages.', 'success');
      }
      
      // Démarrer le minuteur
      startOTPTimer();
      
    } catch (error) {
      console.error('Erreur d\'inscription:', error);
      
      let message = error.message;
      let type = 'danger';
      
      if (error.message.includes('Failed to fetch')) {
        message = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
        type = 'warning';
      } else if (error.message.includes('409')) {
        message = 'Cet email ou numéro est déjà utilisé.';
        type = 'warning';
      }
      
      showAlert(message, type);
      
      btn.disabled = false;
      btn.innerHTML = originalText;
      
    } finally {
      signupForm.classList.remove('loading');
    }
  });

  // Vérification OTP
  if (otpForm) {
    setupOTPInputs();
    
    otpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Récupérer l'OTP
      const otp = Array.from(document.querySelectorAll('.otp-input'))
        .map(input => input.value)
        .join('');
      
      if (otp.length !== 6) {
        showAlert('Veuillez entrer les 6 chiffres du code OTP', 'danger');
        return;
      }
      
      const btn = otpForm.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="loader"></span> Vérification...';
      
      try {
        const response = await fetch('http://localhost:5000/api/auth/verify-otp', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ 
            ...tempData, 
            otp,
            device_id: generateDeviceId()
          })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.message || 'Code OTP incorrect');
        }
        
        // Succès
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        sessionStorage.setItem('session_start', new Date().toISOString());
        
        // Mettre à jour la progression
        document.querySelectorAll('.progress-step')[2].classList.add('completed');
        signupStep = 3;
        
        btn.innerHTML = '<i class="fas fa-check"></i> Compte vérifié !';
        btn.style.background = 'var(--blablacar-green)';
        
        showAlert('Compte créé avec succès ! Bienvenue !', 'success');
        
        // Redirection
        setTimeout(() => {
          const redirectTo = getRedirectUrl() || 'profile.html';
          window.location.href = redirectTo;
        }, 1500);
        
      } catch (error) {
        console.error('Erreur OTP:', error);
        showAlert(error.message || 'Code OTP incorrect', 'danger');
        
        // Réinitialiser les champs OTP
        document.querySelectorAll('.otp-input').forEach(input => {
          input.value = '';
          input.classList.remove('filled');
        });
        
        document.querySelector('.otp-input').focus();
        
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    });
  }

  // Renvoyer l'OTP
  const resendLink = document.getElementById('resendOTP');
  if (resendLink) {
    resendLink.addEventListener('click', async (e) => {
      e.preventDefault();
      
      if (!tempData.identifier) {
        showAlert('Impossible de renvoyer le code', 'danger');
        return;
      }
      
      const originalText = resendLink.innerHTML;
      resendLink.innerHTML = '<span class="loader"></span>';
      resendLink.style.pointerEvents = 'none';
      
      try {
        const response = await fetch('http://localhost:5000/api/auth/resend-otp', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ 
            identifier: tempData.identifier,
            type: 'signup'
          })
        });
        
        const data = await response.json();
        
        if (response.ok) {
          showAlert('Nouveau code OTP envoyé !', 'success');
          startOTPTimer();
        } else {
          throw new Error(data.message || 'Erreur lors de l\'envoi');
        }
        
      } catch (error) {
        showAlert(error.message, 'danger');
      } finally {
        resendLink.innerHTML = originalText;
        resendLink.style.pointerEvents = 'auto';
      }
    });
  }

  // Fonctions auxiliaires
  function setupOTPInputs() {
    const otpInputs = document.querySelectorAll('.otp-input');
    
    otpInputs.forEach((input, index) => {
      input.addEventListener('input', (e) => {
        const value = e.target.value;
        
        if (value.length === 1) {
          input.classList.add('filled');
          
          // Passer au champ suivant
          if (index < otpInputs.length - 1) {
            otpInputs[index + 1].focus();
          }
        } else if (value.length === 0) {
          input.classList.remove('filled');
        }
      });
      
      input.addEventListener('keydown', (e) => {
        // Navigation avec les flèches
        if (e.key === 'ArrowLeft' && index > 0) {
          otpInputs[index - 1].focus();
        }
        
        if (e.key === 'ArrowRight' && index < otpInputs.length - 1) {
          otpInputs[index + 1].focus();
        }
        
        // Backspace
        if (e.key === 'Backspace' && value.length === 0 && index > 0) {
          otpInputs[index - 1].focus();
        }
        
        // Coller l'OTP
        if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          setTimeout(() => {
            const pasted = input.value;
            if (pasted.length === 6) {
              otpInputs.forEach((input, i) => {
                input.value = pasted[i] || '';
                input.classList.toggle('filled', pasted[i] !== '');
              });
              otpInputs[5].focus();
            }
          }, 10);
        }
      });
    });
  }
  
  function startOTPTimer() {
    let timeLeft = 120; // 2 minutes
    const timerElement = document.getElementById('otpTimer');
    const resendLink = document.getElementById('resendOTP');
    
    if (!timerElement || !resendLink) return;
    
    resendLink.style.pointerEvents = 'none';
    resendLink.style.opacity = '0.5';
    
    const timer = setInterval(() => {
      const minutes = Math.floor(timeLeft / 60);
      const seconds = timeLeft % 60;
      
      timerElement.innerHTML = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      
      if (timeLeft <= 0) {
        clearInterval(timer);
        timerElement.innerHTML = 'Code expiré';
        resendLink.style.pointerEvents = 'auto';
        resendLink.style.opacity = '1';
      }
      
      timeLeft--;
    }, 1000);
  }
  
  function updateProgressIndicator() {
    const steps = document.querySelectorAll('.progress-step');
    steps.forEach((step, index) => {
      if (index + 1 === signupStep) {
        step.classList.add('active');
        step.classList.remove('completed');
      } else if (index + 1 < signupStep) {
        step.classList.remove('active');
        step.classList.add('completed');
      } else {
        step.classList.remove('active', 'completed');
      }
    });
  }
}

// ================ FONCTIONS UTILITAIRES ================

// Calculer la force du mot de passe
function calculatePasswordStrength(password) {
  let score = 0;
  let feedback = [];
  
  if (!password) {
    return { score: 0, text: 'Vide', feedback };
  }
  
  // Longueur
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  
  // Complexité
  if (/[a-z]/.test(password)) score += 1; // minuscules
  if (/[A-Z]/.test(password)) score += 1; // majuscules
  if (/[0-9]/.test(password)) score += 1; // chiffres
  if (/[^A-Za-z0-9]/.test(password)) score += 1; // caractères spéciaux
  
  // Feedback
  if (password.length < 6) {
    feedback.push('Trop court');
  }
  
  if (!/[A-Z]/.test(password)) {
    feedback.push('Ajoutez une majuscule');
  }
  
  if (!/[0-9]/.test(password)) {
    feedback.push('Ajoutez un chiffre');
  }
  
  if (!/[^A-Za-z0-9]/.test(password)) {
    feedback.push('Ajoutez un caractère spécial');
  }
  
  // Texte selon le score
  let text = 'Très faible';
  if (score >= 4) text = 'Moyen';
  if (score >= 5) text = 'Fort';
  if (score >= 6) text = 'Très fort';
  
  return { 
    score: Math.min(5, Math.floor(score / 2)), // Normaliser à 0-5
    text,
    feedback 
  };
}

function getStrengthColor(score) {
  switch (score) {
    case 0:
    case 1:
      return '#F56565'; // rouge
    case 2:
      return '#ED8936'; // orange
    case 3:
      return '#ECC94B'; // jaune
    case 4:
      return '#48BB78'; // vert clair
    case 5:
      return '#38A169'; // vert foncé
    default:
      return '#E2E8F0';
  }
}

// Générer un ID d'appareil
function generateDeviceId() {
  let deviceId = localStorage.getItem('device_id');
  
  if (!deviceId) {
    deviceId = 'web_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('device_id', deviceId);
  }
  
  return deviceId;
}

// Obtenir l'URL de redirection
function getRedirectUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('redirect');
}

// ================ LOGOUT ================
export function setupLogout() {
  const logoutLinks = document.querySelectorAll('.logout-link, #logoutBtn');
  
  logoutLinks.forEach(link => {
    if (link) {
      link.addEventListener('click', async (e) => {
        e.preventDefault();
        
        // Animation de déconnexion
        if (link.classList.contains('logout-link')) {
          link.innerHTML = '<span class="loader"></span>';
        }
        
        try {
          const token = localStorage.getItem('token');
          
          if (token) {
            // Appeler l'API de déconnexion
            await fetch('http://localhost:5000/api/auth/logout', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            });
          }
          
          // Effacer le stockage local
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          sessionStorage.clear();
          
          showAlert('Déconnexion réussie !', 'success');
          
          // Redirection après 1 seconde
          setTimeout(() => {
            window.location.href = 'index.html';
          }, 1000);
          
        } catch (error) {
          console.error('Erreur de déconnexion:', error);
          
          // Déconnexion locale même en cas d'erreur
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          
          window.location.href = 'index.html';
        }
      });
    }
  });
}

// ================ INITIALISATION GLOBALE ================
export function initializeAuth() {
  // Vérifier l'authentification au chargement
  checkAuthStatus();
  
  // Configurer les formulaires d'authentification
  setupLogin();
  setupSignup();
  setupLogout();
  
  // Gérer les sessions expirées
  setupSessionManagement();
}

// Vérifier le statut d'authentification
function checkAuthStatus() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  if (token && user) {
    try {
      const userData = JSON.parse(user);
      updateUIForLoggedInUser(userData);
    } catch (error) {
      console.error('Erreur de parsing des données utilisateur:', error);
      localStorage.removeItem('user');
    }
  } else {
    updateUIForGuest();
  }
}

// Mettre à jour l'UI pour un utilisateur connecté
function updateUIForLoggedInUser(userData) {
  // Mettre à jour le nom d'utilisateur dans le header
  const userElements = document.querySelectorAll('.user-name, .user-email, .user-avatar');
  
  userElements.forEach(element => {
    if (element.classList.contains('user-name')) {
      element.textContent = userData.name || 'Utilisateur';
    }
    
    if (element.classList.contains('user-email')) {
      element.textContent = userData.email || userData.identifier || '';
    }
    
    if (element.classList.contains('user-avatar') && userData.name) {
      // Utiliser les initiales comme avatar
      const initials = userData.name
        .split(' ')
        .map(part => part[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
      
      element.textContent = initials;
    }
  });
  
  // Cacher les éléments de connexion, afficher les éléments de déconnexion
  document.querySelectorAll('.login-link, .auth-buttons').forEach(el => {
    if (el.closest('.auth-section')) {
      el.style.display = 'none';
    }
  });
  
  document.querySelectorAll('.user-menu, .logout-link').forEach(el => {
    el.style.display = 'flex';
  });
}

// Mettre à jour l'UI pour un invité
function updateUIForGuest() {
  document.querySelectorAll('.user-menu, .logout-link').forEach(el => {
    el.style.display = 'none';
  });
  
  document.querySelectorAll('.login-link, .auth-buttons').forEach(el => {
    if (el.closest('.auth-section')) {
      el.style.display = 'flex';
    }
  });
}

// Gérer les sessions
function setupSessionManagement() {
  // Vérifier l'expiration du token
  const token = localStorage.getItem('token');
  
  if (token) {
    // Vérifier périodiquement la validité du token
    setInterval(async () => {
      try {
        const response = await fetch('http://localhost:5000/api/auth/validate', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          // Token invalide, déconnecter l'utilisateur
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.reload();
        }
      } catch (error) {
        console.error('Erreur de validation de session:', error);
      }
    }, 5 * 60 * 1000); // Toutes les 5 minutes
  }
  
  // Vérifier l'inactivité
  let inactivityTimer;
  
  function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
      // Déconnecter après 30 minutes d'inactivité
      const token = localStorage.getItem('token');
      if (token) {
        showAlert('Session expirée pour cause d\'inactivité', 'warning');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
      }
    }, 30 * 60 * 1000); // 30 minutes
  }
  
  // Réinitialiser le timer sur les interactions utilisateur
  ['mousemove', 'keydown', 'click', 'scroll'].forEach(event => {
    window.addEventListener(event, resetInactivityTimer);
  });
  
  resetInactivityTimer();
}

// ================ FORGOT PASSWORD ================
export function setupForgotPassword() {
  const forgotForm = document.getElementById('forgotPasswordForm');
  if (!forgotForm) return;
  
  forgotForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const identifier = document.getElementById('identifier').value.trim();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    
    if (!identifier) {
      showAlert('Veuillez entrer votre email ou numéro de téléphone', 'danger');
      return;
    }
    
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Envoi en cours...';
    
    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        showAlert('Instructions de réinitialisation envoyées ! Vérifiez vos messages.', 'success');
        
        // Rediriger vers la page de vérification
        setTimeout(() => {
          window.location.href = 'reset-password.html';
        }, 2000);
      } else {
        throw new Error(data.message || 'Erreur lors de l\'envoi');
      }
      
    } catch (error) {
      showAlert(error.message, 'danger');
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  });
}

// ================ RESET PASSWORD ================
export function setupResetPassword() {
  const resetForm = document.getElementById('resetPasswordForm');
  if (!resetForm) return;
  
  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const token = new URLSearchParams(window.location.search).get('token');
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    
    // Validation
    if (!token) {
      showAlert('Lien de réinitialisation invalide', 'danger');
      return;
    }
    
    if (password !== confirmPassword) {
      showAlert('Les mots de passe ne correspondent pas', 'danger');
      return;
    }
    
    if (password.length < 6) {
      showAlert('Le mot de passe doit contenir au moins 6 caractères', 'danger');
      return;
    }
    
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Réinitialisation...';
    
    try {
      const response = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          token, 
          password,
          confirm_password: confirmPassword 
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        showAlert('Mot de passe réinitialisé avec succès !', 'success');
        
        // Rediriger vers la connexion
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 2000);
      } else {
        throw new Error(data.message || 'Erreur lors de la réinitialisation');
      }
      
    } catch (error) {
      showAlert(error.message, 'danger');
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  });
}

// Exporter les fonctions pour une utilisation globale
window.AuthManager = {
  initializeAuth,
  setupLogin,
  setupSignup,
  setupLogout,
  setupForgotPassword,
  setupResetPassword
};