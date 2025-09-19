"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  useGetAppointmentsQuery,
  useGetDoctorsQuery,
  useUpdateAppointmentMutation,
  useDeleteAppointmentMutation,
} from "@/store/api";
import { useTheme } from "next-themes";
import { getCurrentUser } from "@/utils/auth";

export default function AdminAppointmentsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const focusId = params?.get("focus") || null;

  const { data: appointments = [], isLoading: apptLoading } =
    useGetAppointmentsQuery();
  const { data: doctors = [] } = useGetDoctorsQuery();

  const [updateAppointment] = useUpdateAppointmentMutation();
  const [deleteAppointment] = useDeleteAppointmentMutation();

  const [query, setQuery] = useState("");
  const [filterDoctor, setFilterDoctor] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 20;

  const filtered = useMemo(() => {
    let arr = (appointments || []).slice();
    if (filterDoctor !== "all")
      arr = arr.filter((a) => String(a.doctorId) === String(filterDoctor));
    if (filterStatus !== "all") {
      arr = arr.filter((a) => {
        const st =
          a.status === true || a.status === "confirmed"
            ? "confirmed"
            : a.status === "cancelled" || a.status === "canceled"
            ? "cancelled"
            : "pending";
        return st === filterStatus;
      });
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      arr = arr.filter(
        (a) =>
          (a.patientName || "").toLowerCase().includes(q) ||
          (a.patientPhone || "").toLowerCase().includes(q) ||
          (String(a.id) || "").toLowerCase().includes(q)
      );
    }
    arr.sort((a, b) => {
      if (a.date === b.date) return (b.time || "").localeCompare(a.time || "");
      return b.date.localeCompare(a.date);
    });

    return arr;
  }, [appointments, filterDoctor, filterStatus, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageData = filtered.slice((page - 1) * perPage, page * perPage);

  const handleConfirm = async (id) => {
    const appt = appointments.find((a) => a.id === id);
    if (!appt) return toast.error("Не найдено");
    try {
      await updateAppointment({ ...appt, status: "confirmed" }).unwrap();
      toast.success("Подтверждено");
    } catch (e) {
      console.error(e);
      toast.error("Ошибка");
    }
  };
  const handleCancel = async (id) => {
    const appt = appointments.find((a) => a.id === id);
    if (!appt) return toast.error("Не найдено");
    try {
      await updateAppointment({ ...appt, status: "cancelled" }).unwrap();
      toast.success("Отменено");
    } catch (e) {
      console.error(e);
      toast.error("Ошибка");
    }
  };
  const handleDelete = async (id) => {
    if (!confirm("Удалить запись?")) return;
    try {
      await deleteAppointment(id).unwrap();
      toast.success("Удалено");
    } catch (e) {
      console.error(e);
      toast.error("Ошибка");
    }
  };

  const { theme } = useTheme();

  const user = getCurrentUser();
  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className="p-4 md:p-8">
      <Toaster />
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Записи — все</h1>
        <div className="flex gap-2">
          <button
            onClick={() => router.back()}
            className="px-3 py-1 border rounded"
          >
            Назад
          </button>
        </div>
      </div>

      <div className=" rounded shadow p-4 mb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Поиск по пациенту/телефону/ID"
              className="border rounded px-3 py-2 w-72"
            />
            <select
              value={filterDoctor}
              onChange={(e) => {
                setFilterDoctor(e.target.value);
                setPage(1);
              }}
              className={`"border rounded px-2 py-2 ${
                theme === "dark" ? "bg-black" : "bg-white"
              }`}
            >
              <option value="all">Все врачи</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setPage(1);
              }}
              className={`"border rounded px-2 py-2 ${
                theme === "dark" ? "bg-black" : "bg-white"
              }`}
            >
              <option value="all">Все статусы</option>
              <option value="pending">Ожидает</option>
              <option value="confirmed">Подтвержден</option>
              <option value="cancelled">Отменён</option>
            </select>
          </div>
        </div>
      </div>

      <div className=" rounded shadow overflow-x-auto">
        <table className="w-full table-auto text-sm">
          <thead className="bg-gray-50 text-xs text-gray-600">
            <tr>
              <th className="px-3 py-2">Пациент</th>
              <th className="px-3 py-2">Телефон</th>
              <th className="px-3 py-2">Врач</th>
              <th className="px-3 py-2">Дата</th>
              <th className="px-3 py-2">Время</th>
              <th className="px-3 py-2">Статус</th>
              <th className="px-3 py-2">Действия</th>
            </tr>
          </thead>
          <tbody>
            {apptLoading ? (
              <tr>
                <td colSpan="7" className="p-6 text-center">
                  Загрузка...
                </td>
              </tr>
            ) : pageData.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-6 text-center">
                  Записи не найдены
                </td>
              </tr>
            ) : (
              pageData.map((a) => {
                const doc = doctors.find(
                  (d) => String(d.id) === String(a.doctorId)
                );
                const status =
                  a.status === true || a.status === "confirmed"
                    ? "confirmed"
                    : a.status === "cancelled" || a.status === "canceled"
                    ? "cancelled"
                    : "pending";
                const isFocused = focusId && String(focusId) === String(a.id);
                return (
                  <tr
                    key={a.id}
                    className={`${isFocused ? "bg-yellow-50" : ""} border-b`}
                  >
                    <td className="px-3 py-2">
                      {a.patientName || `Пациент ${a.patientId}`}
                    </td>
                    <td className="px-3 py-2">
                      {a.patientPhone || a.patientPhoneNumber || "—"}
                    </td>
                    <td className="px-3 py-2">
                      {doc?.name || `Dr ${a.doctorId}`}
                    </td>
                    <td className="px-3 py-2">{a.date}</td>
                    <td className="px-3 py-2">{a.time || "—"}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          status === "confirmed"
                            ? "bg-green-100 text-green-700"
                            : status === "cancelled"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-2 space-x-2">
                      <button
                        onClick={() => handleConfirm(a.id)}
                        className="px-2 py-1 bg-green-600 text-white rounded text-xs"
                      >
                        Подтвердить
                      </button>
                      <button
                        onClick={() => handleCancel(a.id)}
                        className="px-2 py-1 bg-yellow-500 text-white rounded text-xs"
                      >
                        Отменить
                      </button>
                      <button
                        onClick={() => handleDelete(a.id)}
                        className="px-2 py-1 bg-red-600 text-white rounded text-xs"
                      >
                        Удалить
                      </button>
                      <button
                        onClick={() => router.push(`/patients/${a.id}`)}
                        className="px-2 py-1 bg-gray-100 text-black rounded text-xs cursor-pointer"
                      >
                        Профиль
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="text-sm text-gray-500">
          Показано {filtered.length} результатов
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-2 py-1 border rounded disabled:opacity-50"
          >
            Назад
          </button>
          <div className="text-sm">
            Стр. {page} / {totalPages}
          </div>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-2 py-1 border rounded disabled:opacity-50"
          >
            Вперёд
          </button>
        </div>
      </div>
    </div>
  );
}
