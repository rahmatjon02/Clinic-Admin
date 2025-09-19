"use client";

import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  useGetDoctorsQuery,
  useAddDoctorMutation,
  useUpdateDoctorMutation,
  useDeleteDoctorMutation,
} from "@/store/api";
import { useTheme } from "next-themes";
import { Edit, Trash } from "lucide-react";

export default function AdminDoctorsTable() {
  const { data: doctors = [], isLoading, refetch } = useGetDoctorsQuery();
  const [addDoctor] = useAddDoctorMutation();
  const [updateDoctor] = useUpdateDoctorMutation();
  const [deleteDoctor] = useDeleteDoctorMutation();

  const [editingDoctor, setEditingDoctor] = useState(null); 
  const [isAdding, setIsAdding] = useState(false); 
  const [form, setForm] = useState({
    name: "",
    specialization: { ru: "" },
    experience: "",
    price: "",
    image: "",
  });

  const { theme } = useTheme();

  useEffect(() => {
    if (editingDoctor) {
      setForm({
        name: editingDoctor.name || "",
        specialization: { ru: editingDoctor.specialization?.ru || "" },
        experience: editingDoctor.experience || "",
        price: editingDoctor.price || "",
        image: editingDoctor.image || "",
      });
    }
  }, [editingDoctor]);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error("Имя обязательно");
    if (!form.specialization.ru.trim())
      return toast.error("Специализация обязательна");
    if (isNaN(Number(form.price)))
      return toast.error("Цена должна быть числом");
    if (isNaN(Number(form.experience)))
      return toast.error("Опыт должен быть числом");

    try {
      const payload = {
        ...form,
        specialization: { ru: form.specialization.ru },
      };
      if (editingDoctor) {
        await updateDoctor({ id: editingDoctor.id, ...form }).unwrap();
      } else {
        await addDoctor(form).unwrap();
      }

      setEditingDoctor(null);
      setIsAdding(false);
      setForm({
        name: "",
        specialization: { ru: "" },
        experience: "",
        price: "",
        image: "",
      });
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Ошибка при сохранении");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Вы точно хотите удалить этого врача?")) return;
    try {
      await deleteDoctor(id).unwrap();
      toast.success("Врач удален");
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Ошибка при удалении");
    }
  };

  if (isLoading) return <div className="p-6 text-center">Загрузка...</div>;

  return (
    <div className="p-4 md:p-8 relative">
      <Toaster />

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold mb-4">Список врачей</h1>

        <button
          onClick={() => setIsAdding(true)}
          className="mb-4 px-4 py-2 bg-green-600 text-white rounded"
        >
          Добавить врача
        </button>
      </div>

      <div className="overflow-x-auto">
        <table
          className={`min-w-full border rounded ${
            theme === "dark" ? "text-white" : "text-black"
          }`}
        >
          <thead
            className={`${theme === "dark" ? "bg-gray-700" : "bg-gray-200"}`}
          >
            <tr>
              <th className=" border">№</th>
              <th className="px-4 py-2 border">Фото</th>
              <th className="px-4 py-2 border">Имя</th>
              <th className="px-4 py-2 border">Специализация</th>
              <th className="px-4 py-2 border">Опыт (лет)</th>
              <th className="px-4 py-2 border">Цена ($)</th>
              <th className="px-4 py-2 border">Действия</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d, i) => (
              <tr
                key={d.id}
                className={`${
                  theme === "dark" ? "bg-gray-800" : "bg-white"
                } `}
              >
                <td className="text-center border">{i + 1}</td>
                <td className="px-4 py-2 border flex justify-center items-center">
                  <img
                    src={d.image || "https://via.placeholder.com/50"}
                    alt={d.name}
                    className="w-12 h-12 object-cover rounded-full"
                  />
                </td>
                <td className="px-4 py-2 border">{d.name}</td>
                <td className="px-4 py-2 border">{d.specialization?.ru}</td>
                <td className="px-4 py-2 border">{d.experience}</td>
                <td className="px-4 py-2 border">{d.price}</td>
                <td className="px-4 py-2 border">
                  <div className=" flex justify-center gap-2">
                    <button
                      onClick={() => setEditingDoctor(d)}
                      className="px-3 py-1 bg-blue-100 text-blue-600 rounded"
                    >
                      <Edit />
                    </button>
                    <button
                      onClick={() => handleDelete(d.id)}
                      className="px-3 py-1 bg-red-100 text-red-600 rounded"
                    >
                      <Trash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(editingDoctor || isAdding) && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.3)] bg-opacity-50 flex items-center justify-center z-50">
          <div
            className={`${theme == "dark" ?"bg-[rgba(0,0,0,1)]" : "bg-[rgba(255,255,255,1)]" }  p-6 rounded shadow-lg w-full max-w-md relative`}
          >
            <h2 className="font-bold text-xl mb-4 ">
              {editingDoctor
                ? `Редактирование: ${editingDoctor.name}`
                : "Добавить нового врача"}
            </h2>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Имя"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className={`border rounded px-3 py-2 ${
                  theme === "dark" ? "bg-black text-white" : "bg-white"
                }`}
              />
              <input
                type="text"
                placeholder="Специализация (RU)"
                value={form.specialization.ru}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    specialization: { ru: e.target.value },
                  }))
                }
                className={`border rounded px-3 py-2 ${
                  theme === "dark" ? "bg-black text-white" : "bg-white"
                }`}
              />
              <input
                type="number"
                placeholder="Опыт (лет)"
                value={form.experience}
                onChange={(e) => handleChange("experience", e.target.value)}
                className={`border rounded px-3 py-2 ${
                  theme === "dark" ? "bg-black text-white" : "bg-white"
                }`}
              />
              <input
                type="number"
                placeholder="Цена ($)"
                value={form.price}
                onChange={(e) => handleChange("price", e.target.value)}
                className={`border rounded px-3 py-2 ${
                  theme === "dark" ? "bg-black text-white" : "bg-white"
                }`}
              />
              <input
                type="text"
                placeholder="Ссылка на фото профиля"
                value={form.image}
                onChange={(e) => handleChange("image", e.target.value)}
                className={`border rounded px-3 py-2 ${
                  theme === "dark" ? "bg-black text-white" : "bg-white"
                }`}
              />
            </div>
            <div className="flex gap-3 mt-4 justify-end">
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-green-600 text-white rounded"
              >
                Сохранить
              </button>
              <button
                onClick={() => {
                  setEditingDoctor(null);
                  setIsAdding(false);
                }}
                className="px-4 py-2 bg-gray-500 text-white rounded"
              >
                Отмена
              </button>
            </div>
            <button
              onClick={() => {
                setEditingDoctor(null);
                setIsAdding(false);
              }}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
