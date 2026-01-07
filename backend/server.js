// Point d'entrée du serveur Node.js
require('dotenv').config();
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    // Connecter à la base de données
    await connectDB();
    
    // Charger l'app après la connexion DB
    const app = require('./app');
    
    // Démarrer le serveur
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`📍 API disponible sur http://localhost:${PORT}`);
      console.log(`📚 Documentation: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

start();



