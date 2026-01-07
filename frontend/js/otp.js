// js/otp.js
import { apiFetch, showAlert } from './utils.js';

// ================ SETUP OTP VERIFICATION ================
export function setupOTPVerification() {
  const otpForm = document.getElementById('otpForm');
  if (!otpForm) return;

  // Auto-focus sur le champ OTP
  const otpInput = document.getElementById('otp');
  if (otpInput) {
    otpInput.focus();
    
    // Auto-move entre les inputs si 6 chiffres séparés
    if (otpInput.maxLength === 1) {
      setupOTPAutoMove();
    }
  }

  // Gestion de la soumission
  otpForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    let otp = '';
    // Récupération de l'OTP selon le format
    if (otpInput && otpInput.maxLength === 6) {
      otp = otpInput.value.trim();
    } else {
      // Si champs séparés
      otp = Array.from(document.querySelectorAll('.otp-digit'))
        .map(input => input.value)
        .join('');
    }

    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      return showAlert('Veuillez entrer un code OTP valide à 6 chiffres', 'danger');
    }

    const btn = e.target.querySelector('button');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Vérification...';

    // Récupération des données temporaires
    const tempData = getTempSignupData();

    try {
      const data = await apiFetch('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ ...tempData, otp })
      });

      // Succès
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Nettoyage des données temporaires
      clearTempSignupData();
      
      showAlert('Compte validé avec succès !', 'success');
      
      // Redirection
      setTimeout(() => {
        const redirectTo = localStorage.getItem('redirectAfterOTP') || 'search.html';
        localStorage.removeItem('redirectAfterOTP');
        window.location.href = redirectTo;
      }, 1500);
      
    } catch (err) {
      showAlert(err.message || 'Code OTP incorrect', 'danger');
      
      // Réinitialiser le champ OTP en cas d'erreur
      if (otpInput) {
        otpInput.value = '';
        otpInput.focus();
      }
      
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  });

  // Resend OTP functionality
  const resendLink = document.getElementById('resendOTP');
  if (resendLink) {
    resendLink.addEventListener('click', async (e) => {
      e.preventDefault();
      
      const tempData = getTempSignupData();
      if (!tempData.identifier) {
        return showAlert('Impossible de renvoyer le code. Veuillez recommencer l\'inscription.', 'danger');
      }

      const originalText = resendLink.innerHTML;
      resendLink.innerHTML = '<span class="loader"></span>';
      resendLink.style.pointerEvents = 'none';

      try {
        await apiFetch('/auth/resend-otp', {
          method: 'POST',
          body: JSON.stringify({ identifier: tempData.identifier })
        });
        
        showAlert('Nouveau code OTP envoyé !', 'success');
        
        // Compte à rebours pour le renvoi
        startResendCountdown(resendLink);
        
      } catch (err) {
        showAlert(err.message || 'Erreur lors de l\'envoi du code', 'danger');
        resendLink.innerHTML = originalText;
        resendLink.style.pointerEvents = 'auto';
      }
    });
  }
}

// ================ OTP AUTO-MOVE ================
function setupOTPAutoMove() {
  const digits = document.querySelectorAll('.otp-digit');
  
  digits.forEach((digit, index) => {
    digit.addEventListener('input', (e) => {
      // Aller au champ suivant si un chiffre est saisi
      if (e.target.value.length === 1 && index < digits.length - 1) {
        digits[index + 1].focus();
      }
    });
    
    digit.addEventListener('keydown', (e) => {
      // Retour au champ précédent avec Backspace
      if (e.key === 'Backspace' && !e.target.value && index > 0) {
        digits[index - 1].focus();
      }
      
      // Navigation avec les flèches
      if (e.key === 'ArrowLeft' && index > 0) {
        digits[index - 1].focus();
      }
      if (e.key === 'ArrowRight' && index < digits.length - 1) {
        digits[index + 1].focus();
      }
    });
  });
}

// ================ TEMP DATA MANAGEMENT ================
function getTempSignupData() {
  // Essayer sessionStorage d'abord, puis localStorage
  const sessionData = sessionStorage.getItem('tempSignupData');
  const localData = localStorage.getItem('tempSignupData');
  
  if (sessionData) {
    return JSON.parse(sessionData);
  } else if (localData) {
    return JSON.parse(localData);
  }
  
  // Sinon, essayer de récupérer depuis les champs cachés
  const name = document.getElementById('tempName')?.value;
  const identifier = document.getElementById('tempIdentifier')?.value;
  const password = document.getElementById('tempPassword')?.value;
  
  return { name, identifier, password };
}

function clearTempSignupData() {
  sessionStorage.removeItem('tempSignupData');
  localStorage.removeItem('tempSignupData');
  
  // Supprimer les champs cachés
  ['tempName', 'tempIdentifier', 'tempPassword'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
}

// ================ RESEND COUNTDOWN ================
function startResendCountdown(resendLink) {
  let countdown = 60;
  const originalText = 'Renvoyer le code';
  
  const interval = setInterval(() => {
    resendLink.innerHTML = `Renvoyer (${countdown}s)`;
    countdown--;
    
    if (countdown < 0) {
      clearInterval(interval);
      resendLink.innerHTML = originalText;
      resendLink.style.pointerEvents = 'auto';
    }
  }, 1000);
}

// ================ INITIALIZE OTP INPUTS ================
export function initializeOTPInputs() {
  const otpContainer = document.getElementById('otpContainer');
  if (!otpContainer) return;
  
  otpContainer.innerHTML = '';
  
  // Créer 6 inputs séparés
  for (let i = 0; i < 6; i++) {
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 1;
    input.className = 'otp-digit';
    input.inputMode = 'numeric';
    input.pattern = '[0-9]*';
    input.style.cssText = `
      width: 50px;
      height: 60px;
      margin: 0 5px;
      text-align: center;
      font-size: 1.5rem;
      border: 2px solid #ddd;
      border-radius: 8px;
    `;
    
    otpContainer.appendChild(input);
  }
  
  setupOTPAutoMove();
}