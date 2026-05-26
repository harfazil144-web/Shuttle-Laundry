"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { MessageCircle, PackageCheck, QrCode, Search } from "lucide-react";
import { LaundryOrder, laundryData } from "@/data/laundryData";
import StatusTimeline from "@/components/StatusTimeline";
import { loadOrders, rupiah, statusLabel, whatsappLink } from "@/lib/utils";

export default function TrackingForm() {
  const [keyword, setKeyword] = useState("");
  const [orders, setOrders] = useState<LaundryOrder[]>([]);
  const [result, setResult] = useState<LaundryOrder | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [qr, setQr] = useState("");

  useEffect(() => {
    setOrders(loadOrders(laundryData));
  }, []);

  useEffect(() => {
    if (!result) return;
    const url = `${window.location.origin}/tracking?invoice=${result.invoice}`;
    QRCode.toDataURL(url, { margin: 2, width: 180 }).then(setQr).catch(() => setQr(""));
  }, [result]);

  function handleSearch(value = keyword) {
    const searchValue = value.trim().toLowerCase();
    const found = orders.find(
      (order) => order.phone.toLowerCase() === searchValue || order.invoice.toLowerCase() === searchValue
    );
    setResult(found || null);
    setNotFound(!found);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invoice = params.get("invoice");
    if (invoice) {
      setKeyword(invoice);
      setTimeout(() => handleSearch(invoice), 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders.length]);

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white">
          <PackageCheck size={30} />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Tracking Laundry</h1>
        <p className="mt-2 text-gray-600">Masukkan nomor HP atau invoice untuk melihat status laundry kamu.</p>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Contoh: 081234567890 atau SHL-001"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-primary-500"
          />
          <button
            onClick={() => handleSearch()}
            className="flex items-center justify-center gap-2 rounded-2xl bg-primary-600 px-6 py-3 font-semibold text-white hover:bg-primary-700"
          >
            <Search size={18} />
            Lacak Laundry
          </button>
        </div>
        <p className="mt-3 text-xs text-gray-400">Smart suggestion: coba SHL-001 atau 081234567890</p>
      </div>

      {notFound && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          Data laundry tidak ditemukan. Pastikan nomor HP atau invoice sudah benar.
        </div>
      )}

      {result && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-soft">
            <h2 className="mb-4 text-xl font-bold text-gray-900">Detail Pesanan</h2>
            <div className="space-y-3 text-sm">
              <Info label="Nama Pelanggan" value={result.name} />
              <Info label="Invoice" value={result.invoice} />
              <Info label="No HP / WA" value={result.phone} />
              <Info label="Berat Laundry" value={`${result.weight} kg`} />
              <Info label="Jenis Layanan" value={result.service} />
              <Info label="Tanggal Masuk" value={result.createdAt} />
              <Info label="Estimasi Selesai" value={result.estimatedFinish} />
              <Info label="Tanggal Ambil" value={result.pickupDate || "-"} />
              <Info label="Total" value={rupiah(result.price || 0)} />
            </div>

            <div className="mt-5 rounded-2xl bg-blue-50 p-4">
              <p className="text-sm font-medium text-primary-700">Status saat ini:</p>
              <p className="text-lg font-bold text-primary-900">{statusLabel[result.status]}</p>
              <p className="mt-2 text-sm text-gray-600">{result.notes || "Status laundry sudah diperbarui oleh admin."}</p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <a
                href={whatsappLink(result.phone, result.invoice, result.status)}
                target="_blank"
                className="flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold text-white"
              >
                <MessageCircle size={16} />
                Chat WhatsApp
              </a>
              <button
                onClick={() => navigator.clipboard.writeText(`${window.location.origin}/tracking?invoice=${result.invoice}`)}
                className="flex items-center justify-center gap-2 rounded-2xl border border-blue-100 px-4 py-3 text-sm font-semibold text-primary-700"
              >
                <QrCode size={16} />
                Copy Link QR
              </button>
            </div>

            {qr && (
              <div className="mt-5 rounded-3xl border border-blue-100 p-4 text-center">
                <p className="mb-3 text-sm font-bold text-gray-700">QR Tracking Invoice</p>
                <img src={qr} alt="QR tracking invoice" className="mx-auto h-40 w-40" />
                <p className="mt-2 text-xs text-gray-400">Scan QR untuk membuka status invoice ini.</p>
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-gray-900">Progress Laundry</h2>
            <p className="mt-2 text-sm text-gray-500">Status timestamp mengikuti riwayat update dari admin.</p>
            <StatusTimeline currentStatus={result.status} />

            {result.history && result.history.length > 0 && (
              <div className="mt-5 rounded-2xl bg-gray-50 p-4">
                <h3 className="font-bold text-gray-800">Riwayat Update</h3>
                <div className="mt-3 space-y-2 text-sm">
                  {result.history.map((item, index) => (
                    <div key={`${item.status}-${index}`} className="flex justify-between gap-3 border-b border-gray-200 pb-2">
                      <span>{statusLabel[item.status]}</span>
                      <span className="text-right text-gray-400">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-gray-100 pb-2">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-semibold text-gray-800">{value}</span>
    </div>
  );
}
