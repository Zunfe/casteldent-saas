import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const hasCredentials = process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY;

if (!admin.apps.length) {
  if (hasCredentials && !process.env.FIREBASE_PROJECT_ID.includes('your-project-id')) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      }),
      databaseURL: process.env.FIREBASE_DATABASE_URL
    });
  } else {
    admin.initializeApp({ projectId: 'casteldent-local-dev' });
    console.warn('[Firebase] Ejecutando sin credenciales reales. Configura backend/.env para usar Firestore.');
  }
}

export const db = admin.firestore();
export const auth = admin.auth();
export default admin;
