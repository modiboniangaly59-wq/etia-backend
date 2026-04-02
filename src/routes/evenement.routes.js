// ============================================
//  ROUTES : EVENEMENT + RECHERCHE GLOBALE
//  Fichier : src/routes/evenement.routes.js
// ============================================
const express = require("express");
const router  = express.Router();
const EvenementController = require("../controllers/evenement.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

// Recherche globale — accessible à tous
router.get("/search", verifyToken, EvenementController.search);

// Calendrier
router.get("/",       verifyToken, EvenementController.getAll);
router.get("/:id",    verifyToken, EvenementController.getById);
router.post("/",      verifyToken, authorizeRoles("admin"), EvenementController.create);
router.put("/:id",    verifyToken, authorizeRoles("admin"), EvenementController.update);
router.delete("/:id", verifyToken, authorizeRoles("admin"), EvenementController.delete);

module.exports = router;
