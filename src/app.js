// ============================================
//  POINT D'ENTRÉE - VERSION 3
//  Fichier : src/app.js
// ============================================
const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");
const path    = require("path");
require("dotenv").config();

const app = express();

app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ── Fichiers statiques (photos uploadées) ──
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── Routes V1 ─────────────────────────────
const authRoutes        = require("./routes/auth.routes");
const utilisateurRoutes = require("./routes/utilisateur.routes");
const classeRoutes      = require("./routes/classe.routes");
const matiereRoutes     = require("./routes/matiere.routes");
const noteRoutes        = require("./routes/note.routes");

// ── Routes V2 ─────────────────────────────
const trimestreRoutes     = require("./routes/trimestre.routes");
const emploiDuTempsRoutes = require("./routes/emploiDuTemps.routes");
const messageRoutes       = require("./routes/message.routes");
const historiqueRoutes    = require("./routes/historique.routes");

// ── Routes V3 ─────────────────────────────
const absenceRoutes   = require("./routes/absence.routes");
const evenementRoutes = require("./routes/evenement.routes");

// ── Routes Photo ───────────────────────────
const uploadRoutes = require("./routes/upload.routes");

const { errorHandler } = require("./middlewares/error.middleware");

// ── Montage ───────────────────────────────
app.use("/api/auth",            authRoutes);
app.use("/api/utilisateurs",    utilisateurRoutes);
app.use("/api/classes",         classeRoutes);
app.use("/api/matieres",        matiereRoutes);
app.use("/api/notes",           noteRoutes);
app.use("/api/trimestres",      trimestreRoutes);
app.use("/api/emploi-du-temps", emploiDuTempsRoutes);
app.use("/api/messages",        messageRoutes);
app.use("/api/historique",      historiqueRoutes);
app.use("/api/absences",        absenceRoutes);
app.use("/api/evenements",      evenementRoutes);
app.use("/api/search",          evenementRoutes);
app.use("/api/upload",          uploadRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "API ETIA v3 operationnelle",
    version: "3.0",
    endpoints: [
      "/api/auth", "/api/utilisateurs", "/api/classes", "/api/matieres",
      "/api/notes", "/api/trimestres", "/api/emploi-du-temps",
      "/api/messages", "/api/historique", "/api/absences",
      "/api/evenements", "/api/search", "/api/upload"
    ]
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  const { testConnection } = require("./config/db");
  await testConnection();
  console.log("Serveur ETIA v3 demarre sur http://localhost:" + PORT);
});

module.exports = app;