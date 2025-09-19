"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  useGetSchedulesQuery,
  useGetDoctorsQuery,
  useAddScheduleMutation,
  useUpdateScheduleMutation,
} from "@/store/api";
import { useTheme } from "next-themes";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const defaultDay = (day) => ({
  startTime: day === "Sunday" ? "00:00" : "09:00",
  endTime: day === "Sunday" ? "00:00" : "17:00",
  breakStart: "13:00",
  breakEnd: "14:00",
  off: day === "Sunday",
});

export default function AdminSchedulesPage() {
  const { data: rawSchedules = [], isLoading: schedulesLoading } =
    useGetSchedulesQuery();
  const { data: doctors = [], isLoading: doctorsLoading } =
    useGetDoctorsQuery();

  const [addSchedule] = useAddScheduleMutation();
  const [updateSchedule] = useUpdateScheduleMutation();

  const schedulesMap = useMemo(() => {
    const map = {};
    (rawSchedules || []).forEach((s) => {
      const doc = String(s.doctorId);
      if (!map[doc]) map[doc] = {};
      if (s.dayOfWeek) {
        map[doc][s.dayOfWeek] = { ...s };
      } else {
        if (s.week && typeof s.week === "object") {
          Object.entries(s.week).forEach(([day, v]) => {
            map[doc][day] = {
              id: s.id,
              doctorId: s.doctorId,
              dayOfWeek: day,
              ...v,
            };
          });
        }
      }
    });
    return map;
  }, [rawSchedules]);

  const [selectedDoctorId, setSelectedDoctorId] = useState(() =>
    doctors && doctors.length ? String(doctors[0].id) : ""
  );

  const [weekForm, setWeekForm] = useState(() => {
    const obj = {};
    DAYS.forEach((d) => (obj[d] = defaultDay(d)));
    return obj;
  });

  useEffect(() => {
    if (!doctors || doctors.length === 0) return;
    if (!selectedDoctorId) {
      setSelectedDoctorId(String(doctors[0].id));
      return;
    }
    const docMap = schedulesMap[String(selectedDoctorId)] || {};
    const newForm = {};
    DAYS.forEach((d) => {
      if (docMap[d]) {
        const e = docMap[d];
        newForm[d] = {
          startTime: e.startTime || defaultDay(d).startTime,
          endTime: e.endTime || defaultDay(d).endTime,
          breakStart: e.breakStart || defaultDay(d).breakStart,
          breakEnd: e.breakEnd || defaultDay(d).breakEnd,
          off: !!e.off,
          _id: e.id ?? null,
        };
      } else {
        newForm[d] = defaultDay(d);
        newForm[d]._id = null;
      }
    });
    setWeekForm(newForm);
  }, [selectedDoctorId, schedulesMap, doctors]);

  function setDayField(day, field, value) {
    setWeekForm((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  }

  async function handleSave() {
    const docId = isNaN(Number(selectedDoctorId))
      ? selectedDoctorId
      : Number(selectedDoctorId);

    try {
      const promises = DAYS.map(async (day) => {
        const dayData = weekForm[day];
        const payload = {
          doctorId: docId,
          dayOfWeek: day,
          startTime: dayData.startTime,
          endTime: dayData.endTime,
          breakStart: dayData.breakStart,
          breakEnd: dayData.breakEnd,
          off: !!dayData.off,
        };

        if (dayData._id) {
          return updateSchedule({ id: dayData._id, ...payload }).unwrap();
        } else {
          return addSchedule(payload).unwrap();
        }
      });

      await Promise.all(promises);
      toast.success("Расписание сохранено");
    } catch (err) {
      console.error(err);
      toast.error("Ошибка при сохранении");
    }
  }

  const { theme } = useTheme();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  if (schedulesLoading || doctorsLoading) {
    return <div className="p-6 text-center">Загрузка...</div>;
  }

  return (
    <div className="p-4 md:p-8">
      <Toaster />
      <h1 className="text-2xl font-bold mb-4">
        Расписания (редактор: одна неделя)
      </h1>

      <div className=" rounded shadow p-4 mb-4 flex items-center gap-4">
        <label className="font-medium">Выберите врача:</label>
        <select
          value={selectedDoctorId}
          onChange={(e) => setSelectedDoctorId(e.target.value)}
          className={`"border rounded px-2 py-2 ${
            theme === "dark" ? "bg-black" : "bg-white"
          }`}
        >
          {doctors.map((d) => (
            <option key={d.id} value={String(d.id)}>
              {d.name} {d.specialization?.ru ? `— ${d.specialization.ru}` : ""}
            </option>
          ))}
        </select>
      </div>

      <div className=" rounded shadow p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DAYS.map((day) => {
            const data = weekForm[day] || defaultDay(day);
            return (
              <div key={day} className="border rounded p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">{day}</div>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={!!data.off}
                      onChange={(e) =>
                        setDayField(day, "off", e.target.checked)
                      }
                      className="w-4 h-4"
                    />
                    <span>Выходной</span>
                  </label>
                </div>

                <div
                  className={`grid grid-cols-2 gap-2 ${
                    data.off ? "opacity-60" : ""
                  }`}
                >
                  <div>
                    <label className="text-xs text-gray-500">Начало</label>
                    <input
                      type="time"
                      value={data.startTime}
                      disabled={data.off}
                      onChange={(e) =>
                        setDayField(day, "startTime", e.target.value)
                      }
                      className="w-full border rounded px-2 py-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Конец</label>
                    <input
                      type="time"
                      value={data.endTime}
                      disabled={data.off}
                      onChange={(e) =>
                        setDayField(day, "endTime", e.target.value)
                      }
                      className="w-full border rounded px-2 py-1"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-500">Перерыв с</label>
                    <input
                      type="time"
                      value={data.breakStart}
                      disabled={data.off}
                      onChange={(e) =>
                        setDayField(day, "breakStart", e.target.value)
                      }
                      className="w-full border rounded px-2 py-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Перерыв по</label>
                    <input
                      type="time"
                      value={data.breakEnd}
                      disabled={data.off}
                      onChange={(e) =>
                        setDayField(day, "breakEnd", e.target.value)
                      }
                      className="w-full border rounded px-2 py-1"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleSave}
          className="px-4 py-2 my-5 bg-green-600 text-white rounded"
        >
          Сохранить
        </button>
      </div>
    </div>
  );
}
