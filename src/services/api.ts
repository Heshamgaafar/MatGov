import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  onSnapshot,
  addDoc,
  serverTimestamp,
  orderBy
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { MaterialRequest, UserProfile, Material, Factory, Category } from "../types";
import { handleFirestoreError, OperationType } from "../lib/firestore-errors";

export const api = {
  // AI Analysis
  analyzeRequest: async (data: { materialData: any; requesterRole: string; factoryId: string }) => {
    const response = await fetch("/api/ai/analyze-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Workflow Next Step
  getNextStep: async (data: { currentStatus: string; cost: number; categoryId: string }) => {
    const response = await fetch("/api/workflow/next-step", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Firestore Operations
  getUserProfile: async (uid: string) => {
    const path = `users/${uid}`;
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  createRequest: async (request: Partial<MaterialRequest>) => {
    const path = "requests";
    try {
      const colRef = collection(db, "requests");
      return await addDoc(colRef, {
        ...request,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  updateRequest: async (id: string, updates: Partial<MaterialRequest>) => {
    const path = `requests/${id}`;
    try {
      const docRef = doc(db, "requests", id);
      return await updateDoc(docRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  getMaterials: async () => {
    const path = "materials";
    try {
      const colRef = collection(db, "materials");
      const snapshot = await getDocs(colRef);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Material));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  getFactories: async () => {
    const path = "factories";
    try {
      const colRef = collection(db, "factories");
      const snapshot = await getDocs(colRef);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Factory));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  getCategories: async () => {
    const path = "categories";
    try {
      const colRef = collection(db, "categories");
      const snapshot = await getDocs(colRef);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
};
