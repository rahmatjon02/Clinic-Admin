"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Users,
  Calendar,
  Star,
} from "lucide-react";

import {
  useGetDoctorsQuery,
  useGetAppointmentsQuery,
  useGetUsersQuery,
  useGetReviewsQuery,
  useGetServicesQuery,
  useUpdateAppointmentMutation,
  useDeleteAppointmentMutation,
  useGetContactQuery,
} from "@/store/api";
import { useLocale } from "next-intl";
import { getCurrentUser } from "@/utils/auth";

function pad(n) {
  return String(n).padStart(2, "0");
}
function formatDateYMD(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function monthLabel(date) {
  const locale = useLocale();
  return date.toLocaleString(locale, { month: "long", year: "numeric" });
}
function daysInMonth(y, m0) {
  return new Date(y, m0 + 1, 0).getDate();
}

export default function AdminDashboard() {
  const router = useRouter();

  const now = new Date();
  const [monthDate, setMonthDate] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1)
  );

  const { data: doctors = [] } = useGetDoctorsQuery();
  const { data: appointments = [] } = useGetAppointmentsQuery();
  const { data: users = [] } = useGetUsersQuery();
  const { data: reviews = [] } = useGetReviewsQuery();
  const { data: services = [] } = useGetServicesQuery();
  const { data: contact = {} } = useGetContactQuery();

  const [updateAppointment] = useUpdateAppointmentMutation();
  const [deleteAppointment] = useDeleteAppointmentMutation();

  const year = monthDate.getFullYear();
  const monthIdx = monthDate.getMonth();
  const daysCount = daysInMonth(year, monthIdx);

  const daysArray = useMemo(() => {
    const arr = [];
    for (let d = 1; d <= daysCount; d++) {
      arr.push(formatDateYMD(new Date(year, monthIdx, d)));
    }
    return arr;
  }, [year, monthIdx, daysCount]);

  const appointmentsThisMonth = useMemo(() => {
    return (appointments || []).filter((a) => {
      if (!a?.date) return false;
      return a.date.startsWith(`${year}-${pad(monthIdx + 1)}`);
    });
  }, [appointments, year, monthIdx]);

  const chartData = useMemo(() => {
    const map = {};
    daysArray.forEach((d) => (map[d] = 0));

    (appointmentsThisMonth || []).forEach((a) => {
      if (map[a.date] !== undefined) map[a.date] += 1;
    });
    return daysArray.map((d) => ({ date: d.slice(5), count: map[d] }));
  }, [daysArray, appointmentsThisMonth]);

  const totalDoctors = doctors.length;
  const totalPatients = users.length;
  const appointmentsThisMonthCount = appointmentsThisMonth.length;
  const todayStr = formatDateYMD(new Date());

  const avgRating = useMemo(() => {
    if (!reviews?.length) return null;
    const nums = reviews.map((r) => Number(r.rating)).filter((n) => !isNaN(n));
    if (!nums.length) return null;
    return (nums.reduce((s, v) => s + v, 0) / nums.length).toFixed(1);
  }, [reviews]);

  const topDoctors = useMemo(() => {
    const counts = {};
    appointmentsThisMonth.forEach((a) => {
      const id = String(a.doctorId);
      counts[id] = (counts[id] || 0) + 1;
    });
    const arr = Object.entries(counts)
      .map(([id, cnt]) => {
        const d = doctors.find((x) => String(x.id) === String(id));
        return {
          id,
          name: d?.name || `Dr ${id}`,
          count: cnt,
          image: d?.image || "",
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    return arr;
  }, [appointmentsThisMonth, doctors]);

  const lastTen = useMemo(() => {
    const copy = (appointments || []).slice();
    copy.sort((a, b) => {
      if (a.date === b.date) return (b.time || "").localeCompare(a.time || "");
      return b.date.localeCompare(a.date);
    });
    return copy.slice(0, 10);
  }, [appointments]);

  const handleConfirm = async (id) => {
    const ap = appointments.find((a) => a.id === id);
    if (!ap) return toast.error("Запись не найдена");
    try {
      await updateAppointment({ ...ap, status: "confirmed" }).unwrap();
      toast.success("Запись подтверждена");
    } catch (e) {
      console.error(e);
      toast.error("Ошибка подтверждения");
    }
  };
  const handleCancel = async (id) => {
    const ap = appointments.find((a) => a.id === id);
    if (!ap) return toast.error("Запись не найдена");
    try {
      await updateAppointment({ ...ap, status: "cancelled" }).unwrap();
      toast.success("Запись отменена");
    } catch (e) {
      console.error(e);
      toast.error("Ошибка отмены");
    }
  };
  const handleDelete = async (id) => {
    if (!confirm("Удалить запись?")) return;
    try {
      await deleteAppointment(id).unwrap();
      toast.success("Запись удалена");
    } catch (e) {
      console.error(e);
      toast.error("Ошибка удаления");
    }
  };

  const user = getCurrentUser();
  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  const prevMonth = () =>
    setMonthDate((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const nextMonth = () =>
    setMonthDate((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));
  const goToday = () =>
    setMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));

  return (
    <div className="p-4 md:p-8">
      <Toaster />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Админ — Обзор</h1>
          <p className="text-sm text-gray-500 mt-1">
            {contact?.address?.ru || "Клиника"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="px-3 py-2 rounded border  flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Пред.
          </button>
          <button onClick={goToday} className="px-3 py-2 rounded border ">
            Сегодня
          </button>
          <button
            onClick={nextMonth}
            className="px-3 py-2 rounded border  flex items-center gap-2"
          >
            След. <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* top metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div
          className={`text-black bg-indigo-50  border rounded-lg p-4 shadow-sm flex items-center gap-4`}
        >
          <div className="p-3 bg-indigo-100 rounded-lg">
            <Users size={20} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Врачи</p>
            <p className="text-2xl font-semibold">{totalDoctors}</p>
            <p className="text-xs text-gray-400 mt-1">
              Специальностей: {services?.length || 0}
            </p>
          </div>
        </div>

        <div className="text-black bg-cyan-50  border rounded-lg p-4 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-cyan-100 rounded-lg">
            <Users size={20} className="text-cyan-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Пациенты</p>
            <p className="text-2xl font-semibold">{totalPatients}</p>
            <p className="text-xs text-gray-400 mt-1">
              Всего пользователей: {users.length}
            </p>
          </div>
        </div>

        <div className="text-black bg-amber-50  border rounded-lg p-4 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-100 rounded-lg">
            <Calendar size={20} className="text-amber-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Записи (в месяце)</p>
            <p className="text-2xl font-semibold">
              {appointmentsThisMonthCount}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Сегодня: {appointments.filter((a) => a.date === todayStr).length}
            </p>
          </div>
        </div>

        <div className="text-black bg-emerald-50  border rounded-lg p-4 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-100 rounded-lg">
            <Star size={20} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Отзывы</p>
            <p className="text-2xl font-semibold">
              {avgRating ? `${avgRating} ★` : "—"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Всего отзывов: {reviews.length}
            </p>
          </div>
        </div>
      </div>

      {/* charts + side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2  rounded-xl shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Записи — {monthLabel(monthDate)}</h3>
            <div className="text-sm text-gray-400">
              {formatDateYMD(new Date())}
            </div>
          </div>

          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="#f3f4f6" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#4F46E5"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className=" rounded-xl shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Топ врачей</h3>
            <button
              onClick={() => router.push("/doctors")}
              className="text-sm text-indigo-600 flex items-center gap-2"
            >
              Все врачи <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="space-y-3">
            {topDoctors.length === 0 ? (
              <p className="text-sm text-gray-500">Нет данных</p>
            ) : (
              topDoctors.map((d, i) => (
                <div key={d.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={d.image || "/avatar-placeholder.png"}
                      alt={d.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-medium text-sm">{d.name}</div>
                      <div className="text-xs text-gray-400">
                        Записей: {d.count}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">{d.count}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* last 10 records */}
      <div className=" rounded-xl shadow p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Последние 10 записей</h3>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/appointments")}
              className="px-3 py-1 bg-indigo-600 text-white rounded text-sm cursor-pointer"
            >
              Перейти к записям
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto text-sm">
            <thead className="text-xs text-gray-500 text-left">
              <tr>
                <th className="py-2 px-2">Пациент</th>
                <th className="py-2 px-2">Телефон</th>
                <th className="py-2 px-2">Врач</th>
                <th className="py-2 px-2">Дата</th>
                <th className="py-2 px-2">Время</th>
                <th className="py-2 px-2">Статус</th>
                <th className="py-2 px-2">Действия</th>
              </tr>
            </thead>

            <tbody className="text-gray-600">
              {lastTen.map((a) => {
                const doc = doctors.find(
                  (d) => String(d.id) === String(a.doctorId)
                );
                const status =
                  a.status === true || a.status === "confirmed"
                    ? "confirmed"
                    : a.status === "cancelled" || a.status === "canceled"
                    ? "cancelled"
                    : "pending";
                return (
                  <tr key={a.id} className="border-t">
                    <td className="py-2 px-2">
                      {a.patientName || `Пациент ${a.patientId}`}
                    </td>
                    <td className="py-2 px-2">
                      {a.patientPhone || a.patientPhoneNumber || "—"}
                    </td>
                    <td className="py-2 px-2">
                      {doc?.name || `Dr ${a.doctorId}`}
                    </td>
                    <td className="py-2 px-2">{a.date}</td>
                    <td className="py-2 px-2">{a.time || "—"}</td>
                    <td className="py-2 px-2">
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
                    <td className="py-2 px-2 space-x-2">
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
                        className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                      >
                        Профиль
                      </button>
                    </td>
                  </tr>
                );
              })}
              {lastTen.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-4 text-center text-gray-500">
                    Нет записей
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
