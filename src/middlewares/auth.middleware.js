// ============================================
//  MIDDLEWARE : AUTHENTIFICATION JWT
//  Fichier : src/middlewares/auth.middleware.js
// ============================================

const jwt = require("jsonwebtoken");

/**
 * Middleware qui vérifie la présence et la validité du token JWT
 * dans le header Authorization de la requête.
 *
 * Le token doit être envoyé ainsi :
 *   Authorization: Bearer <token>
 *
 * @param {Object} req  - La requête HTTP
 * @param {Object} res  - La réponse HTTP
 * @param {Function} next - Passe au middleware suivant
 */
const verifyToken = (req, res, next) => {
  try {
    // Récupérer le header Authorization
    const authHeader = req.headers["authorization"];

    // Vérifier que le header existe
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Token manquant",
      });
    }

    // Extraire le token (format : "Bearer <token>")
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token manquant",
      });
    }

    // Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attacher le payload décodé à req.user pour les controllers suivants
    req.user = decoded;

    // Passer au middleware suivant
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Token invalide ou expiré",
    });
  }
};

/**
 * Middleware d'autorisation par rôle.
 * Vérifie que l'utilisateur connecté possède un rôle autorisé.
 *
 * Usage :
 *   router.delete("/:id", verifyToken, authorizeRoles("admin"), Controller.delete);
 *   router.get("/", verifyToken, authorizeRoles("admin", "prof"), Controller.getAll);
 *
 * @param  {...string} roles - Les rôles autorisés (ex: "admin", "prof", "eleve")
 * @returns {Function} Middleware Express
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Accès interdit : droits insuffisants",
      });
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };