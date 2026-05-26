import { LaundryOrder, LaundryStatus } from "@/data/laundryData";

export const STORAGE_KEY = "shuttle-laundry-orders";

export const statuses: LaundryStatus[] = [
  "DITERIMA",
  "MENGANTRI",
  "DICUCI",
  "DIKERINGKAN",
  "DISETRIKA",
  "DILIPAT",
  "SELESAI",
  "SIAP_DIAMBIL",
  "DIKIRIM",
];

export const statusLabel: Record<LaundryStatus, string> = {
  DITERIMA: "Diterima",
  MENGANTRI: "Mengantri",
  DICUCI: "Sedang Dicuci",
  DIKERINGKAN: "Sedang Dikeringkan",
  DISETRIKA: "Sedang Disetrika",
  DILIPAT: "Sedang Dilipat",
  SELESAI: "Sudah Selesai",
  SIAP_DIAMBIL: "Siap Diambil",
  DIKIRIM: "Dalam Pengiriman",
};

export function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n || 0);
}

export function loadOrders(fallback: LaundryOrder[]): LaundryOrder[] {
  if (typeof window === "undefined") return fallback;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(saved) as LaundryOrder[];
  } catch {
    return fallback;
  }
}

export function saveOrders(orders: LaundryOrder[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }
}

export function makeInvoice(orders: LaundryOrder[]) {
  const next = orders.length + 1;
  return `SHL-${String(next).padStart(3, "0")}`;
}

export function whatsappLink(phone: string, invoice: string, status: LaundryStatus) {
  const clean = phone.replace(/[^0-9]/g, "").replace(/^0/, "62");
  const text = encodeURIComponent(
    `Halo, laundry Anda dengan invoice ${invoice} saat ini berstatus: ${statusLabel[status]}. Terima kasih sudah menggunakan Shuttle Laundry.`
  );
  return `https://wa.me/${clean}?text=${text}`;
}
