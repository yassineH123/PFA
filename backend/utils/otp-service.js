// Version simplifiée sans Twilio
const sendSMS = async (to, message) => {
  // Extraire le code OTP du message
  const otpMatch = message.match(/\b\d{4,6}\b/);
  const otp = otpMatch ? otpMatch[0] : '1234';
  
  console.log('='.repeat(50));
  console.log('📱 SMS SIMULÉ (Twilio désactivé)');
  console.log('📞 Destinataire:', to);
  console.log('💬 Message:', message);
  console.log('🔑 Code OTP:', otp);
  console.log('='.repeat(50));
  
  // Simuler un délai d'envoi
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return { 
    success: true, 
    sid: 'dev_' + Date.now(),
    otp: otp // Retourner l'OTP pour faciliter les tests
  };
};

module.exports = { sendSMS };