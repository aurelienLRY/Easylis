/**
 * Variables minimales pour les tests unitaires et d'intégration.
 * Aucune de ces valeurs n'est un secret de production.
 */
process.env.ENCRYPTION_KEY ??= "12345678901234567890123456789012";
process.env.NEXTAUTH_SECRET ??= "test_nextauth_secret_for_ci_only";
process.env.NEXTAUTH_URL ??= "http://localhost:3000";
process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/easylis_test";
