"use client";

import React, { useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useGetUsersQuery, useDeleteUserMutation } from "@/store/api";
import Link from "next/link";

export default function AdminPatientsPage() {
  const { data: users = [], isLoading } = useGetUsersQuery();
  const [deleteUser] = useDeleteUserMutation();

  const [query, setQuery] = useState("");

  const filtered = users.filter((p) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      (p.name || "").toLowerCase().includes(q) ||
      (p.userName || "").toLowerCase().includes(q) ||
      (p.phoneNumber || "").includes(q)
    );
  });

  const handleDelete = async (id) => {
    if (!confirm("Удалить пользователя?")) return;
    try {
      await deleteUser(id).unwrap();
      toast.success("Пользователь удалён");
    } catch (e) {
      console.error(e);
      toast.error("Ошибка");
    }
  };

  return (
    <div className="p-4 md:p-8">
      <Toaster />
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Пациенты</h1>
      </div>

      <div className="e rounded shadow p-4 mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по имени/логину/телефону"
          className="border rounded px-3 py-2 w-full md:w-1/2"
        />
      </div>

      <div className="e rounded shadow overflow-x-auto">
        <table className="w-full table-auto text-sm">
          <thead className="bg-gray-50 text-xs text-gray-600">
            <tr>
              <th className="px-3 py-2">Имя</th>
              <th className="px-3 py-2">Логин</th>
              <th className="px-3 py-2">Телефон</th>
              <th className="px-3 py-2">Роль</th>
              <th className="px-3 py-2">Действия</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="5" className="p-6 text-center">
                  Загрузка...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-6 text-center">
                  Пациенты не найдены
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id} className="border-t">
                  <td className="px-3 py-2">{u.name || "—"}</td>
                  <td className="px-3 py-2">{u.userName}</td>
                  <td className="px-3 py-2">{u.phoneNumber || "—"}</td>
                  <td className="px-3 py-2">{u.role}</td>
                  <td className="px-3 py-2 text-center space-x-3">
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="px-2 py-1 bg-red-600 text-white rounded text-xs"
                    >
                      Удалить
                    </button>
                    <Link
                      href={`/patients/${u.id}`}
                      className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                    >
                      Профил
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
