"use client";

import { Button } from "antd";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      color="default"
      variant="link"
      className="hover:text-blue-400 text-white flex gap-2 items-center"
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />} Режим
    </button>
  );
}
