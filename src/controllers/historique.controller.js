// ============================================
//  CONTRÔLEUR : HISTORIQUE
//  Fichier : src/controllers/historique.controller.js
// ============================================
const HistoriqueModel = require("../models/historique.model");

const HistoriqueController = {

  // GET /api/historique  (admin seulement)
  getAll: async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 100;
      const data  = await HistoriqueModel.findAll(limit);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // GET /api/historique/moi  (propre historique)
  getMine: async (req, res) => {
    try {
      const data = await HistoriqueModel.findByUser(req.user.id);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // GET /api/historique/ressource/:ressource
  getByRessource: async (req, res) => {
    try {
      const data = await HistoriqueModel.findByRessource(req.params.ressource);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // DELETE /api/historique/cleanup  (admin)
  cleanup: async (req, res) => {
    try {
      await HistoriqueModel.cleanup();
      return res.status(200).json({ success: true, message: "Historique nettoyé (entrées > 90 jours supprimées)" });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },
};

module.exports = HistoriqueController;
