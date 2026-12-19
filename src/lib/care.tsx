import { createContext, use, useCallback, useEffect, useState, type PropsWithChildren } from "react";

import type { IconName } from "@/components/icon-data";
import { ApiError, type Appointment, type Prescription, type Role } from "@/lib/api";
import { doctorName, visitDate } from "@/lib/format";
import { careApi } from "@/lib/services";
import { readJson, writeJson } from "@/lib/storage";

export type Notification = {
  id: string;
  icon: IconName;
  tone: "blue" | "green" | "red";
  title: string;
  body: string;
  at: number;
  href: "/visits" | "/prescriptions";
};

type CareContextValue = {
  appointments: Appointment[];
  prescriptions: Prescription[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  notifications: Notification[];
  unread: number;
  lastSeen: number;
  markSeen: () => void;
  // Medicines saved to take to a pharmacy: catalogue id → quantity
  medicineList: Record<string, number>;
  setQuantity: (id: string, quantity: number) => void;
  clearMedicineList: () => void;
};

const CareContext = createContext<CareContextValue | null>(null);

export function useCare() {
  const value = use(CareContext);
  if (!value) throw new Error("useCare must be used inside <CareProvider>");
  return value;
}

export const personName = (person: Appointment["doctor"]) => (typeof person === "string" ? undefined : person.fullName);

// The API has no notifications route, so these are built from real visit and
// prescription changes.
function buildNotifications(role: Role, appointments: Appointment[], prescriptions: Prescription[]): Notification[] {
  const items: Notification[] = [];
  for (const a of appointments) {
    const when = `${visitDate(a.appointmentDate)}, ${a.appointmentTime}`;
    if (role === "doctor") {
      if (a.status === "Pending") {
        const body = `${personName(a.patient) ?? "A patient"} asked for ${when}.`;
        items.push({ id: a._id, icon: "calendar", tone: "blue", title: "New visit request", body, at: Date.parse(a.createdAt), href: "/visits" });
      }
      continue;
    }
    const doctor = doctorName(personName(a.doctor));
    const at = Date.parse(a.updatedAt);
    const base = { id: `${a._id}-${a.status}`, icon: "calendar" as const, at, href: "/visits" as const };
    if (a.status === "Confirmed") items.push({ ...base, tone: "green", title: "Visit confirmed", body: `${doctor} will see you on ${when}.` });
    if (a.status === "Cancelled") items.push({ ...base, tone: "red", title: "Visit cancelled", body: `Your visit with ${doctor} on ${when} was cancelled.` });
    if (a.status === "Rescheduled") items.push({ ...base, tone: "blue", title: "Visit rescheduled", body: `Your visit with ${doctor} has changed. Check the details.` });
  }
  if (role === "patient") {
    for (const p of prescriptions) {
      items.push({
        id: p._id,
        icon: "pill",
        tone: "green",
        title: "New prescription",
        body: `${doctorName(personName(p.doctor))} sent you a prescription.`,
        at: Date.parse(p.createdAt),
        href: "/prescriptions",
      });
    }
  }
  return items.sort((x, y) => y.at - x.at);
}

export function CareProvider({ userId, role, token, children }: PropsWithChildren<{ userId: string; role: Role; token: string }>) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSeen, setLastSeen] = useState(0);
  const [medicineList, setMedicineList] = useState<Record<string, number>>({});

  const refresh = useCallback(async () => {
    // Admins have no visits or prescriptions of their own.
    if (role === "admin") {
      setIsLoading(false);
      return;
    }
    try {
      const [visits, scripts] = await Promise.all([careApi.appointments(token, role), careApi.prescriptions(token, role)]);
      setAppointments(visits);
      setPrescriptions(scripts);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn’t load your visits.");
    } finally {
      setIsLoading(false);
    }
  }, [role, token]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [seen, list] = await Promise.all([
        readJson<number>(`seen-${userId}`),
        readJson<Record<string, number>>(`medicines-${userId}`),
      ]);
      if (cancelled) return;
      setLastSeen(seen ?? 0);
      setMedicineList(list ?? {});
      await refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, refresh]);

  const saveList = (next: Record<string, number>) => {
    setMedicineList(next);
    writeJson(`medicines-${userId}`, next).catch(() => {});
  };

  const notifications = buildNotifications(role, appointments, prescriptions);

  return (
    <CareContext
      value={{
        appointments,
        prescriptions,
        isLoading,
        error,
        refresh,
        notifications,
        unread: notifications.filter((n) => n.at > lastSeen).length,
        lastSeen,
        markSeen: () => {
          const now = Date.now();
          setLastSeen(now);
          writeJson(`seen-${userId}`, now).catch(() => {});
        },
        medicineList,
        setQuantity: (id, quantity) => {
          const next = { ...medicineList };
          if (quantity > 0) next[id] = quantity;
          else delete next[id];
          saveList(next);
        },
        clearMedicineList: () => saveList({}),
      }}
    >
      {children}
    </CareContext>
  );
}
