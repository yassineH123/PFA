// Configuration JWT
module.exports = {
  secret: process.env.JWT_SECRET || 'votre-secret-jwt-super-securise-changez-moi-en-production',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d'
};

