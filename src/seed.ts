import { db } from "./firebase";
import { collection, getDocs, setDoc, doc } from "firebase/firestore";

export const seedData = async () => {
  const factoriesCol = collection(db, "factories");
  const factoriesSnap = await getDocs(factoriesCol);
  
  if (factoriesSnap.empty) {
    console.log("Seeding factories...");
    await setDoc(doc(db, "factories", "F-001"), { name: "Main Plant", location: "Industrial Zone A" });
    await setDoc(doc(db, "factories", "F-002"), { name: "Secondary Plant", location: "Industrial Zone B" });
  }

  const categoriesCol = collection(db, "categories");
  const categoriesSnap = await getDocs(categoriesCol);

  if (categoriesSnap.empty) {
    console.log("Seeding categories...");
    await setDoc(doc(db, "categories", "C-001"), { name: "Raw Materials", description: "Basic raw materials" });
    await setDoc(doc(db, "categories", "C-002"), { name: "Chemicals", description: "Industrial chemicals" });
    await setDoc(doc(db, "categories", "C-003"), { name: "Spare Parts", description: "Machine spare parts" });
  }

  const materialsCol = collection(db, "materials");
  const materialsSnap = await getDocs(materialsCol);

  if (materialsSnap.empty) {
    console.log("Seeding materials...");
    await setDoc(doc(db, "materials", "M-001"), {
      code: "ST-PL-01",
      name: "Steel Plate 10mm",
      description: "High-tensile steel plate for structural use",
      categoryId: "C-001",
      unit: "PCS",
      basePrice: 450,
      status: "Active",
      factoryId: "F-001",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
};
