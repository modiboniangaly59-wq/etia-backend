// ============================================
//  ROUTES : CLASSE
//  Fichier : src/routes/classe.routes.js
// ============================================

const express = require("express");
const router = express.Router();
const ClasseController = require("../controllers/classe.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

/**
 * @route   GET /api/classes
 * @desc    Lister toutes les classes
 * @access  Public
 */
router.get("/", ClasseController.getAllClasses);

/**
 * @route   GET /api/classes/:id
 * @desc    Obtenir une classe par son id
 * @access  Public
 */
router.get("/:id", ClasseController.getClasseById);

/**
 * @route   POST /api/classes
 * @desc    Créer une nouvelle classe
 * @access  Privé (Admin uniquement)
 */
router.post("/", verifyToken, authorizeRoles("admin"), ClasseController.createClasse);

/**
 * @route   PUT /api/classes/:id
 * @desc    Modifier une classe
 * @access  Privé (Admin uniquement)
 */
router.put("/:id", verifyToken, authorizeRoles("admin"), ClasseController.updateClasse);

/**
 * @route   DELETE /api/classes/:id
 * @desc    Supprimer une classe
 * @access  Privé (Admin uniquement)
 */
router.delete("/:id", verifyToken, authorizeRoles("admin"), ClasseController.deleteClasse);

module.exports = router;
