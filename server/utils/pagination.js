const paginate = (query, page = 1, limit = 10) => {
  const skip = (Number(page) - 1) * Number(limit);
  return query.skip(skip).limit(Number(limit));
};

const paginationMeta = (total, page, limit) => ({
  total,
  page: Number(page),
  limit: Number(limit),
  pages: Math.ceil(total / limit),
  hasNext: Number(page) * Number(limit) < total,
  hasPrev: Number(page) > 1,
});

module.exports = { paginate, paginationMeta };
