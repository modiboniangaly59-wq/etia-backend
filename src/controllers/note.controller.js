// ============================================
//  CONTRÔLEUR : NOTE
//  Fichier : src/controllers/note.controller.js
// ============================================

const NoteModel = require("../models/note.model");
const UtilisateurModel = require("../models/utilisateur.model");
const MatiereModel = require("../models/matiere.model");
const ClasseModel = require("../models/classe.model");

const NoteController = {

  // ══════════════════════════════════════════
  //  CRUD DE BASE
  // ══════════════════════════════════════════

  // GET /api/notes
  getAllNotes: async (req, res) => {
    try {
      const notes = await NoteModel.findAll();
      return res.status(200).json({ success: true, data: notes });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // GET /api/notes/:id
  getNoteById: async (req, res) => {
    try {
      const { id } = req.params;
      const note = await NoteModel.findById(id);
      if (!note) {
        return res.status(404).json({ success: false, message: `Note #${id} introuvable` });
      }
      return res.status(200).json({ success: true, data: note });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // GET /api/notes/utilisateur/:idUtilisateur
  getNotesByUtilisateur: async (req, res) => {
    try {
      const { idUtilisateur } = req.params;
      const utilisateur = await UtilisateurModel.findById(idUtilisateur);
      if (!utilisateur) {
        return res.status(404).json({ success: false, message: `Utilisateur #${idUtilisateur} introuvable` });
      }
      if (utilisateur.role !== "eleve") {
        return res.status(400).json({ success: false, message: "Seuls les élèves ont des notes" });
      }
      const notes = await NoteModel.findByUtilisateur(idUtilisateur);
      return res.status(200).json({ success: true, data: notes });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // GET /api/notes/matiere/:idMatiere
  getNotesByMatiere: async (req, res) => {
    try {
      const { idMatiere } = req.params;
      const matiere = await MatiereModel.findById(idMatiere);
      if (!matiere) {
        return res.status(404).json({ success: false, message: `Matière #${idMatiere} introuvable` });
      }
      const notes = await NoteModel.findByMatiere(idMatiere);
      return res.status(200).json({ success: true, data: notes });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // POST /api/notes
  createNote: async (req, res) => {
    try {
      const { valeur, id_utilisateur, id_matiere } = req.body;

      if (valeur === undefined || id_utilisateur === undefined || id_matiere === undefined) {
        return res.status(400).json({
          success: false,
          message: "Les champs valeur, id_utilisateur et id_matiere sont obligatoires",
        });
      }

      const valeurNum = parseFloat(valeur);
      if (isNaN(valeurNum) || valeurNum < 0 || valeurNum > 20) {
        return res.status(400).json({
          success: false,
          message: "La valeur de la note doit être comprise entre 0 et 20",
        });
      }

      const utilisateur = await UtilisateurModel.findById(id_utilisateur);
      if (!utilisateur) {
        return res.status(404).json({ success: false, message: `Utilisateur #${id_utilisateur} introuvable` });
      }
      if (utilisateur.role !== "eleve") {
        return res.status(400).json({ success: false, message: "Seuls les élèves peuvent recevoir des notes" });
      }

      const matiere = await MatiereModel.findById(id_matiere);
      if (!matiere) {
        return res.status(404).json({ success: false, message: `Matière #${id_matiere} introuvable` });
      }

      const note = await NoteModel.create({ valeur: valeurNum, id_utilisateur, id_matiere });
      return res.status(201).json({ success: true, data: note });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // PUT /api/notes/:id
  updateNote: async (req, res) => {
    try {
      const { id } = req.params;
      const { valeur } = req.body;

      if (valeur === undefined) {
        return res.status(400).json({ success: false, message: "Le champ valeur est obligatoire" });
      }

      const valeurNum = parseFloat(valeur);
      if (isNaN(valeurNum) || valeurNum < 0 || valeurNum > 20) {
        return res.status(400).json({
          success: false,
          message: "La valeur de la note doit être comprise entre 0 et 20",
        });
      }

      const existing = await NoteModel.findById(id);
      if (!existing) {
        return res.status(404).json({ success: false, message: `Note #${id} introuvable` });
      }

      const note = await NoteModel.update(id, { valeur: valeurNum });
      return res.status(200).json({ success: true, data: note });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // DELETE /api/notes/:id
  deleteNote: async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await NoteModel.findById(id);
      if (!existing) {
        return res.status(404).json({ success: false, message: `Note #${id} introuvable` });
      }
      await NoteModel.delete(id);
      return res.status(200).json({ success: true, message: `Note #${id} supprimée avec succès` });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // ══════════════════════════════════════════
  //  BULLETINS
  // ══════════════════════════════════════════

  /**
   * GET /api/notes/bulletin/:idUtilisateur
   * Bulletin individuel d'un élève avec notes, moyenne, appréciation.
   */
  getBulletinUtilisateur: async (req, res) => {
    try {
      const { idUtilisateur } = req.params;
      const utilisateur = await UtilisateurModel.findById(idUtilisateur);
      if (!utilisateur) {
        return res.status(404).json({ success: false, message: `Utilisateur #${idUtilisateur} introuvable` });
      }
      if (utilisateur.role !== "eleve") {
        return res.status(400).json({ success: false, message: "Seuls les élèves ont un bulletin" });
      }

      const { notes, moyenne_generale, appreciation } = await NoteModel.getBulletinByUtilisateur(idUtilisateur);

      // Calculer le rang dans la classe si l'élève a une classe
      let rang = null;
      let total_eleves_classe = null;
      if (utilisateur.id_classe && moyenne_generale !== null) {
        const { bulletins } = await NoteModel.getBulletinClasse(utilisateur.id_classe);
        total_eleves_classe = bulletins.length;
        const found = bulletins.find(b => b.eleve.id === parseInt(idUtilisateur));
        if (found) rang = found.rang;
      }

      return res.status(200).json({
        success: true,
        data: {
          utilisateur,
          notes,
          moyenne_generale,
          appreciation,
          rang,
          total_eleves_classe,
        },
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  /**
   * GET /api/notes/bulletin/classe/:idClasse
   * Bulletin de toute la classe : chaque élève avec moyenne, rang, appréciation.
   */
  getBulletinClasse: async (req, res) => {
    try {
      const { idClasse } = req.params;

      const classe = await ClasseModel.findById(idClasse);
      if (!classe) {
        return res.status(404).json({ success: false, message: `Classe #${idClasse} introuvable` });
      }

      const { bulletins, stats_classe } = await NoteModel.getBulletinClasse(idClasse);

      return res.status(200).json({
        success: true,
        data: {
          classe,
          stats_classe,
          bulletins,
        },
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // ══════════════════════════════════════════
  //  STATISTIQUES
  // ══════════════════════════════════════════

  /**
   * GET /api/notes/stats
   * Statistiques globales de l'école.
   */
  getStatsGlobales: async (req, res) => {
    try {
      const stats = await NoteModel.getStatsGlobales();
      return res.status(200).json({ success: true, data: stats });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  /**
   * GET /api/notes/stats/classe/:idClasse
   * Statistiques d'une classe (moyenne, notes par matière, taux de réussite).
   */
  getStatsClasse: async (req, res) => {
    try {
      const { idClasse } = req.params;

      const classe = await ClasseModel.findById(idClasse);
      if (!classe) {
        return res.status(404).json({ success: false, message: `Classe #${idClasse} introuvable` });
      }

      const stats = await NoteModel.getStatsByClasse(idClasse);
      return res.status(200).json({
        success: true,
        data: { classe, ...stats },
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  /**
   * GET /api/notes/stats/matiere/:idMatiere
   * Statistiques d'une matière (moyenne, répartition par tranches).
   */
  getStatsMatiere: async (req, res) => {
    try {
      const { idMatiere } = req.params;

      const matiere = await MatiereModel.findById(idMatiere);
      if (!matiere) {
        return res.status(404).json({ success: false, message: `Matière #${idMatiere} introuvable` });
      }

      const stats = await NoteModel.getStatsByMatiere(idMatiere);
      return res.status(200).json({
        success: true,
        data: { matiere, ...stats },
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },
};

module.exports = NoteController;