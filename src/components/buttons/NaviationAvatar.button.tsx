"use client";

/* Libs */
import React, { useState, useEffect, useRef, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/hooks";
import { Tooltip } from "antd";
import { Skeleton } from "@nextui-org/skeleton";

/* components*/
import { ItemCard, ItemCardHeader, ThemeToggle, NotificationToggle } from "@/components";

/* store*/
import { useProfile } from "@/store";

/* utils*/
import { cn } from "@/utils";
/* icons*/
import { MdAdminPanelSettings, MdAppSettingsAlt, MdGroups } from "react-icons/md";
import { SiAuthelia } from "react-icons/si";
import { FaCalendarCheck } from "react-icons/fa";
import { FaCalendarXmark } from "react-icons/fa6";
import { HiOutlineShieldCheck } from "react-icons/hi";
import { resolveAvatarSrc } from "@/utils/avatarUrl";
import { useSession } from "next-auth/react";
import { isManagerRole } from "@/libs/roles/constants";
import {
  TUTORIAL_OPEN_MENU_EVENT,
  dispatchTourReplay,
} from "@/utils/tutorial.utils";

export const HeaderBtn = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>(
    "/img/default-avatar.webp"
  );
  const menuRef = useRef<HTMLDivElement>(null);
  const { status } = useAuth();
  const { profile } = useProfile();
  const { data: session } = useSession();
  const isManager = isManagerRole(session?.user?.roleCode);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    const onTourMenu = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail;
      setIsOpen(Boolean(detail?.open));
    };
    window.addEventListener(TUTORIAL_OPEN_MENU_EVENT, onTourMenu);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener(TUTORIAL_OPEN_MENU_EVENT, onTourMenu);
    };
  }, []);

  const handleClickOutside = (event: MouseEvent) => {
    if (document.querySelector("[data-tour-overlay='true']")) {
      return;
    }
    if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  };

  // function qui vérifie si l'url de l'avatar existe et présent dans le dossier public sinon retourne l'avatar par défaut
  const checkAvatarExists = async (avatarUrl: string) => {
    try {
      const response = await fetch(avatarUrl);
      if (
        response.ok &&
        response.headers.get("content-type")?.includes("image")
      ) {
        return avatarUrl;
      } else {
        return "/img/default-avatar.webp";
      }
    } catch (error) {
      return "/img/default-avatar.webp";
    }
  };

  useEffect(() => {
    if (!profile?.avatar) return;
    const path = resolveAvatarSrc(profile.avatar);
    checkAvatarExists(path)
      .then((url) => setAvatarUrl(url))
      .catch(() => setAvatarUrl("/img/default-avatar.webp"));
  }, [profile?.avatar]);

  return (
    <Suspense fallback={<SkeletonAvatar />}>
      <div className="relative" ref={menuRef}>
        <Tooltip title="Menu">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-haspopup="menu"
            aria-label="Menu"
            data-tour="menu"
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 rounded-full border-4 border-transparent hover:border-opacity-40 hover:border-sky-500 transition-all duration-300 px-1"
          >
            <Suspense fallback={<SkeletonAvatar />}>
              <Image
                src={avatarUrl}
                alt=""
                width={40}
                height={40}
                unoptimized
                className=" rounded-full "
              />
            </Suspense>
            <span className="text-sm font-medium">Menu</span>
          </button>
        </Tooltip>
        {isOpen && (
          <div
            className="absolute right-0 mt-2 z-[90]"
            data-tour="menu-panel"
          >
          <ItemCard className="min-w-48 w-[80vw] max-w-[400px] flex flex-col gap-4">
            <ItemCardHeader className="flex flex-col justify-center items-center relative">
              <h3 className=" font-bold min-h-[50px]">{profile?.username}</h3>
              <Image
                src={avatarUrl}
                alt=""
                width={70}
                height={70}
                unoptimized
                className=" rounded-full absolute bottom-[-30px]  "
              />
            </ItemCardHeader>
            <div className="display flex flex-col gap-2 items-center justify-center mt-8">
              <div className="flex flex-col items-center justify-center">
                <p className="text-lg font-bold">
                  {profile?.lastName} {profile?.firstName}
                </p>
                <p className="text-sm text-gray-300 font-extralight italic">
                  {profile?.email}
                </p>
              </div>
              <div className="   flex items-center justify-center gap-3 md:px-5">
                <ThemeToggle />
                <NotificationToggle />
                <Tooltip
                  title={
                    status === "authenticated"
                      ? "Authentifié"
                      : "Non authentifié"
                  }
                >
                  <SiAuthelia
                    className={cn(
                      status === "authenticated"
                        ? " text-green-500"
                        : " text-red-500",
                      "text-2xl"
                    )}
                  />
                </Tooltip>
                {profile?.calendar ? (
                  <FaCalendarCheck className="text-2xl text-green-500" />
                ) : (
                  <FaCalendarXmark className="text-2xl text-red-500" />
                )}
              </div>
            </div>
            <hr className="border-0 border-t-2 border-orange-500 mx-1" />
            <nav className="flex flex-col gap-1 mb-3" aria-label="Menu">
              <Link
                href="/dashboard/account"
                className="px-3 py-2 rounded-md text-gray-100 flex items-center gap-2 font-light transition-colors duration-200 hover:bg-sky-950 hover:text-orange-300"
                onClick={() => setIsOpen(false)}
              >
                <MdAdminPanelSettings className="text-xl" />
                Gérer mon compte
              </Link>
              {isManager && (
                <>
                  <Link
                    href="/dashboard/setting"
                    data-tour="menu-settings"
                    className="px-3 py-2 rounded-md text-gray-100 flex items-center gap-2 font-light transition-colors duration-200 hover:bg-sky-950 hover:text-orange-300"
                    onClick={() => setIsOpen(false)}
                  >
                    <MdAppSettingsAlt className="text-xl" />
                    Paramètres de l&apos;application
                  </Link>
                  <Link
                    href="/dashboard/staff"
                    className="px-3 py-2 rounded-md text-gray-100 flex items-center gap-2 font-light transition-colors duration-200 hover:bg-sky-950 hover:text-orange-300"
                    onClick={() => setIsOpen(false)}
                  >
                    <MdGroups className="text-xl" />
                    Gérer mes équipes
                  </Link>
                  <Link
                    href="/dashboard/rgpd"
                    className="px-3 py-2 rounded-md text-gray-100 flex items-center gap-2 font-light transition-colors duration-200 hover:bg-sky-950 hover:text-orange-300"
                    onClick={() => setIsOpen(false)}
                  >
                    <HiOutlineShieldCheck className="text-xl" />
                    Suivi de mes données
                  </Link>
                </>
              )}
              <button
                type="button"
                className="px-3 py-2 rounded-md text-left text-gray-100 font-light transition-colors duration-200 hover:bg-sky-950 hover:text-orange-300"
                onClick={() => {
                  setIsOpen(false);
                  dispatchTourReplay();
                }}
              >
                Revoir le tuto
              </button>
            </nav>
          </ItemCard>
          </div>
        )}
      </div>
    </Suspense>
  );
};

const SkeletonAvatar = () => {
  return <Skeleton className="flex rounded-full w-12 h-12" />;
};
