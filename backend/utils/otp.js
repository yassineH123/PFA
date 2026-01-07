// Utilitaires pour la génération et validation des codes OTP

/**
 * Génère un code OTP à 6 chiffres
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Vérifie si un code OTP est valide (non expiré et non utilisé)
 */
const isValidOTP = (otpRecord) => {
  if (!otpRecord) return false;
  if (otpRecord.used === 1) return false;
  
  const now = new Date();
  const expiresAt = new Date(otpRecord.expires_at);
  
  return now < expiresAt;
};

/**
 * Calcule la date d'expiration (10 minutes à partir de maintenant)
 */
const getExpirationDate = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 10);
  return now.toISOString();
};

module.exports = {
  generateOTP,
  isValidOTP,
  getExpirationDate
};


