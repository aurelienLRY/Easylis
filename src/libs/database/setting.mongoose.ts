import mongoose from "mongoose";

/**
 * Lit l'URI Mongo au moment de la connexion, pour les tests et le runtime.
 */
function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI must be defined");
  }
  return uri;
}

// Variable pour suivre l'état de la connexion
let isConnected = false;
let connectionPromise: Promise<boolean> | null = null;

/**
 * Ouvre ou réutilise la connexion Mongoose vers MONGODB_URI.
 */
export const connectDB = async () => {
  try {
    // Si déjà connecté, on retourne directement
    if (isConnected && mongoose.connection.readyState === 1) {
      return Promise.resolve(true);
    }

    // Si une connexion est en cours, on attend qu'elle se termine
    if (connectionPromise) {
      return connectionPromise;
    }

    // Créer une nouvelle promesse de connexion
    connectionPromise = (async () => {
      try {
        // Configuration simplifiée et compatible
        const options = {
          maxPoolSize: 10,
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
        };

        const { connection } = await mongoose.connect(getMongoUri(), options);
        
        // Écouter les événements de connexion
        connection.on('connected', () => {
          console.log('MongoDB connected successfully');
          isConnected = true;
        });

        connection.on('error', (err) => {
          console.error('MongoDB connection error:', err);
          isConnected = false;
        });

        connection.on('disconnected', () => {
          console.log('MongoDB disconnected');
          isConnected = false;
        });

        // Gestion propre de la fermeture de l'application
        process.on('SIGINT', async () => {
          await mongoose.connection.close();
          process.exit(0);
        });

        if (connection.readyState === 1) {
          isConnected = true;
          return true;
        }
        return false;
      } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        isConnected = false;
        throw error;
      } finally {
        connectionPromise = null;
      }
    })();

    return connectionPromise;
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    isConnected = false;
    connectionPromise = null;
    return Promise.reject(error);
  }
};

// Version optimisée pour les routes API - ne se déconnecte jamais automatiquement
/**
 * Connexion réutilisable pour les routes API et Server Actions.
 * Ne se déconnecte pas automatiquement.
 */
export const connectDBOnce = async () => {
  try {
    // Si déjà connecté, on retourne directement
    if (isConnected && mongoose.connection.readyState === 1) {
      return Promise.resolve(true);
    }

    // Si une connexion est en cours, on attend qu'elle se termine
    if (connectionPromise) {
      return connectionPromise;
    }

    return await connectDB();
  } catch (error) {
    console.error("Error in connectDBOnce:", error);
    return Promise.reject(error);
  }
};

// Fonction de déconnexion uniquement pour les cas spéciaux
/**
 * Ferme la connexion uniquement en développement, sur demande explicite.
 */
export const disconnectDB = async () => {
  try {
    // Ne déconnecter que si explicitement demandé et en mode développement
    if (process.env.NODE_ENV === 'development' && isConnected) {
      await mongoose.disconnect();
      isConnected = false;
      connectionPromise = null;
      console.log('MongoDB disconnected (development mode)');
    }
  } catch (error) {
    console.error("Error disconnecting from MongoDB:", error);
    return Promise.reject(error);
  }
};

// Fonction pour vérifier l'état de la connexion
/**
 * Indique si Mongoose est actuellement connecté.
 */
export const isDBConnected = () => {
  return isConnected && mongoose.connection.readyState === 1;
};


