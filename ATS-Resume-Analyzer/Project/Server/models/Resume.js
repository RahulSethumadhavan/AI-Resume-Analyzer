import db from "../db.js";

export function findResumesByUserId(userId) {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT * FROM resumes WHERE user_id = ? ORDER BY created_at DESC",
      [userId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
}

export function createResume(userId, text, atsScore, suggestions) {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO resumes (user_id, text, ats_score, suggestions) VALUES (?, ?, ?, ?)",
      [userId, text, atsScore, JSON.stringify(suggestions)],
      function (err) {
        if (err) reject(err);
        else {
          resolve({
            id: this.lastID,
            user_id: userId,
            text,
            ats_score: atsScore,
            suggestions
          });
        }
      }
    );
  });
}

export function getResumeById(id) {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM resumes WHERE id = ?", [id], (err, row) => {
      if (err) reject(err);
      else {
        if (row && row.suggestions) {
          row.suggestions = JSON.parse(row.suggestions);
        }
        resolve(row);
      }
    });
  });
}

export default { findResumesByUserId, createResume, getResumeById };