import { getDb, runInTransaction } from './connection.js';
import { SCHEMA_SQL } from './schema.js';
import {
  SEED_CATEGORIES,
  SEED_LISTINGS,
  SEED_REQUESTS,
  SEED_USERS,
} from './seedData.js';

export function ensureDatabaseReady() {
  const db = getDb();
  db.exec(SCHEMA_SQL);

  return runInTransaction(db, () => {
    const countRows = (table) =>
      db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count;

    if (countRows('users') === 0) {
      const insertUser = db.prepare(`
        INSERT OR IGNORE INTO users (
          id, name, branch, year, college_label, avatar_color, joined_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      for (const user of SEED_USERS) {
        insertUser.run(
          user.id,
          user.name,
          user.branch,
          user.year,
          user.collegeLabel,
          user.avatarColor,
          user.joinedAt
        );
      }
    }

    if (countRows('categories') === 0) {
      const insertCategory = db.prepare(`
        INSERT OR IGNORE INTO categories (
          id, name, slug, description, icon_name
        ) VALUES (?, ?, ?, ?, ?)
      `);
      for (const cat of SEED_CATEGORIES) {
        insertCategory.run(
          cat.id,
          cat.name,
          cat.slug,
          cat.description,
          cat.iconName
        );
      }
    }

    if (countRows('listings') === 0) {
      const insertListing = db.prepare(`
        INSERT OR IGNORE INTO listings (
          id, title, description, category_id, condition, listing_type,
          price, seller_id, branch, semester_relevance, created_at, status, image_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const item of SEED_LISTINGS) {
        insertListing.run(
          item.id,
          item.title,
          item.description,
          item.categoryId,
          item.condition,
          item.listingType,
          item.price,
          item.sellerId,
          item.branch,
          item.semesterRelevance,
          item.createdAt,
          item.status,
          item.imageUrl ?? null
        );
      }
    }

    if (countRows('requests') === 0) {
      const insertRequest = db.prepare(`
        INSERT OR IGNORE INTO requests (
          id, listing_id, requester_id, owner_id, message, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      for (const req of SEED_REQUESTS) {
        insertRequest.run(
          req.id,
          req.listingId,
          req.requesterId,
          req.ownerId,
          req.message,
          req.status,
          req.createdAt
        );
      }
    }

    return {
      users: countRows('users'),
      categories: countRows('categories'),
      listings: countRows('listings'),
      requests: countRows('requests'),
    };
  });
}
