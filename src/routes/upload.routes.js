// ============================================
//  ROUTES : UPLOAD PHOTO
//  Fichier : src/routes/upload.routes.js
// ============================================
const express  = require('express')
const router   = express.Router()
const multer   = require('multer')
const path     = require('path')
const fs       = require('fs')
const { pool } = require('../config/db')
const { verifyToken } = require('../middlewares/auth.middleware')

// Dossier de stockage des photos
const uploadDir = path.join(__dirname, '../../uploads/photos')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

// Config multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, 'user_' + req.params.id + '_' + Date.now() + ext)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (allowed.includes(file.mimetype)) cb(null, true)
    else cb(new Error('Format non supporté. Utilisez JPG, PNG ou WEBP'))
  }
})

// POST /api/upload/photo/:id
router.post('/photo/:id', verifyToken, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Aucun fichier reçu' })

    const photoUrl = '/uploads/photos/' + req.file.filename

    // Supprimer l'ancienne photo si elle existe
    const [[user]] = await pool.query('SELECT photo FROM utilisateur WHERE id = ?', [req.params.id])
    if (user?.photo) {
      const oldPath = path.join(__dirname, '../..', user.photo)
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath)
    }

    // Mettre à jour la BDD
    await pool.query('UPDATE utilisateur SET photo = ? WHERE id = ?', [photoUrl, req.params.id])

    return res.status(200).json({ success: true, message: 'Photo mise à jour', data: { photo: photoUrl } })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erreur upload', error: error.message })
  }
})

// DELETE /api/upload/photo/:id
router.delete('/photo/:id', verifyToken, async (req, res) => {
  try {
    const [[user]] = await pool.query('SELECT photo FROM utilisateur WHERE id = ?', [req.params.id])
    if (user?.photo) {
      const oldPath = path.join(__dirname, '../..', user.photo)
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath)
      await pool.query('UPDATE utilisateur SET photo = NULL WHERE id = ?', [req.params.id])
    }
    return res.status(200).json({ success: true, message: 'Photo supprimée' })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erreur', error: error.message })
  }
})

module.exports = router
