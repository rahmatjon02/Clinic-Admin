"use client";
import { useParams } from "next/navigation";
import React from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useEditProfileMutation,
  useGetAppointmentsQuery,
  useGetDoctorByIdQuery,
  useGetUserByIdQuery,
} from "@/store/api";
import toast from "react-hot-toast";
import { getCurrentUser, getCurrentUserId } from "@/utils/auth";
import Image from "next/image";
import Link from "next/link";
import { Input, Modal } from "antd";
import { Annoyed, Edit, Eye, EyeClosed, LogOut, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

const ProfileUser = ({ children }) => {
  let { id } = useParams();

  const [aye, setaye] = useState(false);
  const router = useRouter();
  const currentUserId = getCurrentUserId();
  const { data: user, refetch } = useGetUserByIdQuery(id);
  const [editProfile] = useEditProfileMutation();
  const t = useTranslations("Profile");

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editName, setEditName] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editFullName, setEditFullName] = useState("");
  const [editPhoneNumber, setEditPhoneNumber] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editImage, setEditImage] = useState("");

  useEffect(() => {
    if (user) {
      setEditName(user.userName || "");
      setEditPassword(user.password || "");
      setEditFullName(user.name || "");
      setEditPhoneNumber(user.phoneNumber || "");
      setEditBio(user.bio || "");
      setEditImage(user.image || "");
    }
  }, [user]);

  const showModal = () => {
    if (user) {
      setEditName(user.userName || "");
      setEditPassword(user.password || "");
      setEditFullName(user.name || "");
      setEditPhoneNumber(user.phoneNumber || "");
      setEditRole(user.role || "");
      setEditBio(user.bio || "");
      setEditImage(user.image || "");
    }
    setIsModalOpen(true);
  };

  async function handleEdit(e) {
    e.preventDefault();
    const updatedUser = {
      id: user?.id,
      userName: editName,
      password: editPassword,
      name: editFullName,
      phoneNumber: editPhoneNumber,
      role: editRole,
      bio: editBio,
      image: editImage,
    };

    try {
      await editProfile(updatedUser).unwrap();
      await refetch();
      toast.success(t("updateSuccess"));
    } catch (error) {
      console.error(error);
      toast.error(t("updateError"));
    }

    setIsModalOpen(false);
  }

  const {
    data: appointments = [],
    isLoading: apptsLoading,
    isError: apptsError,
  } = useGetAppointmentsQuery();

  function Logout() {
    localStorage.removeItem("access_token");
    sessionStorage.removeItem("access_token");
    localStorage.removeItem("current_user");
    sessionStorage.removeItem("current_user");
    router.push("/login");
  }

  const userId = getCurrentUserId();
  useEffect(() => {
    if (!userId) {
      router.push("/login");
    }
  }, [userId, router]);

  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  if (apptsLoading) {
    return (
      <p className="text-center py-20 font-semibold">{t("loadingProfile")}</p>
    );
  }
  if (apptsError) {
    return (
      <p className="text-center py-20 text-red-500">{t("loadingError")}</p>
    );
  }

  if (!currentUserId)
    return (
      <div className="m-6 p-4 bg-yellow-50 border-l-4 border-yellow-300 text-yellow-700 rounded">
        {t("notAuthorized")}
      </div>
    );

  return (
    <div className="container  mx-auto p-4">
      <div className="md:col-span-2 shadow-md rounded-xl p-2 lg:p-6 my-5 ">
        <div className="flex items-center justify-between gap-6 relative">
          <div className="flex items-start gap-5">
            <Image
              src={
                user?.image && user?.image.trim() !== ""
                  ? user.image
                  : "https://media.istockphoto.com/id/1337144146/vector/default-avatar-profile-icon-vector.jpg?s=612x612&w=0&k=20&c=BIbFwuv7FxTWvh5S3vB6bkT0Qv8Vn8N5Ffseq84ClGI="
              }
              alt={user?.name || "user"}
              sizes="100vw"
              width={500}
              height={500}
              priority
              style={{ objectFit: "cover" }}
              className="smooth-transition lg:w-25 lg:h-25 w-20 h-20 rounded-full shadow"
            />

            <div>
              <p className="text-xs font-semibold">{user?.userName}</p>
              <h1 className="text-xl font-bold">{user?.name}</h1>
              <p className="mt-2 text-sm font-semibold text-blue-600">
                {user?.phoneNumber}
              </p>
              <p className="text-gray-400">{user?.bio || t("noBio")}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Link href={`/patients/${id}`} className="text-2xl font-semibold mb-6">
          {t("myAppointments")}
        </Link>
        <Link
          href={`/patients/${id}`}
          className="text-2xl font-semibold mb-6"
        >
          {t("myReviews")}
        </Link>
      </div>
      {children}
    </div>
  );
};

export default ProfileUser;
