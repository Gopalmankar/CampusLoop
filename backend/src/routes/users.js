import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { CURRENT_USER_ID } from '../db/seedData.js';
import { notFound } from '../lib/errors.js';

const router = Router();

function mapUserRow(row) {
  return {
    id: row.id,
    name: row.name,
    branch: row.branch,
    year: row.year,
    collegeLabel: row.college_label,
    avatarColor: row.avatar_color,
    joinedAt: row.joined_at,
  };
}

router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM users ORDER BY id ASC').all();
  res.json(rows.map(mapUserRow));
});

router.get('/current', (_req, res, next) => {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(CURRENT_USER_ID);
  if (!row) {
    return next(notFound('Current seeded user not found.'));
  }
  return res.json(mapUserRow(row));
});

export default router;
