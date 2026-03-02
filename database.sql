-- ============================================
--  SCRIPT SQL - ÉCOLE PRIMAIRE
--  Fichier : database.sql
--  Description : Création de la base de données
--                et de toutes les tables
-- ============================================

-- 1. Création de la base
CREATE DATABASE IF NOT EXISTS ecole_primaire 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 2. Suppression et recréation propre de l'utilisateur DB
DROP USER IF EXISTS 'ecole_user'@'localhost';
CREATE USER 'ecole_user'@'localhost' IDENTIFIED BY 'ecole';

-- 3. Attribution des droits
GRANT ALL PRIVILEGES ON ecole_primaire.* TO 'ecole_user'@'localhost';
FLUSH PRIVILEGES;

-- 4. Utilisation de la base
USE ecole_primaire;

-- ── Table : classe ──────────────────────────
CREATE TABLE IF NOT EXISTS classe (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  libelle VARCHAR(50) NOT NULL
);

-- ── Table : utilisateur ─────────────────────
CREATE TABLE IF NOT EXISTS utilisateur (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  nom             VARCHAR(100) NOT NULL,
  prenoms         VARCHAR(150) NOT NULL,
  numero_pere     VARCHAR(20),
  email_pere      VARCHAR(100),
  adress          VARCHAR(255),
  date_naissance  DATE,
  lieu_naissance  VARCHAR(150),
  date_creation   DATETIME DEFAULT NOW(),
  sexe            ENUM('M', 'F'),
  id_classe       INT,
  email           VARCHAR(100) NOT NULL UNIQUE,
  password        VARCHAR(255) NOT NULL,
  numero_tel      VARCHAR(20),
  role            ENUM('admin', 'prof', 'eleve') NOT NULL DEFAULT 'eleve',
  FOREIGN KEY (id_classe) REFERENCES classe(id) ON DELETE SET NULL
);

-- ── Table : matiere ─────────────────────────
CREATE TABLE IF NOT EXISTS matiere (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nom       VARCHAR(100) NOT NULL,
  id_classe INT,
  FOREIGN KEY (id_classe) REFERENCES classe(id) ON DELETE SET NULL
);

-- ── Table : note ────────────────────────────
CREATE TABLE IF NOT EXISTS note (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  valeur         DECIMAL(5, 2) NOT NULL CHECK (valeur >= 0 AND valeur <= 20),
  id_utilisateur INT NOT NULL,
  id_matiere     INT NOT NULL,
  FOREIGN KEY (id_utilisateur) REFERENCES utilisateur(id) ON DELETE CASCADE,
  FOREIGN KEY (id_matiere)     REFERENCES matiere(id)     ON DELETE CASCADE
);

-- ============================================
--  DONNÉES DE TEST
--  Note : les mots de passe seront hashés via
--  bcryptjs dans l'application. Pour insérer
--  des données de test, utilisez la route
--  POST /api/auth/register
-- ============================================

INSERT INTO classe (libelle) VALUES
  ('CP'), ('CE1'), ('CE2'), ('CM1'), ('CM2');

INSERT INTO matiere (nom, id_classe) VALUES
  ('Mathématiques', 1), ('Français', 1),
  ('Mathématiques', 2), ('Sciences', 2);