// ============================================
//  ROUTES : UTILISATEUR
//  Fichier : src/routes/utilisateur.routes.js
// ============================================

const express = require("express");
const router = express.Router();
const UtilisateurController = require("../controllers/utilisateur.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

/**
 * @route   GET /api/utilisateurs
 * @desc    Lister tous les utilisateurs (filtrage par ?role=admin|prof|eleve)
 * @access  Privé (admin, prof)
 */
router.get("/", verifyToken, authorizeRoles("admin", "prof"), UtilisateurController.getAll);

/**
 * @route   GET /api/utilisateurs/role/:role
 * @desc    Lister les utilisateurs par rôle
 * @access  Privé (admin, prof)
 */
router.get("/role/:role", verifyToken, authorizeRoles("admin", "prof"), UtilisateurController.getByRole);

/**
 * @route   GET /api/utilisateurs/classe/:idClasse
 * @desc    Lister les utilisateurs d'une classe
 * @access  Privé (admin, prof)
 */
router.get("/classe/:idClasse", verifyToken, authorizeRoles("admin", "prof"), UtilisateurController.getByClasse);

/**
 * @route   GET /api/utilisateurs/:id
 * @desc    Obtenir un utilisateur par son id
 * @access  Privé (tous les rôles connectés)
 */
router.get("/:id", verifyToken, UtilisateurController.getById);

/**
 * @route   PUT /api/utilisateurs/:id
 * @desc    Modifier un utilisateur
 * @access  Privé (admin)
 */
router.put("/:id", verifyToken, authorizeRoles("admin"), UtilisateurController.update);

/**
 * @route   DELETE /api/utilisateurs/:id
 * @desc    Supprimer un utilisateur
 * @access  Privé (admin uniquement)
 */
router.delete("/:id", verifyToken, authorizeRoles("admin"), UtilisateurController.delete);

module.exports = router;
