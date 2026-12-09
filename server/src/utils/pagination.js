// File: server/src/utils/pagination.js
// Turns ?page=2&limit=10 from the URL into safe numbers.
// (Query strings arrive as text, and users can send nonsense, so we clean them.)

export function getPagination(query) {
  const page = Math.max(parseInt(query.page) || 1, 1);
  // Never allow more than 100 rows at once, so nobody can ask for the whole table
  const limit = Math.min(Math.max(parseInt(query.limit) || 20, 1), 100);

  return { page, limit };
}