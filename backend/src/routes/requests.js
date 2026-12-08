import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb, runInTransaction } from '../db/connection.js';
import { badRequest, conflict, notFound } from '../lib/errors.js';
import {
  validateCreateRequest,
  validateRequestDecisionBody,
} from '../lib/validate.js';

const router = Router();

function mapRequestRow(row) {
  return {
    id: row.id,
    listingId: row.listing_id,
    requesterId: row.requester_id,
    ownerId: row.owner_id,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

function hasActiveInterestForListing(db, listingId) {
  const row = db
    .prepare(
      "SELECT COUNT(*) AS count FROM requests WHERE listing_id = ? AND status IN ('pending', 'accepted')"
    )
    .get(listingId);
  return row.count > 0;
}

router.get('/', (req, res) => {
  const db = getDb();
  const { requesterId, ownerId } = req.query;

  const where = [];
  const params = [];

  if (typeof requesterId === 'string' && requesterId) {
    where.push('requester_id = ?');
    params.push(requesterId);
  }

  if (typeof ownerId === 'string' && ownerId) {
    where.push('owner_id = ?');
    params.push(ownerId);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM requests ${whereClause} ORDER BY created_at DESC`)
    .all(...params);

  res.json(rows.map(mapRequestRow));
});

router.post('/', (req, res, next) => {
  try {
    const input = validateCreateRequest(req.body);
    const db = getDb();

    const created = runInTransaction(db, () => {
      const listing = db
        .prepare('SELECT * FROM listings WHERE id = ?')
        .get(input.listingId);
      if (!listing) {
        throw notFound('Listing not found.');
      }

      const requester = db
        .prepare('SELECT id FROM users WHERE id = ?')
        .get(input.requesterId);
      if (!requester) {
        throw badRequest('Unknown requesterId.');
      }

      if (listing.seller_id === input.requesterId) {
        throw badRequest('You cannot request your own listing.');
      }

      const duplicate = db
        .prepare(
          "SELECT id FROM requests WHERE listing_id = ? AND requester_id = ? AND status IN ('pending', 'accepted')"
        )
        .get(input.listingId, input.requesterId);
      if (duplicate) {
        throw conflict('You already have an active request for this listing.');
      }

      if (listing.status !== 'available') {
        throw conflict(
          'This listing is not available for new exchange requests.'
        );
      }

      const id = `req-${crypto.randomUUID().slice(0, 8)}`;
      const createdAt = new Date().toISOString();
      const ownerId = listing.seller_id;

      db.prepare(
        `
        INSERT INTO requests (
          id, listing_id, requester_id, owner_id, message, status, created_at
        ) VALUES (?, ?, ?, ?, ?, 'pending', ?)
      `
      ).run(id, input.listingId, input.requesterId, ownerId, input.message, createdAt);

      db.prepare("UPDATE listings SET status = 'requested' WHERE id = ?").run(
        input.listingId
      );

      return db.prepare('SELECT * FROM requests WHERE id = ?').get(id);
    });

    return res.status(201).json(mapRequestRow(created));
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/status', (req, res, next) => {
  try {
    const decision = validateRequestDecisionBody(req.body);
    const db = getDb();

    const updated = runInTransaction(db, () => {
      const existing = db
        .prepare('SELECT * FROM requests WHERE id = ?')
        .get(req.params.id);
      if (!existing) {
        throw notFound('Exchange request not found.');
      }

      if (existing.status !== 'pending') {
        throw conflict('Only pending requests can be updated.');
      }

      db.prepare('UPDATE requests SET status = ? WHERE id = ?').run(
        decision,
        req.params.id
      );

      const listing = db
        .prepare('SELECT * FROM listings WHERE id = ?')
        .get(existing.listing_id);

      if (decision === 'accepted') {
        db.prepare(
          "UPDATE requests SET status = 'declined' WHERE listing_id = ? AND id != ? AND status = 'pending'"
        ).run(existing.listing_id, req.params.id);

        if (listing && listing.status !== 'exchanged') {
          db.prepare("UPDATE listings SET status = 'requested' WHERE id = ?").run(
            existing.listing_id
          );
        }
      } else if (listing && listing.status !== 'exchanged') {
        if (!hasActiveInterestForListing(db, existing.listing_id)) {
          db.prepare("UPDATE listings SET status = 'available' WHERE id = ?").run(
            existing.listing_id
          );
        }
      }

      return db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
    });

    return res.json(mapRequestRow(updated));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const db = getDb();

    runInTransaction(db, () => {
      const existing = db
        .prepare('SELECT * FROM requests WHERE id = ?')
        .get(req.params.id);
      if (!existing) {
        throw notFound('Exchange request not found.');
      }

      if (existing.status !== 'pending') {
        throw conflict('Only pending requests can be cancelled.');
      }

      db.prepare('DELETE FROM requests WHERE id = ?').run(req.params.id);

      const listing = db
        .prepare('SELECT * FROM listings WHERE id = ?')
        .get(existing.listing_id);

      if (
        listing &&
        listing.status === 'requested' &&
        !hasActiveInterestForListing(db, existing.listing_id)
      ) {
        db.prepare("UPDATE listings SET status = 'available' WHERE id = ?").run(
          existing.listing_id
        );
      }
    });

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;
