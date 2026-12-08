import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { badRequest } from '../lib/errors.js';
import { analyzeSearchWithGemini } from '../lib/geminiSearch.js';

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

function queryListingsWithFilters(db, filters, includeKeywords = true) {
  const where = [];
  const params = [];

  if (filters.categoryId) {
    where.push('l.category_id = ?');
    params.push(filters.categoryId);
  }

  if (filters.priceType === 'free') {
    where.push("l.listing_type = 'free'");
  } else if (filters.priceType === 'sale') {
    where.push("l.listing_type = 'sale'");
  }

  if (typeof filters.maxPrice === 'number') {
    where.push('l.price <= ?');
    params.push(filters.maxPrice);
  }

  if (filters.condition) {
    where.push('l.condition = ?');
    params.push(filters.condition);
  }

  if (filters.branch) {
    where.push("(l.branch = ? OR l.branch = 'All Branches')");
    params.push(filters.branch);
  }

  if (includeKeywords && filters.keywords.length > 0) {
    const kwClauses = [];
    for (const kw of filters.keywords) {
      const needle = `%${kw}%`;
      kwClauses.push(
        '(LOWER(l.title) LIKE ? OR LOWER(l.description) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(l.branch) LIKE ?)'
      );
      params.push(needle, needle, needle, needle);
    }
    where.push(`(${kwClauses.join(' OR ')})`);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const sql = `
    SELECT l.*
    FROM listings l
    LEFT JOIN categories c ON c.id = l.category_id
    ${whereClause}
    ORDER BY
      CASE WHEN l.status = 'exchanged' THEN 1 ELSE 0 END ASC,
      l.created_at DESC
  `;

  return db.prepare(sql).all(...params).map(mapListingRow);
}

router.post('/smart', async (req, res, next) => {
  try {
    const rawQuery =
      typeof req.body?.query === 'string' ? req.body.query.trim() : '';

    if (!rawQuery) {
      throw badRequest('Please enter a search query.');
    }
    if (rawQuery.length > 300) {
      throw badRequest('Search query must be 300 characters or fewer.');
    }

    const db = getDb();
    const categories = db
      .prepare('SELECT id, name, slug, description, icon_name FROM categories')
      .all();

    const analysis = await analyzeSearchWithGemini(rawQuery, categories);
    const { parsedFilters } = analysis;

    let listings = queryListingsWithFilters(db, parsedFilters, true);

    // If category/price/branch matched zero rows due to extra descriptive words,
    // relax keyword constraint while preserving structured SQLite filters.
    if (
      listings.length === 0 &&
      parsedFilters.categoryId &&
      parsedFilters.keywords.length > 0
    ) {
      listings = queryListingsWithFilters(db, parsedFilters, false);
    }

    const matchedCategory = parsedFilters.categoryId
      ? categories.find((c) => c.id === parsedFilters.categoryId)?.name ?? null
      : null;

    return res.json({
      mode: analysis.mode,
      query: rawQuery,
      notice: analysis.notice,
      parsedFilters: {
        ...parsedFilters,
        categoryName: matchedCategory,
      },
      listings,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
