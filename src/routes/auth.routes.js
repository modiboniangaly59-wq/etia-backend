// ============================================
//  ROUTES : AUTHENTIFICATION
//  Fichier : src/routes/auth.routes.js
// ============================================

const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/auth.middleware");

/**
 * @route   POST /api/auth/register
 * @desc    Inscription d'un nouvel utilisateur
 * @access  Public
 */
router.post("/register", AuthController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Connexion (retourne un token JWT)
 * @access  Public
 */
router.post("/login", AuthController.login);

/**
 * @route   GET /api/auth/profile
 * @desc    Profil de l'utilisateur connecté
 * @access  Privé (token requis)
 */
router.get("/profile", verifyToken, AuthController.getProfile);

module.exports = router;
