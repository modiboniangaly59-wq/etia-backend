// ============================================
//  ROUTES : TRIMESTRE
//  Fichier : src/routes/trimestre.routes.js
// ============================================
const express = require("express");
const router  = express.Router();
const TrimestreController = require("../controllers/trimestre.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");
const { logAction } = require("../middlewares/historique.middleware");

// Lecture — tous les connectés
router.get("/",          verifyToken, TrimestreController.getAll);
router.get("/actif",     verifyToken, TrimestreController.getActif);
router.get("/:id",       verifyToken, TrimestreController.getById);
router.get("/:id/stats", verifyToken, authorizeRoles("admin","prof"), TrimestreController.getStats);

// Écriture — admin seulement
router.post("/",               verifyToken, authorizeRoles("admin"), logAction("trimestre","CREATE"), TrimestreController.create);
router.put("/:id",             verifyToken, authorizeRoles("admin"), logAction("trimestre","UPDATE"), TrimestreController.update);
router.patch("/:id/actif",     verifyToken, authorizeRoles("admin"), TrimestreController.setActif);
router.delete("/:id",          verifyToken, authorizeRoles("admin"), logAction("trimestre","DELETE"), TrimestreController.delete);

module.exports = router;
