// ============================================
//  MODÈLE : NOTE
//  Fichier : src/models/note.model.js
//  Table   : note(id, valeur, id_utilisateur, id_matiere)
// ============================================

const { pool } = require("../config/db");

const NoteModel = {

  // ══════════════════════════════════════════
  //  CRUD DE BASE
  // ══════════════════════════════════════════

  // Toutes les notes avec nom utilisateur et matière
  findAll: async () => {
    const [rows] = await pool.query(`
      SELECT n.id, n.valeur,
             n.id_utilisateur, CONCAT(u.nom, ' ', u.prenoms) AS eleve,
             n.id_matiere, m.nom AS matiere
      FROM note n
      JOIN utilisateur u ON n.id_utilisateur = u.id
      JOIN matiere     m ON n.id_matiere     = m.id
      ORDER BY n.id
    `);
    return rows;
  },

  // Une note par ID
  findById: async (id) => {
    const [rows] = await pool.query(`
      SELECT n.id, n.valeur,
             n.id_utilisateur, CONCAT(u.nom, ' ', u.prenoms) AS eleve,
             n.id_matiere, m.nom AS matiere
      FROM note n
      JOIN utilisateur u ON n.id_utilisateur = u.id
      JOIN matiere     m ON n.id_matiere     = m.id
      WHERE n.id = ?
    `, [id]);
    return rows[0] ?? null;
  },

  // Notes d'un utilisateur (élève)
  findByUtilisateur: async (idUtilisateur) => {
    const [rows] = await pool.query(`
      SELECT n.id, n.valeur,
             n.id_matiere, m.nom AS matiere
      FROM note n
      JOIN matiere m ON n.id_matiere = m.id
      WHERE n.id_utilisateur = ?
      ORDER BY m.nom
    `, [idUtilisateur]);
    return rows;
  },

  // Notes d'une matière
  findByMatiere: async (idMatiere) => {
    const [rows] = await pool.query(`
      SELECT n.id, n.valeur,
             n.id_utilisateur, CONCAT(u.nom, ' ', u.prenoms) AS eleve
      FROM note n
      JOIN utilisateur u ON n.id_utilisateur = u.id
      WHERE n.id_matiere = ?
      ORDER BY u.nom, u.prenoms
    `, [idMatiere]);
    return rows;
  },

  // Créer une note
  create: async (data) => {
    const { valeur, id_utilisateur, id_matiere } = data;
    const [result] = await pool.query(
      `INSERT INTO note (valeur, id_utilisateur, id_matiere) VALUES (?, ?, ?)`,
      [valeur, id_utilisateur, id_matiere]
    );
    return await NoteModel.findById(result.insertId);
  },

  // Mettre à jour une note
  update: async (id, data) => {
    const { valeur } = data;
    await pool.query(`UPDATE note SET valeur = ? WHERE id = ?`, [valeur, id]);
    return await NoteModel.findById(id);
  },

  // Supprimer une note
  delete: async (id) => {
    const note = await NoteModel.findById(id);
    await pool.query(`DELETE FROM note WHERE id = ?`, [id]);
    return note;
  },

  // ══════════════════════════════════════════
  //  BULLETINS
  // ══════════════════════════════════════════

  /**
   * Bulletin individuel d'un élève avec moyenne, appréciation et rang.
   */
  getBulletinByUtilisateur: async (idUtilisateur) => {
    // Notes de l'élève
    const notes = await NoteModel.findByUtilisateur(idUtilisateur);

    let moyenne_generale = null;
    let appreciation = null;

    if (notes.length > 0) {
      const somme = notes.reduce((acc, n) => acc + parseFloat(n.valeur), 0);
      moyenne_generale = parseFloat((somme / notes.length).toFixed(2));
      appreciation = NoteModel._getAppreciation(moyenne_generale);
    }

    return { notes, moyenne_generale, appreciation };
  },

  /**
   * Bulletin de classe : tous les élèves d'une classe avec leurs moyennes,
   * classés par rang.
   */
  getBulletinClasse: async (idClasse) => {
    // Récupérer tous les élèves de la classe
    const [eleves] = await pool.query(`
      SELECT u.id, u.nom, u.prenoms, u.sexe
      FROM utilisateur u
      WHERE u.id_classe = ? AND u.role = 'eleve'
      ORDER BY u.nom ASC
    `, [idClasse]);

    // Calculer la moyenne de chaque élève
    const bulletins = [];
    for (const eleve of eleves) {
      const notes = await NoteModel.findByUtilisateur(eleve.id);
      let moyenne = null;
      let appreciation = null;

      if (notes.length > 0) {
        const somme = notes.reduce((acc, n) => acc + parseFloat(n.valeur), 0);
        moyenne = parseFloat((somme / notes.length).toFixed(2));
        appreciation = NoteModel._getAppreciation(moyenne);
      }

      bulletins.push({
        eleve: { id: eleve.id, nom: eleve.nom, prenoms: eleve.prenoms, sexe: eleve.sexe },
        notes,
        moyenne,
        appreciation,
      });
    }

    // Trier par moyenne décroissante pour le classement
    bulletins.sort((a, b) => (b.moyenne ?? -1) - (a.moyenne ?? -1));

    // Ajouter le rang
    bulletins.forEach((b, index) => {
      b.rang = b.moyenne !== null ? index + 1 : null;
    });

    // Stats de classe
    const moyennes = bulletins.filter(b => b.moyenne !== null).map(b => b.moyenne);
    const stats_classe = moyennes.length > 0 ? {
      moyenne_classe: parseFloat((moyennes.reduce((a, b) => a + b, 0) / moyennes.length).toFixed(2)),
      meilleure_moyenne: Math.max(...moyennes),
      plus_basse_moyenne: Math.min(...moyennes),
      nombre_eleves: eleves.length,
      nombre_notes: moyennes.length,
    } : null;

    return { bulletins, stats_classe };
  },

  // ══════════════════════════════════════════
  //  STATISTIQUES
  // ══════════════════════════════════════════

  /**
   * Statistiques globales de l'école.
   */
  getStatsGlobales: async () => {
    // Nombre total de notes
    const [[{ total_notes }]] = await pool.query(`SELECT COUNT(*) AS total_notes FROM note`);

    // Moyenne générale de l'école
    const [[{ moyenne_ecole }]] = await pool.query(`
      SELECT ROUND(AVG(valeur), 2) AS moyenne_ecole FROM note
    `);

    // Note la plus haute / basse
    const [[{ note_max, note_min }]] = await pool.query(`
      SELECT MAX(valeur) AS note_max, MIN(valeur) AS note_min FROM note
    `);

    // Nombre d'élèves avec au moins une note
    const [[{ eleves_notes }]] = await pool.query(`
      SELECT COUNT(DISTINCT id_utilisateur) AS eleves_notes FROM note
    `);

    // Nombre total d'élèves
    const [[{ total_eleves }]] = await pool.query(`
      SELECT COUNT(*) AS total_eleves FROM utilisateur WHERE role = 'eleve'
    `);

    // Nombre de profs et admins
    const [[{ total_profs }]] = await pool.query(`
      SELECT COUNT(*) AS total_profs FROM utilisateur WHERE role = 'prof'
    `);
    const [[{ total_admins }]] = await pool.query(`
      SELECT COUNT(*) AS total_admins FROM utilisateur WHERE role = 'admin'
    `);

    // Nombre de classes et matières
    const [[{ total_classes }]] = await pool.query(`SELECT COUNT(*) AS total_classes FROM classe`);
    const [[{ total_matieres }]] = await pool.query(`SELECT COUNT(*) AS total_matieres FROM matiere`);

    // Taux de réussite (moyenne >= 10)
    const [[{ reussis }]] = await pool.query(`
      SELECT COUNT(*) AS reussis FROM (
        SELECT id_utilisateur, AVG(valeur) AS moy
        FROM note
        GROUP BY id_utilisateur
        HAVING moy >= 10
      ) AS t
    `);

    const taux_reussite = eleves_notes > 0
      ? parseFloat(((reussis / eleves_notes) * 100).toFixed(1))
      : null;

    return {
      total_eleves,
      total_profs,
      total_admins,
      total_classes,
      total_matieres,
      total_notes,
      moyenne_ecole: moyenne_ecole ? parseFloat(moyenne_ecole) : null,
      note_max: note_max ? parseFloat(note_max) : null,
      note_min: note_min ? parseFloat(note_min) : null,
      eleves_avec_notes: eleves_notes,
      taux_reussite,
    };
  },

  /**
   * Statistiques d'une classe.
   */
  getStatsByClasse: async (idClasse) => {
    // Moyenne de la classe
    const [[stats]] = await pool.query(`
      SELECT 
        COUNT(DISTINCT n.id_utilisateur) AS nombre_eleves,
        COUNT(n.id) AS nombre_notes,
        ROUND(AVG(n.valeur), 2) AS moyenne_classe,
        MAX(n.valeur) AS note_max,
        MIN(n.valeur) AS note_min
      FROM note n
      JOIN utilisateur u ON n.id_utilisateur = u.id
      WHERE u.id_classe = ? AND u.role = 'eleve'
    `, [idClasse]);

    // Moyenne par matière dans cette classe
    const [parMatiere] = await pool.query(`
      SELECT 
        m.id AS id_matiere,
        m.nom AS matiere,
        COUNT(n.id) AS nombre_notes,
        ROUND(AVG(n.valeur), 2) AS moyenne,
        MAX(n.valeur) AS note_max,
        MIN(n.valeur) AS note_min
      FROM note n
      JOIN utilisateur u ON n.id_utilisateur = u.id
      JOIN matiere m ON n.id_matiere = m.id
      WHERE u.id_classe = ? AND u.role = 'eleve'
      GROUP BY m.id, m.nom
      ORDER BY m.nom
    `, [idClasse]);

    // Taux de réussite de la classe
    const [[{ total }]] = await pool.query(`
      SELECT COUNT(DISTINCT id_utilisateur) AS total
      FROM note n
      JOIN utilisateur u ON n.id_utilisateur = u.id
      WHERE u.id_classe = ? AND u.role = 'eleve'
    `, [idClasse]);

    const [[{ reussis }]] = await pool.query(`
      SELECT COUNT(*) AS reussis FROM (
        SELECT n.id_utilisateur, AVG(n.valeur) AS moy
        FROM note n
        JOIN utilisateur u ON n.id_utilisateur = u.id
        WHERE u.id_classe = ? AND u.role = 'eleve'
        GROUP BY n.id_utilisateur
        HAVING moy >= 10
      ) AS t
    `, [idClasse]);

    const taux_reussite = total > 0
      ? parseFloat(((reussis / total) * 100).toFixed(1))
      : null;

    return {
      nombre_eleves: stats.nombre_eleves,
      nombre_notes: stats.nombre_notes,
      moyenne_classe: stats.moyenne_classe ? parseFloat(stats.moyenne_classe) : null,
      note_max: stats.note_max ? parseFloat(stats.note_max) : null,
      note_min: stats.note_min ? parseFloat(stats.note_min) : null,
      taux_reussite,
      par_matiere: parMatiere.map(m => ({
        ...m,
        moyenne: m.moyenne ? parseFloat(m.moyenne) : null,
        note_max: m.note_max ? parseFloat(m.note_max) : null,
        note_min: m.note_min ? parseFloat(m.note_min) : null,
      })),
    };
  },

  /**
   * Statistiques d'une matière.
   */
  getStatsByMatiere: async (idMatiere) => {
    const [[stats]] = await pool.query(`
      SELECT 
        COUNT(n.id) AS nombre_notes,
        COUNT(DISTINCT n.id_utilisateur) AS nombre_eleves,
        ROUND(AVG(n.valeur), 2) AS moyenne,
        MAX(n.valeur) AS note_max,
        MIN(n.valeur) AS note_min
      FROM note n
      WHERE n.id_matiere = ?
    `, [idMatiere]);

    // Répartition par tranche
    const [tranches] = await pool.query(`
      SELECT 
        CASE 
          WHEN valeur >= 16 THEN 'Très Bien (16-20)'
          WHEN valeur >= 14 THEN 'Bien (14-15.99)'
          WHEN valeur >= 12 THEN 'Assez Bien (12-13.99)'
          WHEN valeur >= 10 THEN 'Passable (10-11.99)'
          ELSE 'Insuffisant (0-9.99)'
        END AS tranche,
        COUNT(*) AS nombre
      FROM note
      WHERE id_matiere = ?
      GROUP BY tranche
      ORDER BY MIN(valeur) DESC
    `, [idMatiere]);

    return {
      nombre_notes: stats.nombre_notes,
      nombre_eleves: stats.nombre_eleves,
      moyenne: stats.moyenne ? parseFloat(stats.moyenne) : null,
      note_max: stats.note_max ? parseFloat(stats.note_max) : null,
      note_min: stats.note_min ? parseFloat(stats.note_min) : null,
      repartition: tranches,
    };
  },

  // ══════════════════════════════════════════
  //  UTILITAIRES
  // ══════════════════════════════════════════

  /**
   * Retourne une appréciation textuelle en fonction de la moyenne.
   */
  _getAppreciation: (moyenne) => {
    if (moyenne >= 16) return "Très Bien";
    if (moyenne >= 14) return "Bien";
    if (moyenne >= 12) return "Assez Bien";
    if (moyenne >= 10) return "Passable";
    return "Insuffisant";
  },
};

module.exports = NoteModel;