"use client";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Button } from "antd";
import ThemeSwitcher from "@/components/layout/ThemeSwitcher";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useGetContactQuery } from "@/store/api";
import { getCurrentUser, getCurrentUserId } from "@/utils/auth";
import { useLocale, useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import img from "@/assets/home/logoClinic.png";
import {
  X,
  Menu,
  BarChart3,
  CalendarCheck,
  Users,
  MessageSquare,
  Clock,
  Stethoscope,
} from "lucide-react";

export default function Sidebar() {
  const { data: contact } = useGetContactQuery();
  const t = useTranslations("Header");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const locale = useLocale();
  const user = getCurrentUser();
  const router = useRouter();
  let pathName = usePathname();

  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  let arr = [`/${locale}/login`];
  if (arr.includes(pathName) || !mounted) return null;
  return (
    <>
      {/* Десктоп сайдбар */}
      <nav
        className={`hidden md:block ${
          theme === "dark" ? "bg-[#1C2536]" : "bg-[#1C2536]"
        } h-[100vh] w-[15%]`}
      >
        <div>
          <div className="max-h-[10vh] py-3">
            <Image
              src={img}
              alt="Logo"
              width={800}
              height={500}
              className="w-40 h-10 rounded-full object-cover"
              priority
            />
          </div>

          <div className="flex flex-col space-y-5 p-4">
            <Link
              href="/"
              className={`flex items-center gap-2 ${
                pathName == `/${locale}` ? "text-blue-500" : "text-white"
              } font-semibold hover:text-blue-500`}
            >
              <BarChart3 size={18} /> Статистика
            </Link>

            <Link
              href="/appointments"
              className={`flex items-center gap-2 ${
                pathName == `/${locale}/appointments`
                  ? "text-blue-500"
                  : "text-white"
              } font-semibold hover:text-blue-500`}
            >
              <CalendarCheck size={18} /> Записи
            </Link>

            <Link
              href="/patients"
              className={`flex items-center gap-2 ${
                pathName == `/${locale}/patients`
                  ? "text-blue-500"
                  : "text-white"
              } font-semibold hover:text-blue-500`}
            >
              <Users size={18} /> Пациенты
            </Link>

            <Link
              href="/reviews"
              className={`flex items-center gap-2 ${
                pathName == `/${locale}/reviews`
                  ? "text-blue-500"
                  : "text-white"
              } font-semibold hover:text-blue-500`}
            >
              <MessageSquare size={18} /> Отзывы
            </Link>

            <Link
              href="/schedules"
              className={`flex items-center gap-2 ${
                pathName == `/${locale}/schedules`
                  ? "text-blue-500"
                  : "text-white"
              } font-semibold hover:text-blue-500`}
            >
              <Clock size={18} /> Расписания
            </Link>

            <Link
              href="/doctors"
              className={`flex items-center gap-2 ${
                pathName == `/${locale}/doctors`
                  ? "text-blue-500"
                  : "text-white"
              } font-semibold hover:text-blue-500`}
            >
              <Stethoscope size={18} /> Врачи
            </Link>
          </div>

          <div className="px-4  space-y-5 font-semibold">
            <ThemeSwitcher />
            <LanguageSwitcher />
          </div>
        </div>
      </nav>

      <button
        className="md:hidden fixed top-2 left-2 z-50 bg-gray-800 p-1 rounded-lg shadow text-white"
        onClick={() => setIsMenuOpen(true)}
      >
        <Menu className="" />
      </button>

      {/* Мобильное меню (модалка) */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex h-[100vh]">
          <div
            className={`bg-[#1C2536] w-3/4 text-white max-w-xs h-full p-5 flex flex-col gap-2  justify-between`}
          >
            <div className="space-y-2">
              <div className="flex justify-between items-center mb-5 ">
                <Image
                  src={img}
                  alt="Logo"
                  width={500}
                  height={500}
                  className="w-40 h-10 -ml-5 object-cover rounded-full"
                  priority
                />

                <button onClick={() => setIsMenuOpen(false)}>
                  <X className="" />
                </button>
              </div>

              <Link
                href="/"
                className={`flex items-center gap-2 ${
                  pathName == `/${locale}` ? "text-blue-500" : "text-white"
                } font-semibold hover:text-blue-500`}
              >
                <BarChart3 size={18} /> Статистика
              </Link>

              <Link
                href="/appointments"
                className={`flex items-center gap-2 ${
                  pathName == `/${locale}/appointments`
                    ? "text-blue-500"
                    : "text-white"
                } font-semibold hover:text-blue-500`}
              >
                <CalendarCheck size={18} /> Записи
              </Link>

              <Link
                href="/patients"
                className={`flex items-center gap-2 ${
                  pathName == `/${locale}/patients`
                    ? "text-blue-500"
                    : "text-white"
                } font-semibold hover:text-blue-500`}
              >
                <Users size={18} /> Пациенты
              </Link>

              <Link
                href="/reviews"
                className={`flex items-center gap-2 ${
                  pathName == `/${locale}/reviews`
                    ? "text-blue-500"
                    : "text-white"
                } font-semibold hover:text-blue-500`}
              >
                <MessageSquare size={18} /> Отзывы
              </Link>

              <Link
                href="/schedules"
                className={`flex items-center gap-2 ${
                  pathName == `/${locale}/schedules`
                    ? "text-blue-500"
                    : "text-white"
                } font-semibold hover:text-blue-500`}
              >
                <Clock size={18} /> Расписания
              </Link>

              <Link
                href="/doctors"
                className={`flex items-center gap-2 ${
                  pathName == `/${locale}/doctors`
                    ? "text-blue-500"
                    : "text-white"
                } font-semibold hover:text-blue-500`}
              >
                <Stethoscope size={18} /> Врачи
              </Link>
            </div>

            <div>
              <ThemeSwitcher />
              <LanguageSwitcher />
            </div>
          </div>

          <div className="flex-1" onClick={() => setIsMenuOpen(false)} />
        </div>
      )}
    </>
  );
}
