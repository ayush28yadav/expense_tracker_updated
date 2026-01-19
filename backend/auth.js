import jwt from 'jsonwebtoken';

export function generateToken(userId) {
  const secret = process.env.JWT_SECRET ;
  return jwt.sign({ userId }, secret, { expiresIn: '24h' });
}

export function verifyToken(token) {
  const secret = process.env.JWT_SECRET ;
  try {
    return jwt.verify(token, secret);
  } catch (err) {
    return null;
  }
}

export function authMiddleware(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  req.userId = decoded.userId;
  next();
}
