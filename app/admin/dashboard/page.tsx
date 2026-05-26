"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import OrderTable from "@/components/OrderTable";
import StatsCard from "@/components/StatsCard";
import { LaundryOrder, LaundryStatus, laundryData } from "@/data/laundryData";
import { loadOrders, makeInvoice, rupiah, saveOrders, statuses } from "@/lib/utils";

const emptyForm = {
  id: "",
  name: "",
  phone: "",
  invoice: "",
  weight: 1,
  service: "Cuci Setrika",
  status: "DITERIMA" as LaundryStatus,
  createdAt: "",
  estimatedFinish: "",
  pickupDate: "",
  notes: "Pesanan baru diterima oleh admin.",
  price: 0,
};

export default function Dashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<LaundryOrder[]>([]);
  const [form, setForm] = useState<LaundryOrder>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (localStorage.getItem("shuttle-admin") !== "true") {
      router.push("/admin/login");
      return;
    }
    setOrders(loadOrders(laundryData));
  }, [router]);

  useEffect(() => {
    if (orders.length) saveOrders(orders);
  }, [orders]);

  const stats = useMemo(() => {
    const completed = orders.filter((o) => ["SELESAI", "SIAP_DIAMBIL", "DIKIRIM"].includes(o.status)).length;
    const progress = orders.length - completed;
    const delayed = orders.filter((o) => {
      const finish = new Date(o.estimatedFinish).getTime();
      return finish < Date.now() && !["SELESAI", "SIAP_DIAMBIL", "DIKIRIM"].includes(o.status);
    }).length;
    const revenue = orders.reduce((sum, order) => sum + (Number(order.price) || 0), 0);
    return { completed, progress, delayed, revenue };
  }, [orders]);

  function resetForm() {
    setForm({ ...emptyForm, id: "", invoice: makeInvoice(orders) });
    setEditingId(null);
  }

  function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    const now = new Date().toLocaleString("id-ID", { hour12: false });
    const payload: LaundryOrder = {
      ...form,
      id: editingId || String(Date.now()),
      invoice: form.invoice || makeInvoice(orders),
      weight: Number(form.weight) || 1,
      price: Number(form.price) || 0,
      createdAt: form.createdAt || now,
      history: [
        ...(form.history || []),
        { status: form.status, time: now },
      ],
    };

    if (editingId) {
      setOrders((prev) => prev.map((order) => (order.id === editingId ? payload : order)));
    } else {
      setOrders((prev) => [payload, ...prev]);
    }
    setForm({ ...emptyForm, invoice: makeInvoice(orders) });
    setEditingId(null);
  }

  function editOrder(order: LaundryOrder) {
    setForm(order);
    setEditingId(order.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteOrder(id: string) {
    const confirmed = window.confirm("Yakin mau hapus data order ini? Data akan hilang dari browser ini.");
    if (!confirmed) return;
    setOrders((prev) => prev.filter((order) => order.id !== id));
  }

  function updateStatus(id: string, status: LaundryStatus) {
    const now = new Date().toLocaleString("id-ID", { hour12: false });
    setOrders((prev) =>
      prev.map((order) =>
        order.id === id
          ? {
              ...order,
              status,
              notes: `Status terakhir diperbarui admin: ${status}`,
              history: [...(order.history || []), { status, time: now }],
            }
          : order
      )
    );
  }

  function resetDummyData() {
    if (!window.confirm("Kembalikan data ke dummy awal? Perubahan admin akan hilang.")) return;
    setOrders(laundryData);
    saveOrders(laundryData);
  }

  return (
    <main className="min-h-screen bg-blue-50 px-4 py-8">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-[260px_1fr]">
        <AdminSidebar />
        <section>
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-black">Dashboard Admin</h1>
              <p className="text-gray-500">Tambah, edit, hapus, update status, cetak invoice, dan kirim WhatsApp pelanggan.</p>
            </div>
            <button onClick={resetDummyData} className="rounded-2xl border border-blue-100 bg-white px-4 py-3 text-sm font-bold text-primary-700">
              Reset Data Dummy
            </button>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatsCard title="Total Orders" value={orders.length} sub="Semua data tersimpan" />
            <StatsCard title="In Progress" value={stats.progress} sub="Masih diproses" />
            <StatsCard title="Completed" value={stats.completed} sub="Selesai/ambil/kirim" />
            <StatsCard title="Delayed" value={stats.delayed} sub="Lewat estimasi" />
            <StatsCard title="Revenue" value={rupiah(stats.revenue)} sub="Estimasi omzet" />
          </div>

          <form onSubmit={submitOrder} className="mb-6 rounded-3xl bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">{editingId ? "Edit Order" : "Tambah Order Baru"}</h2>
                <p className="text-sm text-gray-500">Data akan tersimpan di browser admin memakai localStorage.</p>
              </div>
              {editingId && (
                <button type="button" onClick={resetForm} className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-bold text-gray-700">
                  Batal Edit
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl border px-4 py-3" placeholder="Nama pelanggan" />
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-2xl border px-4 py-3" placeholder="No WhatsApp / HP" />
              <input value={form.invoice} onChange={(e) => setForm({ ...form, invoice: e.target.value })} className="rounded-2xl border px-4 py-3" placeholder="Invoice, contoh SHL-021" />
              <input type="number" min="1" value={form.weight} onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })} className="rounded-2xl border px-4 py-3" placeholder="Berat kg" />
              <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} className="rounded-2xl border px-4 py-3">
                <option>Cuci Kering</option>
                <option>Cuci Setrika</option>
                <option>Express</option>
                <option>Sepatu</option>
                <option>Bed Cover</option>
                <option>Karpet</option>
              </select>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as LaundryStatus })} className="rounded-2xl border px-4 py-3">
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
              <input value={form.createdAt} onChange={(e) => setForm({ ...form, createdAt: e.target.value })} className="rounded-2xl border px-4 py-3" placeholder="Tanggal masuk" />
              <input value={form.estimatedFinish} onChange={(e) => setForm({ ...form, estimatedFinish: e.target.value })} className="rounded-2xl border px-4 py-3" placeholder="Estimasi selesai" />
              <input value={form.pickupDate || ""} onChange={(e) => setForm({ ...form, pickupDate: e.target.value })} className="rounded-2xl border px-4 py-3" placeholder="Tanggal ambil" />
              <input type="number" value={form.price || 0} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="rounded-2xl border px-4 py-3" placeholder="Total harga" />
              <textarea value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="rounded-2xl border px-4 py-3 md:col-span-2" placeholder="Catatan admin" />
            </div>

            <button className="mt-4 rounded-2xl bg-primary-600 px-6 py-3 font-bold text-white hover:bg-primary-700">
              {editingId ? "Simpan Perubahan" : "Tambah Order"}
            </button>
          </form>

          <OrderTable orders={orders} onEdit={editOrder} onDelete={deleteOrder} onStatusChange={updateStatus} />
        </section>
      </div>
    </main>
  );
}
