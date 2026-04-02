// ============================================
//  ROUTES : ABSENCE
//  Fichier : src/routes/absence.routes.js
// ============================================
const express = require("express");
const router  = express.Router();
const AbsenceController = require("../controllers/absence.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

router.get("/",                    verifyToken, authorizeRoles("admin","prof"), AbsenceController.getAll);
router.get("/eleve/:idEleve",      verifyToken, AbsenceController.getByEleve);
router.get("/classe/:idClasse",    verifyToken, authorizeRoles("admin","prof"), AbsenceController.getByClasse);
router.post("/",                   verifyToken, authorizeRoles("admin","prof"), AbsenceController.create);
router.put("/:id",                 verifyToken, authorizeRoles("admin","prof"), AbsenceController.update);
router.delete("/:id",              verifyToken, authorizeRoles("admin","prof"), AbsenceController.delete);

module.exports = router;
