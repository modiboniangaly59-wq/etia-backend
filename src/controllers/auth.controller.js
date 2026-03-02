// ============================================
//  CONTRÔLEUR : AUTHENTIFICATION
//  Fichier : src/controllers/auth.controller.js
// ============================================

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const UtilisateurModel = require("../models/utilisateur.model");

const AuthController = {

    /**
     * POST /api/auth/register
     * Inscription d'un nouvel utilisateur.
     */
    register: async (req, res) => {
        try {
            const { nom, prenoms, email, password, role } = req.body;

            // Validation des champs obligatoires
            if (!nom || !prenoms || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Les champs nom, prenoms, email et password sont obligatoires",
                });
            }

            // Vérifier unicité de l'email
            const existing = await UtilisateurModel.findByEmail(email);
            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Cet email est déjà utilisé",
                });
            }

            // Valider le rôle si fourni
            const validRoles = ["admin", "prof", "eleve"];
            if (role && !validRoles.includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Le rôle doit être 'admin', 'prof' ou 'eleve'",
                });
            }

            // Hasher le mot de passe
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // Créer l'utilisateur
            const newUser = await UtilisateurModel.create({
                ...req.body,
                password: hashedPassword,
            });

            // Ne pas retourner le password
            const { password: _, ...userWithoutPassword } = newUser;

            return res.status(201).json({
                success: true,
                message: "Utilisateur créé avec succès",
                data: userWithoutPassword,
            });
        } catch (error) {
            console.error("[register]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur lors de l'inscription",
                error: error.message,
            });
        }
    },

    /**
     * POST /api/auth/login
     * Connexion et génération du token JWT.
     */
    login: async (req, res) => {
        try {
            const { email, password } = req.body;

            // Validation
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Email et mot de passe sont obligatoires",
                });
            }

            // Rechercher l'utilisateur par email
            const user = await UtilisateurModel.findByEmail(email);
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Email ou mot de passe incorrect",
                });
            }

            // Vérifier le mot de passe
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Email ou mot de passe incorrect",
                });
            }

            // Générer le token JWT
            const payload = {
                id: user.id,
                email: user.email,
                role: user.role,
            };

            const token = jwt.sign(payload, process.env.JWT_SECRET, {
                expiresIn: process.env.JWT_EXPIRES_IN || "24h",
            });

            return res.status(200).json({
                success: true,
                message: "Connexion réussie",
                data: {
                    token,
                    user: {
                        id: user.id,
                        nom: user.nom,
                        prenoms: user.prenoms,
                        email: user.email,
                        role: user.role,
                    },
                },
            });
        } catch (error) {
            console.error("[login]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur lors de la connexion",
                error: error.message,
            });
        }
    },

    /**
     * GET /api/auth/profile
     * Retourne le profil de l'utilisateur connecté.
     * Nécessite verifyToken.
     */
    getProfile: async (req, res) => {
        try {
            const user = await UtilisateurModel.findById(req.user.id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Utilisateur introuvable",
                });
            }

            return res.status(200).json({
                success: true,
                data: user,
            });
        } catch (error) {
            console.error("[getProfile]", error);
            return res.status(500).json({
                success: false,
                message: "Erreur serveur",
                error: error.message,
            });
        }
    },
};

module.exports = AuthController;
