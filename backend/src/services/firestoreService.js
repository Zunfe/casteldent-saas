import { db } from '../config/firebase.js';

export class FirestoreService {
  constructor(collectionName) {
    this.collection = db.collection(collectionName);
  }

  async list(orderBy = 'createdAt', direction = 'desc') {
    const snapshot = await this.collection.orderBy(orderBy, direction).get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }

  async getById(id) {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }

  async create(payload) {
    const now = new Date().toISOString();
    const ref = await this.collection.add({ ...payload, createdAt: now, updatedAt: now });
    return this.getById(ref.id);
  }

  async update(id, payload) {
    const exists = await this.getById(id);
    if (!exists) return null;
    await this.collection.doc(id).update({ ...payload, updatedAt: new Date().toISOString() });
    return this.getById(id);
  }

  async remove(id) {
    const exists = await this.getById(id);
    if (!exists) return null;
    await this.collection.doc(id).delete();
    return exists;
  }
}
