// ============================================
//  ROUTES : MESSAGE
//  Fichier : src/routes/message.routes.js
// ============================================
const express = require("express");
const router  = express.Router();
const MessageController = require("../controllers/message.controller");
const { verifyToken } = require("../middlewares/auth.middleware");

router.get("/recus",    verifyToken, MessageController.getReceived);
router.get("/envoyes",  verifyToken, MessageController.getSent);
router.get("/non-lus",  verifyToken, MessageController.getUnreadCount);
router.get("/:id",      verifyToken, MessageController.getById);
router.post("/",        verifyToken, MessageController.send);
router.delete("/:id",   verifyToken, MessageController.delete);

module.exports = router;
