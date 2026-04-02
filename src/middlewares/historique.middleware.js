// ============================================
//  MIDDLEWARE : HISTORIQUE AUTOMATIQUE
//  Fichier : src/middlewares/historique.middleware.js
//  Ce middleware enregistre automatiquement
//  toutes les actions CREATE/UPDATE/DELETE
// ============================================
const HistoriqueModel = require("../models/historique.model");

/**
 * Crée un middleware qui enregistre l'action dans l'historique.
 * @param {string} ressource - Nom de la ressource (ex: 'note', 'utilisateur')
 * @param {string} action    - Action effectuée (CREATE, UPDATE, DELETE)
 */
const logAction = (ressource, action) => {
  return async (req, res, next) => {
    // Intercepter la réponse pour récupérer l'id créé
    const originalJson = res.json.bind(res);

    res.json = async (body) => {
      // Enregistrer seulement si la requête a réussi (2xx)
      if (res.statusCode >= 200 && res.statusCode < 300 && body?.success) {
        try {
          const id_ressource = 
            body?.data?.id || 
            req.params?.id || 
            null;

          await HistoriqueModel.create({
            id_user:      req.user?.id || null,
            action,
            ressource,
            id_ressource: id_ressource ? parseInt(id_ressource) : null,
            details: {
              method: req.method,
              url: req.originalUrl,
              body: action !== 'DELETE' ? req.body : undefined,
            },
            ip: req.ip || req.connection?.remoteAddress,
          });
        } catch (err) {
          // Ne pas bloquer la réponse si l'historique échoue
          console.error('[historique]', err.message);
        }
      }
      return originalJson(body);
    };

    next();
  };
};

module.exports = { logAction };
