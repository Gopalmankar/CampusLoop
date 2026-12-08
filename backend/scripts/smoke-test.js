import assert from 'node:assert/strict';

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return { status: res.status, data };
}

async function run() {
  const results = [];
  const check = async (name, fn) => {
    await fn();
    results.push(name);
    console.log(`PASS: ${name}`);
  };

  await check('GET /api/health returns ok', async () => {
    const res = await request('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.data, { status: 'ok' });
  });

  await check('GET /api/users & /api/users/current return seeded data', async () => {
    const all = await request('/users');
    assert.equal(all.status, 200);
    assert.equal(all.data.length, 6);

    const current = await request('/users/current');
    assert.equal(current.status, 200);
    assert.equal(current.data.id, 'user-1');
  });

  await check('GET /api/categories returns 8 categories', async () => {
    const res = await request('/categories');
    assert.equal(res.status, 200);
    assert.equal(res.data.length, 8);
  });

  await check('GET /api/listings filters and sorts accurately', async () => {
    const all = await request('/listings');
    assert.equal(all.status, 200);
    assert.equal(all.data.length, 21);

    const free = await request('/listings?type=free');
    assert.equal(free.status, 200);
    assert.equal(free.data.length, 8);
    assert.ok(free.data.every((l) => l.listingType === 'free' && l.price === 0));

    const paid = await request('/listings?type=sale&minPrice=300&maxPrice=500');
    assert.equal(paid.status, 200);
    assert.ok(
      paid.data.every(
        (l) => l.listingType === 'sale' && l.price >= 300 && l.price <= 500
      )
    );

    const cond = await request('/listings?condition=Like%20New');
    assert.equal(cond.status, 200);
    assert.ok(cond.data.every((l) => l.condition === 'Like New'));

    const branch = await request('/listings?branch=Mechanical%20(ME)');
    assert.equal(branch.status, 200);
    assert.ok(branch.data.every((l) => l.branch === 'Mechanical (ME)'));

    const search = await request('/listings?q=casio');
    assert.equal(search.status, 200);
    assert.equal(search.data.length, 2);

    const cat = await request('/listings?category=cat-calculators');
    assert.equal(cat.status, 200);
    assert.equal(cat.data.length, 2);

    const asc = await request('/listings?sort=price-asc');
    assert.equal(asc.status, 200);
    for (let i = 1; i < asc.data.length; i++) {
      assert.ok(asc.data[i].price >= asc.data[i - 1].price);
    }

    const desc = await request('/listings?sort=price-desc');
    assert.equal(desc.status, 200);
    for (let i = 1; i < desc.data.length; i++) {
      assert.ok(desc.data[i].price <= desc.data[i - 1].price);
    }

    const freeFirst = await request('/listings?sort=free-first');
    assert.equal(freeFirst.status, 200);
    assert.equal(freeFirst.data[0].listingType, 'free');
  });

  await check('GET /api/listings/:id returns item or 404 JSON', async () => {
    const hit = await request('/listings/lst-101');
    assert.equal(hit.status, 200);
    assert.equal(hit.data.id, 'lst-101');

    const miss = await request('/listings/lst-does-not-exist');
    assert.equal(miss.status, 404);
    assert.ok(miss.data.error?.message);
  });

  let createdFreeId;
  let createdPaidId;

  await check('POST /api/listings creates free and paid listings', async () => {
    const freeRes = await request('/listings', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Smoke Test Free Notes',
        description: 'Clean handwritten notes for smoke testing CampusLoop API.',
        categoryId: 'cat-notes',
        condition: 'Good',
        listingType: 'free',
        price: 999,
        sellerId: 'user-2',
        branch: 'Electronics (ECE)',
        semesterRelevance: 'Sem 3',
      }),
    });
    assert.equal(freeRes.status, 201);
    assert.equal(freeRes.data.price, 0);
    assert.equal(freeRes.data.status, 'available');
    createdFreeId = freeRes.data.id;

    const paidRes = await request('/listings', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Smoke Test Paid Caliper',
        description: 'Stainless steel caliper for workshop practice and labs.',
        categoryId: 'cat-instruments',
        condition: 'Like New',
        listingType: 'sale',
        price: 425,
        sellerId: 'user-3',
        branch: 'Mechanical (ME)',
        semesterRelevance: 'Sem 1–2',
      }),
    });
    assert.equal(paidRes.status, 201);
    assert.equal(paidRes.data.price, 425);
    createdPaidId = paidRes.data.id;
  });

  await check('POST /api/listings returns 400 on validation errors', async () => {
    const emptyTitle = await request('/listings', {
      method: 'POST',
      body: JSON.stringify({
        title: '  ',
        description: 'Valid long enough description here.',
        categoryId: 'cat-other',
        condition: 'Good',
        listingType: 'free',
        price: 0,
        sellerId: 'user-1',
        branch: 'All Branches',
        semesterRelevance: 'All',
      }),
    });
    assert.equal(emptyTitle.status, 400);

    const zeroSale = await request('/listings', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Valid Title',
        description: 'Valid long enough description here.',
        categoryId: 'cat-other',
        condition: 'Good',
        listingType: 'sale',
        price: 0,
        sellerId: 'user-1',
        branch: 'All Branches',
        semesterRelevance: 'All',
      }),
    });
    assert.equal(zeroSale.status, 400);

    const badCat = await request('/listings', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Valid Title',
        description: 'Valid long enough description here.',
        categoryId: 'cat-nope',
        condition: 'Good',
        listingType: 'free',
        price: 0,
        sellerId: 'user-1',
        branch: 'All Branches',
        semesterRelevance: 'All',
      }),
    });
    assert.equal(badCat.status, 400);

    const badSeller = await request('/listings', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Valid Title',
        description: 'Valid long enough description here.',
        categoryId: 'cat-other',
        condition: 'Good',
        listingType: 'free',
        price: 0,
        sellerId: 'user-999',
        branch: 'All Branches',
        semesterRelevance: 'All',
      }),
    });
    assert.equal(badSeller.status, 400);
  });

  await check('POST /api/requests enforces ownership, availability & duplicate rules', async () => {
    // Own listing -> 400 (lst-109 belongs to user-1)
    const own = await request('/requests', {
      method: 'POST',
      body: JSON.stringify({
        listingId: 'lst-109',
        requesterId: 'user-1',
        message: 'Own listing test',
      }),
    });
    assert.equal(own.status, 400);

    // Exchanged listing -> 409 (lst-120 is exchanged)
    const exchanged = await request('/requests', {
      method: 'POST',
      body: JSON.stringify({
        listingId: 'lst-120',
        requesterId: 'user-3',
        message: 'Exchanged listing test',
      }),
    });
    assert.equal(exchanged.status, 409);

    // Duplicate request -> 409 (user-1 already has pending req-206 on lst-102)
    const dup = await request('/requests', {
      method: 'POST',
      body: JSON.stringify({
        listingId: 'lst-102',
        requesterId: 'user-1',
        message: 'Duplicate request test',
      }),
    });
    assert.equal(dup.status, 409);

    // Unavailable ("requested") listing -> 409 (lst-105 is requested)
    const requested = await request('/requests', {
      method: 'POST',
      body: JSON.stringify({
        listingId: 'lst-105',
        requesterId: 'user-3',
        message: 'Already requested listing test',
      }),
    });
    assert.equal(requested.status, 409);
  });

  await check('Request lifecycle: create -> cancel revert -> decline revert -> accept -> 409 non-pending', async () => {
    // 1. Create request on createdFreeId -> status becomes requested
    const r1 = await request('/requests', {
      method: 'POST',
      body: JSON.stringify({
        listingId: createdFreeId,
        requesterId: 'user-1',
        message: 'First request',
      }),
    });
    assert.equal(r1.status, 201);
    assert.equal(r1.data.status, 'pending');
    assert.equal(r1.data.ownerId, 'user-2');

    let listing = await request(`/listings/${createdFreeId}`);
    assert.equal(listing.data.status, 'requested');

    // 2. Cancel pending request -> listing reverts to available
    const delReq = await request(`/requests/${r1.data.id}`, {
      method: 'DELETE',
    });
    assert.equal(delReq.status, 204);

    listing = await request(`/listings/${createdFreeId}`);
    assert.equal(listing.data.status, 'available');

    // 3. Create request & decline -> listing reverts to available
    const r2 = await request('/requests', {
      method: 'POST',
      body: JSON.stringify({
        listingId: createdFreeId,
        requesterId: 'user-1',
        message: 'Second request',
      }),
    });
    assert.equal(r2.status, 201);

    const declined = await request(`/requests/${r2.data.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'declined' }),
    });
    assert.equal(declined.status, 200);
    assert.equal(declined.data.status, 'declined');

    listing = await request(`/listings/${createdFreeId}`);
    assert.equal(listing.data.status, 'available');

    // 4. Create request & accept -> listing stays requested; repeat update -> 409
    const r3 = await request('/requests', {
      method: 'POST',
      body: JSON.stringify({
        listingId: createdFreeId,
        requesterId: 'user-1',
        message: 'Third request',
      }),
    });
    assert.equal(r3.status, 201);

    const accepted = await request(`/requests/${r3.data.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'accepted' }),
    });
    assert.equal(accepted.status, 200);
    assert.equal(accepted.data.status, 'accepted');

    listing = await request(`/listings/${createdFreeId}`);
    assert.equal(listing.data.status, 'requested');

    const nonPending = await request(`/requests/${r3.data.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'declined' }),
    });
    assert.equal(nonPending.status, 409);

    const cancelAccepted = await request(`/requests/${r3.data.id}`, {
      method: 'DELETE',
    });
    assert.equal(cancelAccepted.status, 409);
  });

  await check('Mark exchanged & delete listing cascades requests', async () => {
    const exchanged = await request(`/listings/${createdFreeId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'exchanged' }),
    });
    assert.equal(exchanged.status, 200);
    assert.equal(exchanged.data.status, 'exchanged');

    // Transitioning out of exchanged -> 409
    const badRevert = await request(`/listings/${createdFreeId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'available' }),
    });
    assert.equal(badRevert.status, 409);

    // Delete createdFreeId -> cascades its requests
    const delFree = await request(`/listings/${createdFreeId}`, {
      method: 'DELETE',
    });
    assert.equal(delFree.status, 204);

    const reqsAfter = await request('/requests');
    assert.ok(reqsAfter.data.every((r) => r.listingId !== createdFreeId));

    const delPaid = await request(`/listings/${createdPaidId}`, {
      method: 'DELETE',
    });
    assert.equal(delPaid.status, 204);
  });

  await check('Unknown API route returns 404 JSON', async () => {
    const res = await request('/unknown-endpoint-xyz');
    assert.equal(res.status, 404);
    assert.ok(res.data.error?.message);
  });

  console.log(`\nAll ${results.length} smoke test checks passed.`);
}

run().catch((err) => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
