// ============================================
//  CONTRÔLEUR : MESSAGE
//  Fichier : src/controllers/message.controller.js
// ============================================
const MessageModel      = require("../models/message.model");
const UtilisateurModel  = require("../models/utilisateur.model");

const MessageController = {

  // GET /api/messages/recus
  getReceived: async (req, res) => {
    try {
      const messages = await MessageModel.findReceived(req.user.id);
      return res.status(200).json({ success: true, data: messages });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // GET /api/messages/envoyes
  getSent: async (req, res) => {
    try {
      const messages = await MessageModel.findSent(req.user.id);
      return res.status(200).json({ success: true, data: messages });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // GET /api/messages/non-lus
  getUnreadCount: async (req, res) => {
    try {
      const count = await MessageModel.countUnread(req.user.id);
      return res.status(200).json({ success: true, data: { count } });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // GET /api/messages/:id
  getById: async (req, res) => {
    try {
      const message = await MessageModel.findById(req.params.id);
      if (!message) return res.status(404).json({ success: false, message: "Message introuvable" });
      // Vérifier que l'utilisateur est concerné
      if (message.id_expediteur !== req.user.id && message.id_destinataire !== req.user.id) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
      }
      // Marquer comme lu si destinataire
      if (message.id_destinataire === req.user.id && !message.lu) {
        await MessageModel.markAsRead(req.params.id);
      }
      return res.status(200).json({ success: true, data: message });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // POST /api/messages
  send: async (req, res) => {
    try {
      const { id_destinataire, sujet, contenu } = req.body;
      if (!id_destinataire || !sujet || !contenu) {
        return res.status(400).json({ success: false, message: "Destinataire, sujet et contenu sont obligatoires" });
      }
      const destinataire = await UtilisateurModel.findById(id_destinataire);
      if (!destinataire) return res.status(404).json({ success: false, message: "Destinataire introuvable" });

      const message = await MessageModel.create({
        id_expediteur: req.user.id,
        id_destinataire,
        sujet,
        contenu,
      });
      return res.status(201).json({ success: true, message: "Message envoyé", data: message });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // DELETE /api/messages/:id
  delete: async (req, res) => {
    try {
      const message = await MessageModel.findById(req.params.id);
      if (!message) return res.status(404).json({ success: false, message: "Message introuvable" });
      if (message.id_expediteur !== req.user.id && message.id_destinataire !== req.user.id) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
      }
      await MessageModel.delete(req.params.id);
      return res.status(200).json({ success: true, message: "Message supprimé" });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },
};

module.exports = MessageController;
