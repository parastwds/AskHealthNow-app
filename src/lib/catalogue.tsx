import { createContext, use, useCallback, useEffect, useState, type PropsWithChildren } from "react";

import { ApiError, catalogueApi, type LabPackage, type MedicalStore, type Medicine } from "@/lib/api";

type CatalogueContextValue = {
  // null until the first successful load
  labPackages: LabPackage[] | null;
  stores: MedicalStore[] | null;
  medicines: Medicine[] | null;
  error: string | null;
  refresh: () => Promise<void>;
};

const CatalogueContext = createContext<CatalogueContextValue | null>(null);

export function useCatalogue() {
  const value = use(CatalogueContext);
  if (!value) throw new Error("useCatalogue must be used inside <CatalogueProvider>");
  return value;
}

export function CatalogueProvider({ token, children }: PropsWithChildren<{ token: string }>) {
  const [labPackages, setLabPackages] = useState<LabPackage[] | null>(null);
  const [stores, setStores] = useState<MedicalStore[] | null>(null);
  const [medicines, setMedicines] = useState<Medicine[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    // Clearing the error shows the loading state again while retrying.
    setError(null);
    // Each list loads on its own, so one failing doesn’t blank the others.
    const results = await Promise.allSettled([
      catalogueApi.labPackages(token).then(setLabPackages),
      catalogueApi.stores(token).then(setStores),
      catalogueApi.medicines(token).then(setMedicines),
    ]);
    const failed = results.find((r) => r.status === "rejected");
    if (failed) setError(failed.reason instanceof ApiError ? failed.reason.message : "Couldn’t load the catalogue.");
  }, [token]);

  useEffect(() => {
    (async () => {
      await refresh();
    })();
  }, [refresh]);

  return <CatalogueContext value={{ labPackages, stores, medicines, error, refresh }}>{children}</CatalogueContext>;
}
