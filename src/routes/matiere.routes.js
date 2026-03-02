// ============================================
//  ROUTES : MATIERE
//  Fichier : src/routes/matiere.routes.js
// ============================================

const express = require("express");
const router = express.Router();
const MatiereController = require("../controllers/matiere.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

/**
 * @route   GET /api/matieres
 * @desc    Lister toutes les matières
 * @access  Public
 */
router.get("/", MatiereController.getAllMatieres);

/**
 * @route   GET /api/matieres/classe/:idClasse
 * @desc    Lister les matières d'une classe
 * @access  Public
 */
router.get("/classe/:idClasse", MatiereController.getMatieresByClasse);

/**
 * @route   GET /api/matieres/:id
 * @desc    Obtenir une matière par son id
 * @access  Public
 */
router.get("/:id", MatiereController.getMatiereById);

/**
 * @route   POST /api/matieres
 * @desc    Créer une matière
 * @access  Privé (Admin uniquement)
 */
router.post("/", verifyToken, authorizeRoles("admin"), MatiereController.createMatiere);

/**
 * @route   PUT /api/matieres/:id
 * @desc    Modifier une matière
 * @access  Privé (Admin uniquement)
 */
router.put("/:id", verifyToken, authorizeRoles("admin"), MatiereController.updateMatiere);

/**
 * @route   DELETE /api/matieres/:id
 * @desc    Supprimer une matière
 * @access  Privé (Admin uniquement)
 */
router.delete("/:id", verifyToken, authorizeRoles("admin"), MatiereController.deleteMatiere);

module.exports = router;
