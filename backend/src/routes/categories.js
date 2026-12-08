import { Router } from 'express';
import { getDb } from '../db/connection.js';

const router = Router();

function mapCategoryRow(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    iconName: row.icon_name,
  };
}

router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM categories').all();
  res.json(rows.map(mapCategoryRow));
});

export default router;
