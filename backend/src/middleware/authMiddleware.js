const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/jwt');

const requireAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const error = new Error('Authentication required');
    error.status = 401;
    throw error;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    error.status = 401;
    throw error;
  }
});

module.exports = { requireAuth };