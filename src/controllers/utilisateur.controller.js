// ============================================
//  CONTRÔLEUR : UTILISATEUR
//  Fichier : src/controllers/utilisateur.controller.js
// ============================================

const UtilisateurModel = require("../models/utilisateur.model");
const ClasseModel = require("../models/classe.model");

const UtilisateurController = {

    /**
     * GET /api/utilisateurs
     * Retourne tous les utilisateurs.
     * Query param optionnel : ?role=admin|prof|eleve
     */
    getAll: async (req, res) => {
        try {
            const { role } = req.query;

            // Valider le rôle si fourni
            if (role && !["admin", "prof", "eleve"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Le rôle doit être 'admin', 'prof' ou 'eleve'",
                });
            }

            const utilisateurs = await UtilisateurModel.findAll(role || null);
            return res.status(200).json({ success: true, data: utilisateurs });
        } catch (error) {
            console.error("[getAll]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur lors de la récupération des utilisateurs",
            });
        }
    },

    /**
     * GET /api/utilisateurs/role/:role
     * Retourne les utilisateurs d'un rôle précis.
     */
    getByRole: async (req, res) => {
        try {
            const { role } = req.params;

            if (!["admin", "prof", "eleve"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Le rôle doit être 'admin', 'prof' ou 'eleve'",
                });
            }

            const utilisateurs = await UtilisateurModel.findAll(role);
            return res.status(200).json({ success: true, data: utilisateurs });
        } catch (error) {
            console.error("[getByRole]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur",
            });
        }
    },

    /**
     * GET /api/utilisateurs/classe/:idClasse
     * Retourne les utilisateurs d'une classe.
     * Query param optionnel : ?role=prof|eleve
     */
    getByClasse: async (req, res) => {
        try {
            const { idClasse } = req.params;
            const { role } = req.query;

            // Vérifier que la classe existe
            const classe = await ClasseModel.findById(idClasse);
            if (!classe) {
                return res.status(404).json({
                    success: false,
                    message: `Classe #${idClasse} introuvable`,
                });
            }

            const utilisateurs = await UtilisateurModel.findByClasse(idClasse, role || null);
            return res.status(200).json({ success: true, data: utilisateurs });
        } catch (error) {
            console.error("[getByClasse]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur",
            });
        }
    },

    /**
     * GET /api/utilisateurs/:id
     * Retourne un utilisateur par son id.
     */
    getById: async (req, res) => {
        try {
            const { id } = req.params;
            const utilisateur = await UtilisateurModel.findById(id);

            if (!utilisateur) {
                return res.status(404).json({
                    success: false,
                    message: `Utilisateur #${id} introuvable`,
                });
            }

            return res.status(200).json({ success: true, data: utilisateur });
        } catch (error) {
            console.error("[getById]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur",
            });
        }
    },

    /**
     * PUT /api/utilisateurs/:id
     * Met à jour un utilisateur (sans modifier le mot de passe).
     */
    update: async (req, res) => {
        try {
            const { id } = req.params;

            // Vérifier que l'utilisateur existe
            const existing = await UtilisateurModel.findById(id);
            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: `Utilisateur #${id} introuvable`,
                });
            }

            const { nom, prenoms, email, role } = req.body;

            // Validation des champs obligatoires
            if (!nom || !prenoms || !email) {
                return res.status(400).json({
                    success: false,
                    message: "Les champs nom, prenoms et email sont obligatoires",
                });
            }

            // Valider le rôle
            if (role && !["admin", "prof", "eleve"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Le rôle doit être 'admin', 'prof' ou 'eleve'",
                });
            }

            // Vérifier email unique si changé
            if (email !== existing.email) {
                const emailTaken = await UtilisateurModel.findByEmail(email);
                if (emailTaken) {
                    return res.status(409).json({
                        success: false,
                        message: "Cet email est déjà utilisé par un autre utilisateur",
                    });
                }
            }

            // Vérifier la classe si fournie
            if (req.body.id_classe) {
                const classe = await ClasseModel.findById(req.body.id_classe);
                if (!classe) {
                    return res.status(404).json({
                        success: false,
                        message: `Classe #${req.body.id_classe} introuvable`,
                    });
                }
            }

            // Valider le sexe pour les élèves
            if ((role === "eleve" || existing.role === "eleve") && req.body.sexe) {
                if (!["M", "F"].includes(req.body.sexe)) {
                    return res.status(400).json({
                        success: false,
                        message: "Le sexe doit être 'M' ou 'F'",
                    });
                }
            }

            const updated = await UtilisateurModel.update(id, {
                ...req.body,
                role: role || existing.role,
            });

            return res.status(200).json({
                success: true,
                message: "Utilisateur mis à jour avec succès",
                data: updated,
            });
        } catch (error) {
            console.error("[update]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur lors de la mise à jour",
            });
        }
    },

    /**
     * DELETE /api/utilisateurs/:id
     * Supprime un utilisateur.
     */
    delete: async (req, res) => {
        try {
            const { id } = req.params;

            const existing = await UtilisateurModel.findById(id);
            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: `Utilisateur #${id} introuvable`,
                });
            }

            await UtilisateurModel.delete(id);
            return res.status(200).json({
                success: true,
                message: `Utilisateur "${existing.nom} ${existing.prenoms}" supprimé avec succès`,
            });
        } catch (error) {
            console.error("[delete]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur lors de la suppression",
            });
        }
    },
};

module.exports = UtilisateurController;
