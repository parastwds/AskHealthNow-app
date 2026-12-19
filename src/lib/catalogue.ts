// Sample lab packages and medicines, carried over from the web app. The backend
// has no labs or pharmacy API yet, so these are for browsing, not ordering.
import type { IconName } from "@/components/icon-data";

export type LabPackage = {
  id: string;
  name: string;
  icon: IconName;
  about: string;
  tests: number;
  price: number;
  reportIn: string;
  includes: string[];
};

export const LAB_PACKAGES: LabPackage[] = [
  {
    id: "essential",
    name: "Essential health check",
    icon: "activity",
    about: "A yearly baseline covering blood count, sugar, thyroid, liver and kidneys.",
    tests: 40,
    price: 699,
    reportIn: "24 hours",
    includes: ["Complete blood count", "Thyroid (T3, T4, TSH)", "Lipid profile", "Liver function", "Kidney function", "Blood sugar", "Urine routine"],
  },
  {
    id: "diabetes",
    name: "Diabetes care",
    icon: "droplet",
    about: "Tracks blood sugar control and its effect on your kidneys and cholesterol.",
    tests: 25,
    price: 549,
    reportIn: "12 hours",
    includes: ["Fasting blood sugar", "HbA1c", "Post-meal sugar", "Lipid profile", "Kidney function", "Urine microalbumin"],
  },
  {
    id: "heart",
    name: "Heart health",
    icon: "heart-pulse",
    about: "Cholesterol and cardiac risk markers, with an ECG.",
    tests: 35,
    price: 999,
    reportIn: "24 hours",
    includes: ["Lipid profile", "Cardiac risk markers", "ECG", "hs-CRP", "Homocysteine", "Apolipoprotein"],
  },
  {
    id: "vitamins",
    name: "Vitamins and immunity",
    icon: "sun",
    about: "Checks for common deficiencies behind tiredness and frequent illness.",
    tests: 20,
    price: 799,
    reportIn: "24 hours",
    includes: ["Vitamin D", "Vitamin B12", "Iron studies", "Zinc", "Folate", "Blood count with ESR"],
  },
  {
    id: "women",
    name: "Women’s wellness",
    icon: "flower-2",
    about: "Hormones, iron, thyroid and cervical screening in one package.",
    tests: 55,
    price: 1299,
    reportIn: "48 hours",
    includes: ["Complete blood count", "Thyroid", "Iron studies", "Vitamin D", "Vitamin B12", "Calcium", "Hormonal profile", "Pap smear"],
  },
  {
    id: "senior",
    name: "Senior citizen",
    icon: "users",
    about: "A full body check with bone, heart, vision and hearing tests.",
    tests: 70,
    price: 1599,
    reportIn: "48 hours",
    includes: ["Full body checkup", "Bone density", "PSA / CA-125", "ECG", "Chest X-ray", "Vision test", "Hearing test"],
  },
];

export const MEDICINE_CATEGORIES = ["Pain and fever", "Stomach", "Allergy", "Heart and BP", "Diabetes", "Antibiotic", "Vitamins", "Ayurveda"] as const;
export type MedicineCategory = (typeof MEDICINE_CATEGORIES)[number];

export type CatalogueMedicine = {
  id: string;
  name: string;
  generic: string;
  brand: string;
  category: MedicineCategory;
  price: number;
  rx: boolean;
};

const m = (
  name: string,
  generic: string,
  brand: string,
  category: MedicineCategory,
  price: number,
  rx = false
): CatalogueMedicine => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, generic, brand, category, price, rx });

export const MEDICINES: CatalogueMedicine[] = [
  m("Dolo 650mg", "Paracetamol", "Micro Labs", "Pain and fever", 25),
  m("Crocin Advance", "Paracetamol", "GSK", "Pain and fever", 30),
  m("Paracetamol 500mg", "Paracetamol", "Cipla", "Pain and fever", 18),
  m("Combiflam Plus", "Ibuprofen + paracetamol", "Sanofi", "Pain and fever", 42),
  m("Ibuprofen 400mg", "Ibuprofen", "Abbott", "Pain and fever", 35),
  m("Pan-D Capsule", "Pantoprazole + domperidone", "Alkem", "Stomach", 145, true),
  m("Pantoprazole 40mg", "Pantoprazole", "Alkem", "Stomach", 55, true),
  m("Probiotics Daily", "Lactobacillus", "Yakult", "Stomach", 320),
  m("Allegra 120mg", "Fexofenadine", "Sanofi", "Allergy", 165),
  m("Cetirizine 10mg", "Cetirizine", "Cipla", "Allergy", 15),
  m("Montelukast 10mg", "Montelukast", "Sun Pharma", "Allergy", 120, true),
  m("Atorvastatin 10mg", "Atorvastatin", "Sun Pharma", "Heart and BP", 85, true),
  m("Ecosprin 75mg", "Aspirin", "USV", "Heart and BP", 12, true),
  m("Telmisartan 40mg", "Telmisartan", "Glenmark", "Heart and BP", 48, true),
  m("Amlodipine 5mg", "Amlodipine", "Cipla", "Heart and BP", 22, true),
  m("Metformin 500mg", "Metformin", "USV", "Diabetes", 35, true),
  m("Azithromycin 500mg", "Azithromycin", "Cipla", "Antibiotic", 67, true),
  m("Shelcal 500mg", "Calcium + vitamin D3", "Torrent", "Vitamins", 195),
  m("Zincovit Tablet", "Multivitamin", "Apex", "Vitamins", 210),
  m("Becosules Capsule", "B-complex", "Pfizer", "Vitamins", 32),
  m("Limcee 500mg", "Vitamin C", "Abbott", "Vitamins", 28),
  m("Vitamin D3 60K", "Cholecalciferol", "Cipla", "Vitamins", 120, true),
  m("Omega-3 Fish Oil", "Omega-3", "WOW", "Vitamins", 420),
  m("Iron Folic Acid", "Ferrous fumarate", "Mankind", "Vitamins", 45),
  m("Ashwagandha Extract", "Withania somnifera", "Himalaya", "Ayurveda", 250),
  m("Tulsi Drops", "Ocimum sanctum", "Organic India", "Ayurveda", 180),
  m("Chyawanprash 500g", "Ayurvedic blend", "Dabur", "Ayurveda", 150),
];
