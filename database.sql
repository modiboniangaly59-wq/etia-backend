-- ============================================
--  MIGRATION V3 - ETIA
--  Absences + Calendrier + Notes/Trimestre + Photo
-- ============================================
USE ecole_primaire;

-- ── Table : absence ──────────────────────────
CREATE TABLE IF NOT EXISTS absence (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  id_eleve       INT NOT NULL,
  id_matiere     INT,
  id_prof        INT,
  date_absence   DATE NOT NULL,
  heure_debut    TIME,
  heure_fin      TIME,
  justifiee      BOOLEAN DEFAULT FALSE,
  motif          VARCHAR(255),
  date_creation  DATETIME DEFAULT NOW(),
  FOREIGN KEY (id_eleve)   REFERENCES utilisateur(id) ON DELETE CASCADE,
  FOREIGN KEY (id_matiere) REFERENCES matiere(id)     ON DELETE SET NULL,
  FOREIGN KEY (id_prof)    REFERENCES utilisateur(id) ON DELETE SET NULL
);

-- ── Table : evenement ────────────────────────
CREATE TABLE IF NOT EXISTS evenement (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  titre         VARCHAR(200) NOT NULL,
  description   TEXT,
  date_debut    DATETIME NOT NULL,
  date_fin      DATETIME,
  type          ENUM('examen','vacances','reunion','autre') DEFAULT 'autre',
  id_classe     INT,
  couleur       VARCHAR(7) DEFAULT '#6070f0',
  date_creation DATETIME DEFAULT NOW(),
  FOREIGN KEY (id_classe) REFERENCES classe(id) ON DELETE SET NULL
);

-- ── Colonne photo dans utilisateur ───────────
ALTER TABLE utilisateur ADD COLUMN photo VARCHAR(255) DEFAULT NULL;

-- ── Données de test ───────────────────────────
INSERT IGNORE INTO evenement (titre, description, date_debut, date_fin, type, couleur) VALUES
  ('Examens du 2ème trimestre', 'Examens de fin de trimestre', '2025-03-24 08:00:00', '2025-03-28 17:00:00', 'examen', '#f43f5e'),
  ('Vacances de Pâques', 'Congé scolaire', '2025-04-01 00:00:00', '2025-04-07 00:00:00', 'vacances', '#3a9660'),
  ('Réunion des parents', 'Réunion parents-professeurs', '2025-03-20 18:00:00', '2025-03-20 20:00:00', 'reunion', '#f59e0b');