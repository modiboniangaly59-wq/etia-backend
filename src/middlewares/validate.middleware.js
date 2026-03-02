// ============================================
//  MIDDLEWARE : VALIDATION DES DONNÉES
//  Fichier : src/middlewares/validate.middleware.js
// ============================================

const { validationResult } = require("express-validator");

/**
 * Middleware générique qui vérifie les résultats de validation
 * produits par express-validator.
 *
 * S'utilise APRÈS les règles de validation dans une route :
 *   router.post("/", [
 *     body("nom").notEmpty().withMessage("Le nom est obligatoire"),
 *     validate,
 *     MonController.create
 *   ]);
 *
 * @param {Object} req
 * @param {Object} res
 * @param {Function} next
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: "Erreurs de validation",
      errors: errors.array(),
    });
  }

  next();
};

module.exports = { validate };
