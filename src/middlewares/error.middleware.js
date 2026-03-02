// ============================================
//  MIDDLEWARE : GESTION GLOBALE DES ERREURS
//  Fichier : src/middlewares/error.middleware.js
// ============================================

/**
 * Middleware de gestion centralisée des erreurs.
 * Express reconnaît ce middleware comme gestionnaire d'erreurs
 * car il a exactement 4 paramètres : (err, req, res, next).
 *
 * Il est branché dans app.js après toutes les routes :
 *   app.use(errorHandler);
 *
 * Pour déclencher ce middleware depuis un controller :
 *   next(new Error("message"))   ou   throw new Error("message")
 *
 * @param {Error} err
 * @param {Object} req
 * @param {Object} res
 * @param {Function} next
 */
const errorHandler = (err, req, res, next) => {
  // Afficher l'erreur dans la console
  console.error("❌ [ErrorHandler]", err.stack || err.message);

  // Récupérer le statusCode (défini manuellement ou 500 par défaut)
  const statusCode = err.statusCode || 500;

  // Répondre avec un JSON structuré
  res.status(statusCode).json({
    success: false,
    message: err.message || "Erreur interne du serveur",
  });
};

module.exports = { errorHandler };
