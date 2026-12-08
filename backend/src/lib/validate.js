import { badRequest } from './errors.js';

export const ALLOWED_CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
export const ALLOWED_LISTING_TYPES = ['free', 'sale'];
export const ALLOWED_LISTING_STATUSES = ['available', 'requested', 'exchanged'];
export const ALLOWED_REQUEST_DECISIONS = ['accepted', 'declined'];

export function validateCreateListing(body) {
  const details = [];
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body must be a JSON object.');
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    details.push('Title is required.');
  } else if (title.length < 3) {
    details.push('Title must be at least 3 characters.');
  } else if (title.length > 120) {
    details.push('Title must be 120 characters or fewer.');
  }

  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  if (!description) {
    details.push('Description is required.');
  } else if (description.length < 15) {
    details.push('Description must be at least 15 characters.');
  } else if (description.length > 2000) {
    details.push('Description must be 2000 characters or fewer.');
  }

  const categoryId =
    typeof body.categoryId === 'string' ? body.categoryId.trim() : '';
  if (!categoryId) {
    details.push('Category is required.');
  }

  const condition = body.condition;
  if (!ALLOWED_CONDITIONS.includes(condition)) {
    details.push(
      `Condition must be one of: ${ALLOWED_CONDITIONS.join(', ')}.`
    );
  }

  const listingType = body.listingType;
  if (!ALLOWED_LISTING_TYPES.includes(listingType)) {
    details.push('Listing type must be either "free" or "sale".');
  }

  let price = 0;
  if (listingType === 'sale') {
    const rawPrice = Number(body.price);
    if (
      body.price === undefined ||
      body.price === null ||
      Number.isNaN(rawPrice) ||
      !Number.isFinite(rawPrice)
    ) {
      details.push('Price must be a valid number when listing for sale.');
    } else {
      price = Math.round(rawPrice);
      if (price <= 0 || price > 100000) {
        details.push('Price must be an integer between ₹1 and ₹100,000.');
      }
    }
  }

  const sellerId =
    typeof body.sellerId === 'string' ? body.sellerId.trim() : '';
  if (!sellerId) {
    details.push('sellerId is required.');
  }

  const branch = typeof body.branch === 'string' ? body.branch.trim() : '';
  if (!branch) {
    details.push('Branch is required.');
  } else if (branch.length > 100) {
    details.push('Branch must be 100 characters or fewer.');
  }

  const semesterRelevance =
    typeof body.semesterRelevance === 'string' &&
    body.semesterRelevance.trim().length > 0
      ? body.semesterRelevance.trim().slice(0, 60)
      : 'All Semesters';

  let imageUrl = null;
  if (body.imageUrl !== undefined && body.imageUrl !== null) {
    if (typeof body.imageUrl !== 'string') {
      details.push('imageUrl must be a string.');
    } else {
      const trimmedUrl = body.imageUrl.trim();
      if (trimmedUrl.length > 500) {
        details.push('imageUrl must be 500 characters or fewer.');
      } else if (trimmedUrl.length > 0) {
        imageUrl = trimmedUrl;
      }
    }
  }

  if (details.length > 0) {
    throw badRequest(details[0], details);
  }

  return {
    title,
    description,
    categoryId,
    condition,
    listingType,
    price,
    sellerId,
    branch,
    semesterRelevance,
    imageUrl,
  };
}

export function validateListingStatusBody(body) {
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body must be a JSON object.');
  }
  if (!ALLOWED_LISTING_STATUSES.includes(body.status)) {
    throw badRequest(
      `Status must be one of: ${ALLOWED_LISTING_STATUSES.join(', ')}.`
    );
  }
  return body.status;
}

export function validateCreateRequest(body) {
  const details = [];
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body must be a JSON object.');
  }

  const listingId =
    typeof body.listingId === 'string' ? body.listingId.trim() : '';
  if (!listingId) {
    details.push('listingId is required.');
  }

  const requesterId =
    typeof body.requesterId === 'string' ? body.requesterId.trim() : '';
  if (!requesterId) {
    details.push('requesterId is required.');
  }

  let message = '';
  if (body.message !== undefined && body.message !== null) {
    if (typeof body.message !== 'string') {
      details.push('message must be a string.');
    } else {
      message = body.message.trim();
      if (message.length > 500) {
        details.push('message must be 500 characters or fewer.');
      }
    }
  }

  if (details.length > 0) {
    throw badRequest(details[0], details);
  }

  return { listingId, requesterId, message };
}

export function validateRequestDecisionBody(body) {
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body must be a JSON object.');
  }
  if (!ALLOWED_REQUEST_DECISIONS.includes(body.status)) {
    throw badRequest(
      `Status must be one of: ${ALLOWED_REQUEST_DECISIONS.join(', ')}.`
    );
  }
  return body.status;
}
