// ============================================
//  ROUTES : HISTORIQUE
//  Fichier : src/routes/historique.routes.js
// ============================================
const express = require("express");
const router  = express.Router();
const HistoriqueController = require("../controllers/historique.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

router.get("/",                      verifyToken, authorizeRoles("admin"), HistoriqueController.getAll);
router.get("/moi",                   verifyToken, HistoriqueController.getMine);
router.get("/ressource/:ressource",  verifyToken, authorizeRoles("admin"), HistoriqueController.getByRessource);
router.delete("/cleanup",            verifyToken, authorizeRoles("admin"), HistoriqueController.cleanup);

module.exports = router;
