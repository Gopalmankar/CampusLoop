import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb, runInTransaction } from '../db/connection.js';
import { badRequest, conflict, notFound } from '../lib/errors.js';
import {
  validateCreateListing,
  validateListingStatusBody,
} from '../lib/validate.js';

const router = Router();

function mapListingRow(row) {
  const mapped = {
    id: row.id,
    title: row.title,
    description: row.description,
    categoryId: row.category_id,
    condition: row.condition,
    listingType: row.listing_type,
    price: row.price,
    sellerId: row.seller_id,
    branch: row.branch,
    semesterRelevance: row.semester_relevance,
    createdAt: row.created_at,
    status: row.status,
  };
  if (row.image_url) {
    mapped.imageUrl = row.image_url;
  }
  return mapped;
}

const SORT_SQL = {
  newest: 'ORDER BY l.created_at DESC',
  'price-asc': 'ORDER BY l.price ASC, l.created_at DESC',
  'price-desc': 'ORDER BY l.price DESC, l.created_at DESC',
  'free-first':
    "ORDER BY CASE WHEN l.listing_type = 'free' THEN 0 ELSE 1 END ASC, l.created_at DESC",
};

router.get('/', (req, res) => {
  const db = getDb();
  const {
    q,
    category,
    type,
    minPrice,
    maxPrice,
    condition,
    branch,
    sellerId,
    status,
    sort = 'newest',
  } = req.query;

  const where = [];
  const params = [];

  if (typeof category === 'string' && category && category !== 'all') {
    where.push('l.category_id = ?');
    params.push(category);
  }

  if (type === 'free' || type === 'sale') {
    where.push('l.listing_type = ?');
    params.push(type);
  }

  if (typeof condition === 'string' && condition && condition !== 'all') {
    where.push('l.condition = ?');
    params.push(condition);
  }

  if (typeof branch === 'string' && branch && branch !== 'all') {
    where.push('l.branch = ?');
    params.push(branch);
  }

  if (typeof sellerId === 'string' && sellerId) {
    where.push('l.seller_id = ?');
    params.push(sellerId);
  }

  if (typeof status === 'string' && status && status !== 'all') {
    where.push('l.status = ?');
    params.push(status);
  }

  if (typeof minPrice === 'string' && minPrice.trim() !== '') {
    const parsedMin = Number(minPrice);
    if (Number.isFinite(parsedMin)) {
      where.push('l.price >= ?');
      params.push(parsedMin);
    }
  }

  if (typeof maxPrice === 'string' && maxPrice.trim() !== '') {
    const parsedMax = Number(maxPrice);
    if (Number.isFinite(parsedMax)) {
      where.push('l.price <= ?');
      params.push(parsedMax);
    }
  }

  if (typeof q === 'string' && q.trim() !== '') {
    const needle = `%${q.trim().toLowerCase()}%`;
    where.push(
      '(LOWER(l.title) LIKE ? OR LOWER(l.description) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(l.branch) LIKE ?)'
    );
    params.push(needle, needle, needle, needle);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const orderClause = SORT_SQL[sort] ?? SORT_SQL.newest;

  const sql = `
    SELECT l.*
    FROM listings l
    LEFT JOIN categories c ON c.id = l.category_id
    ${whereClause}
    ${orderClause}
  `;

  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(mapListingRow));
});

router.get('/:id', (req, res, next) => {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM listings WHERE id = ?')
    .get(req.params.id);

  if (!row) {
    return next(notFound('Listing not found.'));
  }

  return res.json(mapListingRow(row));
});

router.post('/', (req, res, next) => {
  try {
    const input = validateCreateListing(req.body);
    const db = getDb();

    const created = runInTransaction(db, () => {
      const category = db
        .prepare('SELECT id FROM categories WHERE id = ?')
        .get(input.categoryId);
      if (!category) {
        throw badRequest('Invalid categoryId.');
      }

      const seller = db
        .prepare('SELECT id FROM users WHERE id = ?')
        .get(input.sellerId);
      if (!seller) {
        throw badRequest('Unknown sellerId.');
      }

      const id = `lst-${crypto.randomUUID().slice(0, 8)}`;
      const createdAt = new Date().toISOString();

      db.prepare(
        `
        INSERT INTO listings (
          id, title, description, category_id, condition, listing_type,
          price, seller_id, branch, semester_relevance, created_at, status, image_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?)
      `
      ).run(
        id,
        input.title,
        input.description,
        input.categoryId,
        input.condition,
        input.listingType,
        input.price,
        input.sellerId,
        input.branch,
        input.semesterRelevance,
        createdAt,
        input.imageUrl
      );

      return db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
    });

    return res.status(201).json(mapListingRow(created));
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/status', (req, res, next) => {
  try {
    const nextStatus = validateListingStatusBody(req.body);
    const db = getDb();

    const updated = runInTransaction(db, () => {
      const existing = db
        .prepare('SELECT * FROM listings WHERE id = ?')
        .get(req.params.id);

      if (!existing) {
        throw notFound('Listing not found.');
      }

      if (existing.status === 'exchanged') {
        throw conflict(
          'An exchanged listing cannot transition to another status.'
        );
      }

      if (existing.status === 'available' && nextStatus === 'requested') {
        throw conflict(
          'Listing becomes requested automatically when an exchange request is created.'
        );
      }

      db.prepare('UPDATE listings SET status = ? WHERE id = ?').run(
        nextStatus,
        req.params.id
      );

      return db
        .prepare('SELECT * FROM listings WHERE id = ?')
        .get(req.params.id);
    });

    return res.json(mapListingRow(updated));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const db = getDb();
    const result = db
      .prepare('DELETE FROM listings WHERE id = ?')
      .run(req.params.id);

    if (result.changes === 0) {
      throw notFound('Listing not found.');
    }

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;
