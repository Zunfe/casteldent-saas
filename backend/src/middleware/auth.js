import { auth } from '../config/firebase.js';

export async function verifyToken(req, res, next) {
  const authRequired = process.env.AUTH_REQUIRED === 'true';
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!authRequired) {
    req.user = { uid: 'dev-user', email: 'dev@casteldent.local' };
    return next();
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Token no enviado' });
  }

  try {
    req.user = await auth.verifyIdToken(token);
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Token inválido o expirado' });
  }
}
