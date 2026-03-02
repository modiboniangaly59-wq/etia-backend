// ============================================
//  ROUTES : NOTE
//  Fichier : src/routes/note.routes.js
// ============================================

const express = require("express");
const router = express.Router();
const NoteController = require("../controllers/note.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

// ══════════════════════════════════════════
//  STATISTIQUES (déclarées en premier pour éviter conflits avec /:id)
// ══════════════════════════════════════════

/**
 * @route   GET /api/notes/stats
 * @desc    Statistiques globales de l'école
 * @access  Privé (admin, prof)
 */
router.get("/stats", verifyToken, authorizeRoles("admin", "prof"), NoteController.getStatsGlobales);

/**
 * @route   GET /api/notes/stats/classe/:idClasse
 * @desc    Statistiques d'une classe
 * @access  Privé (admin, prof)
 */
router.get("/stats/classe/:idClasse", verifyToken, authorizeRoles("admin", "prof"), NoteController.getStatsClasse);

/**
 * @route   GET /api/notes/stats/matiere/:idMatiere
 * @desc    Statistiques d'une matière
 * @access  Privé (admin, prof)
 */
router.get("/stats/matiere/:idMatiere", verifyToken, authorizeRoles("admin", "prof"), NoteController.getStatsMatiere);

// ══════════════════════════════════════════
//  BULLETINS
// ══════════════════════════════════════════

/**
 * @route   GET /api/notes/bulletin/classe/:idClasse
 * @desc    Bulletin de toute la classe (moyennes, rangs, appréciations)
 * @access  Privé (admin, prof)
 */
router.get("/bulletin/classe/:idClasse", verifyToken, authorizeRoles("admin", "prof"), NoteController.getBulletinClasse);

/**
 * @route   GET /api/notes/bulletin/:idUtilisateur
 * @desc    Bulletin individuel d'un élève (notes, moyenne, rang, appréciation)
 * @access  Privé (tous les rôles connectés)
 */
router.get("/bulletin/:idUtilisateur", verifyToken, NoteController.getBulletinUtilisateur);

// ══════════════════════════════════════════
//  NOTES — LECTURE
// ══════════════════════════════════════════

/**
 * @route   GET /api/notes
 * @desc    Lister toutes les notes
 * @access  Privé (admin, prof)
 */
router.get("/", verifyToken, authorizeRoles("admin", "prof"), NoteController.getAllNotes);

/**
 * @route   GET /api/notes/utilisateur/:idUtilisateur
 * @desc    Notes d'un utilisateur (élève) spécifique
 * @access  Privé (tous les rôles connectés)
 */
router.get("/utilisateur/:idUtilisateur", verifyToken, NoteController.getNotesByUtilisateur);

/**
 * @route   GET /api/notes/matiere/:idMatiere
 * @desc    Notes d'une matière spécifique
 * @access  Privé (admin, prof)
 */
router.get("/matiere/:idMatiere", verifyToken, authorizeRoles("admin", "prof"), NoteController.getNotesByMatiere);

/**
 * @route   GET /api/notes/:id
 * @desc    Obtenir une note par son id
 * @access  Privé (tous les rôles connectés)
 */
router.get("/:id", verifyToken, NoteController.getNoteById);

// ══════════════════════════════════════════
//  NOTES — ÉCRITURE
// ══════════════════════════════════════════

/**
 * @route   POST /api/notes
 * @desc    Ajouter une note
 * @access  Privé (admin, prof)
 */
router.post("/", verifyToken, authorizeRoles("admin", "prof"), NoteController.createNote);

/**
 * @route   PUT /api/notes/:id
 * @desc    Modifier une note
 * @access  Privé (admin, prof)
 */
router.put("/:id", verifyToken, authorizeRoles("admin", "prof"), NoteController.updateNote);

/**
 * @route   DELETE /api/notes/:id
 * @desc    Supprimer une note
 * @access  Privé (admin uniquement)
 */
router.delete("/:id", verifyToken, authorizeRoles("admin"), NoteController.deleteNote);

module.exports = router;
