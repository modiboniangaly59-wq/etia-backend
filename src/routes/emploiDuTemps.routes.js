// ============================================
//  ROUTES : EMPLOI DU TEMPS
//  Fichier : src/routes/emploiDuTemps.routes.js
// ============================================
const express = require("express");
const router  = express.Router();
const EmploiDuTempsController = require("../controllers/emploiDuTemps.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");
const { logAction } = require("../middlewares/historique.middleware");

// Lecture
router.get("/",                    verifyToken, EmploiDuTempsController.getAll);
router.get("/classe/:idClasse",    verifyToken, EmploiDuTempsController.getByClasse);
router.get("/prof/:idProf",        verifyToken, EmploiDuTempsController.getByProf);

// Écriture — admin seulement
router.post("/",       verifyToken, authorizeRoles("admin"), logAction("emploi_du_temps","CREATE"), EmploiDuTempsController.create);
router.put("/:id",     verifyToken, authorizeRoles("admin"), logAction("emploi_du_temps","UPDATE"), EmploiDuTempsController.update);
router.delete("/:id",  verifyToken, authorizeRoles("admin"), logAction("emploi_du_temps","DELETE"), EmploiDuTempsController.delete);

module.exports = router;
