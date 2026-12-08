import type { ExchangeRequest } from '../types';

const hoursAgo = (hours: number): string =>
  new Date(Date.now() - hours * 3600 * 1000).toISOString();

const daysAgo = (days: number): string =>
  new Date(Date.now() - days * 24 * 3600 * 1000).toISOString();

export const MOCK_REQUESTS: ExchangeRequest[] = [
  {
    id: 'req-201',
    listingId: 'lst-105',
    requesterId: 'user-6',
    ownerId: 'user-1',
    message: 'Hi Aarav! Could I get the Arduino kit for our Sem 3 sensor project? I can pick it up near the academic block after 4 PM.',
    status: 'pending',
    createdAt: hoursAgo(4),
  },
  {
    id: 'req-202',
    listingId: 'lst-106',
    requesterId: 'user-4',
    ownerId: 'user-1',
    message: 'Hey, I am starting DSA prep this month. Would really appreciate this book if it is still available!',
    status: 'pending',
    createdAt: hoursAgo(9),
  },
  {
    id: 'req-203',
    listingId: 'lst-120',
    requesterId: 'user-2',
    ownerId: 'user-1',
    message: 'Need the HDMI adapter for my final year project demo tomorrow.',
    status: 'accepted',
    createdAt: daysAgo(17),
  },
  {
    id: 'req-204',
    listingId: 'lst-109',
    requesterId: 'user-5',
    ownerId: 'user-1',
    message: 'Are these notes covering B+ trees as well? Actually found a copy in hostel, thanks!',
    status: 'declined',
    createdAt: daysAgo(2),
  },
  {
    id: 'req-205',
    listingId: 'lst-110',
    requesterId: 'user-1',
    ownerId: 'user-4',
    message: 'Hi Ananya, my younger cousin in 1st year needs a compass set. Is ₹290 fine if we meet at the canteen?',
    status: 'pending',
    createdAt: hoursAgo(14),
  },
  {
    id: 'req-206',
    listingId: 'lst-102',
    requesterId: 'user-1',
    ownerId: 'user-3',
    message: 'Hey Rohan, would like to buy the FX-991EX before mid-sem exams next week.',
    status: 'pending',
    createdAt: daysAgo(1),
  },
  {
    id: 'req-207',
    listingId: 'lst-119',
    requesterId: 'user-1',
    ownerId: 'user-5',
    message: 'Grabbing this workshop apron for a 1st year club mentee if available.',
    status: 'accepted',
    createdAt: daysAgo(14),
  },
];
