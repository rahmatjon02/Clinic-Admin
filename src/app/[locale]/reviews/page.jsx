"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  useGetReviewsQuery,
  useDeleteReviewMutation,
  useGetDoctorsQuery,
} from "@/store/api";
import { useTheme } from "next-themes";

export default function AdminReviewsPage() {
  const { data: reviews = [], isLoading } = useGetReviewsQuery();
  const { data: doctors = [] } = useGetDoctorsQuery();
  const [deleteReview] = useDeleteReviewMutation();

  const [query, setQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");

  const getDoctorName = (id) => {
    const d = doctors?.find((dr) => String(dr.id) === String(id));
    return d?.name || `Dr ${id}`;
  };

  const filtered = useMemo(() => {
    const q = (query || "").trim().toLowerCase();

    return (reviews || [])
      .slice()
      .filter((r) => {
        if (ratingFilter !== "all") {
          const rr = String(r.rating || "").trim();
          if (rr !== String(ratingFilter)) return false;
        }

        if (!q) return true;
        const patientName = (r.patientName || "").toLowerCase();
        const doctorName = (getDoctorName(r.doctorId) || "").toLowerCase();
        return (
          patientName.includes(q) ||
          doctorName.includes(q) ||
          (String(r.id) || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.id && b.id) return String(b.id).localeCompare(String(a.id));
        return 0;
      });
  }, [reviews, doctors, query, ratingFilter]);

  const handleDelete = async (id) => {
    if (!confirm("Удалить отзыв?")) return;
    try {
      await deleteReview(id).unwrap();
      toast.success("Отзыв удалён");
    } catch (err) {
      console.error(err);
      toast.error("Ошибка удаления");
    }
  };

  const { theme } = useTheme();
  console.log(theme);
  
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className="p-4 md:p-8">
      <Toaster />
      <h1 className="text-2xl font-bold mb-4">Отзывы</h1>

      <div className=" rounded shadow p-4 mb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск: имя пациента или врача, ID"
              className="border rounded px-3 py-2 w-full md:w-80"
            />
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className={`"border rounded px-2 py-2 ${
                theme === "dark" ? "bg-black" : "bg-white"
              }`}
              
            >
              <option value="all">Все рейтинги</option>
              <option value="5">5 ★</option>
              <option value="4">4 ★</option>
              <option value="3">3 ★</option>
              <option value="2">2 ★</option>
              <option value="1">1 ★</option>
            </select>
          </div>

          <div className="text-sm text-gray-500">
            Найдено: <span className="font-medium">{filtered.length}</span>
          </div>
        </div>
      </div>

      <div className=" rounded shadow p-4">
        {isLoading ? (
          <div className="p-6 text-center">Загрузка...</div>
        ) : filtered.length === 0 ? (
          <div className="p-4 text-gray-500">Нет отзывов по запросу</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => {
              const docName = getDoctorName(r.doctorId);
              return (
                <div
                  key={r.id}
                  className="border rounded p-3 flex flex-col md:flex-row md:items-start md:justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="font-medium">
                        {r.patientName || "Пациент"}
                      </div>
                      <div className="text-xs text-gray-400">• {docName}</div>
                      <div className="text-xs text-gray-500 ml-2">
                        ID: {r.id}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      Рейтинг:{" "}
                      <span className="font-medium">{r.rating || "—"}</span>
                    </div>
                    <div className="mt-3 text-gray-700 whitespace-pre-wrap">
                      {r.comment || (
                        <span className="text-gray-400">—без комментария—</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded text-sm"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
