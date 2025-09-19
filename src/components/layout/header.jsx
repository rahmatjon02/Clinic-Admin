"use client";
import React, { useState } from "react";
import { ArrowLeft, ChevronDown, Search, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useGetDoctorByIdQuery, useGetUserByIdQuery } from "@/store/api";
import { Skeleton } from "antd";
import { getCurrentUserId } from "@/utils/auth";
import Image from "next/image";
import Link from "next/link";

const Header = () => {
  const [active, setActive] = useState(false);
  const [size, setSize] = useState("default");
  const [block, setBlock] = useState(false);
  const [avatarShape, setAvatarShape] = useState("circle");

  let [account, setAccount] = useState(false);
  const router = useRouter();
  const locale = useLocale();
  const ID = getCurrentUserId();
  const { data, isLoading } = useGetDoctorByIdQuery(ID);

  function Logout() {
    localStorage.removeItem("access_token");
    sessionStorage.removeItem("access_token");
    localStorage.removeItem("current_user");
    sessionStorage.removeItem("current_user");
    router.push("/login");
  }

  let pathName = usePathname();
  let arr = [`/${locale}/login`];
  if (arr.includes(pathName)) return null;

  return (
    <header className="bg-[#1C2536] lg:min-h-[10vh] flex items-center justify-between text-white py-2 px-5 w-full">
      <div className="ml-10 flex items-center w-4/6 lg:w-3/6 gap-0.5 lg:gap-3">
        <Search className="w-5 lg:w-6" />
        <input
          type="text"
          placeholder="search"
          className="w-full outline-none bg-transparent text-white"
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="w-8 h-8">
          {isLoading ? (
            <Skeleton.Avatar
              active
              size={size}
              shape={avatarShape}
              className=" rounded-full bg-[rgba(255,255,255,0.5)]"
            />
          ) : (
            <div className="rounded-full w-8 h-8 flex items-center justify-center bg-[#1FD286] font-semibold text-white overflow-hidden">
              {data?.image ? (
                <Image
                  width={500}
                  height={500}
                  src={data?.image}
                  alt="img"
                  className="w-full h-full rounded-full object-cover cursor-pointer"
                  priority
                />
              ) : (
                <div>{data?.userName ?? "?"}</div>
              )}
            </div>
          )}
        </div>

        <Link href="/profile" className="flex items-center gap-3 relative cursor-pointer">
          {isLoading ? (
            <div className="lg:block hidden">
              <Skeleton.Input
                active
                size={size}
                block={block}
                className="rounded bg-[rgba(255,255,255,0.5)]"
              />
            </div>
          ) : (
            <p className="">{data?.userName || "no name"}</p>
          )}
        </Link>
      </div>
    </header>
  );
};

export default Header;
