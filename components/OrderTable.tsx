"use client";

import { Edit, MessageCircle, Printer, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { LaundryOrder, LaundryStatus } from "@/data/laundryData";
import { rupiah, statusLabel, statuses, whatsappLink } from "@/lib/utils";

type Props = {
  orders: LaundryOrder[];
  onEdit: (order: LaundryOrder) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: LaundryStatus) => void;
};

export default function OrderTable({ orders, onEdit, onDelete, onStatusChange }: Props) {
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.toLowerCase();
    return orders.filter((order) => (order.name + order.phone + order.invoice + order.service).toLowerCase().includes(q));
  }, [orders, query]);

  return (
    <div className="rounded-3xl bg-white p-5 shadow-soft">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold">Semua Order</h2>
          <p className="text-sm text-gray-500">Admin bisa edit, hapus, update status, cetak invoice, dan chat WhatsApp.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, HP, invoice..."
            className="w-full rounded-2xl border border-blue-100 px-10 py-3 outline-none focus:border-primary-500 md:w-80"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead>
            <tr className="border-b text-gray-500">
              <th className="py-3">Invoice</th>
              <th>Pelanggan</th>
              <th>Layanan</th>
              <th>Jadwal</th>
              <th>Status</th>
              <th>Total</th>
              <th>Update Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((order) => (
              <tr key={order.id} className="border-b border-gray-100 align-top">
                <td className="py-4 font-bold text-primary-700">{order.invoice}</td>
                <td>
                  <p className="font-semibold text-gray-900">{order.name}</p>
                  <p className="text-gray-400">{order.phone}</p>
                </td>
                <td>{order.service} • {order.weight} kg</td>
                <td>
                  <p>Masuk: {order.createdAt || "-"}</p>
                  <p className="text-gray-400">Estimasi: {order.estimatedFinish || "-"}</p>
                </td>
                <td>
                  <span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-primary-700">
                    {statusLabel[order.status]}
                  </span>
                  <p className="mt-2 max-w-xs text-xs text-gray-400">{order.notes}</p>
                </td>
                <td>{rupiah(order.price || 0)}</td>
                <td>
                  <select
                    value={order.status}
                    onChange={(e) => onStatusChange(order.id, e.target.value as LaundryStatus)}
                    className="rounded-xl border px-3 py-2"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{statusLabel[status]}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => onEdit(order)} className="rounded-xl bg-blue-50 p-2 text-primary-700" title="Edit data">
                      <Edit size={17} />
                    </button>
                    <button onClick={() => onDelete(order.id)} className="rounded-xl bg-red-50 p-2 text-red-600" title="Hapus data">
                      <Trash2 size={17} />
                    </button>
                    <button onClick={() => window.print()} className="rounded-xl bg-gray-100 p-2 text-gray-700" title="Print invoice">
                      <Printer size={17} />
                    </button>
                    <a
                      href={whatsappLink(order.phone, order.invoice, order.status)}
                      target="_blank"
                      className="rounded-xl bg-green-50 p-2 text-green-700"
                      title="Kirim WhatsApp"
                    >
                      <MessageCircle size={17} />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {list.length === 0 && <p className="py-8 text-center text-gray-500">Data tidak ditemukan.</p>}
    </div>
  );
}
