
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";

const navLinks = [
  { name: "Home", href: "/#home" },
  { name: "Services", href: "/#services" },
  { name: "Platforms", href: "/#platforms" },
  { name: "Social", href: "/#social" },
  { name: "Giveaway", href: "/giveaway" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [profile, setProfile] = useState(null);

  const { data: session, status } = useSession();
  const profileRef = useRef(null);

  const closeMenu = () => setIsMenuOpen(false);

  // SECTION NAVIGATION
  const handleNavClick = (e, href) => {
    closeMenu();
    setIsProfileOpen(false);

    if (!href.startsWith("/#")) return;

    const sectionId = href.replace("/#", "");

    // If already on homepage, smoothly scroll to section
    if (window.location.pathname === "/") {
      const section = document.getElementById(sectionId);

      if (section) {
        e.preventDefault();

        const offset = 90;
        const sectionPosition =
          section.getBoundingClientRect().top + window.scrollY;

        window.scrollTo({
          top: sectionPosition - offset,
          behavior: "smooth",
        });

        window.history.replaceState({}, "", href);
      }
    }
  };

  const openChat = () => {
    closeMenu();
    setIsProfileOpen(false);
    window.dispatchEvent(new Event("open-chatbot"));
  };

  const fetchProfile = useCallback(async () => {
    if (!session?.user) return;

    try {
      const res = await fetch("/api/profile", {
        method: "GET",
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && data.user) {
        setProfile(data.user);
      }
    } catch (error) {
      console.error("Navbar profile fetch error:", error);
    }
  }, [session?.user]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchProfile();
    } else {
      setProfile(null);
    }
  }, [status, fetchProfile]);

  useEffect(() => {
    setImgError(false);
  }, [session?.user?.image]);

  useEffect(() => {
    const handleProfileUpdate = (event) => {
      if (event.detail) {
        setProfile((prev) => ({
          ...prev,
          ...event.detail,
        }));
      }
    };

    window.addEventListener("profile-updated", handleProfileUpdate);

    return () => {
      window.removeEventListener(
        "profile-updated",
        handleProfileUpdate
      );
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const displayName = profile?.name || session?.user?.name || "User";

  const displayEmail = profile?.email || session?.user?.email || "";

  const avatarInitial = (
    displayName || displayEmail || "U"
  )[0].toUpperCase();

  return (
    <header className="fixed left-0 top-0 z-[1000] w-full border-b border-white/10 bg-[#101114]/95 backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">

        {/* LOGO */}
        <Link
          href="/"
          onClick={() => {
            closeMenu();
            setIsProfileOpen(false);
          }}
          className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5"
        >
          <Image
            src="/image/logo.png"
            alt="Trading Sides Logo"
            width={60}
            height={60}
            className="h-11 w-11 sm:h-14 sm:w-14 shrink-0 rounded-md object-contain"
          />

          <span className="truncate text-[15px] font-semibold leading-none tracking-tight text-[#f4c44e] sm:text-[20px]">
            Trading Sides
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#18191d]/90 px-3 py-1.5 shadow-inner lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-gray-300 transition-all duration-300 hover:bg-[#f4c44e]/10 hover:text-[#f4c44e]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* RIGHT SIDE */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">

          {/* AUTH */}
          {status !== "loading" && (
            session ? (
              <div ref={profileRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsProfileOpen((prev) => !prev);
                  }}
                  aria-label="Account menu"
                  aria-expanded={isProfileOpen}
                  className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-slate-600 text-xs sm:text-sm font-semibold leading-none text-white transition hover:border-[#f4c44e] cursor-pointer"
                >
                  {session.user?.image && !imgError ? (
                    <img
                      src={session.user.image}
                      alt={displayName}
                      onError={() => setImgError(true)}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <span>{avatarInitial}</span>
                  )}
                </button>

                {isProfileOpen && (
                  <div className="fixed inset-x-3 top-[76px] z-[1100] rounded-xl border border-[#f4c44e]/35 bg-[#121317] p-2 shadow-2xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2.5 sm:w-64">
                    <div className="border-b border-white/10 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-white">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
                        {displayEmail}
                      </p>
                    </div>

                    <Link
                      href="/profile"
                      onClick={() => {
                        setIsProfileOpen(false);
                        closeMenu();
                      }}
                      className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-zinc-200 transition hover:bg-white/5 hover:text-[#f4c44e]"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="text-zinc-400"
                      >
                        <path d="M20 21a8 8 0 0 0-16 0" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <span>Profile</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        signOut({ callbackUrl: "/login" });
                      }}
                      className="mt-0.5 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10 cursor-pointer"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" x2="9" y1="12" y2="12" />
                      </svg>
                      <span>Log out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                onClick={closeMenu}
                className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-white/15 bg-[#18191d] px-3 py-2 text-xs font-medium text-gray-200 transition-all duration-300 hover:border-[#f4c44e]/50 hover:text-[#f4c44e] sm:px-4 sm:py-2.5 sm:text-[13px]"
              >
                Login
              </Link>
            )
          )}

          {/* DESKTOP CONTACT */}
          <Link
            href="/contact"
            onClick={closeMenu}
            className="hidden rounded-full bg-[#f4c44e] px-6 py-3 text-[13px] font-semibold text-[#101114] transition-all duration-300 hover:bg-[#ffd363] lg:inline-flex"
          >
            Contact
          </Link>

          {/* LIVE CHAT */}
          <button
            type="button"
            onClick={openChat}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#f4c44e]/40 bg-[#f4c44e]/10 px-3 py-2 text-xs font-semibold text-[#f4c44e] transition-all duration-300 hover:border-[#f4c44e] hover:bg-[#f4c44e]/20 sm:gap-2 sm:px-5 sm:py-3 sm:text-[13px]"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80]" />
            <span>Live Chat</span>
          </button>

          {/* MOBILE HAMBURGER */}
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen(false);
              setIsMenuOpen(!isMenuOpen);
            }}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-[#f4c44e]/50 hover:text-[#f4c44e] lg:hidden"
          >
            {isMenuOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {isMenuOpen && (
        <div className="border-t border-white/10 bg-[#101114] px-5 pb-6 pt-4 lg:hidden">
          <div className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="border-b border-white/5 py-4 text-sm font-medium text-gray-300 transition-colors hover:text-[#f4c44e]"
              >
                {link.name}
              </Link>
            ))}

            {session ? (
              <>
                <Link
                  href="/profile"
                  onClick={closeMenu}
                  className="border-b border-white/5 py-4 text-sm font-medium text-[#f4c44e] transition-colors hover:text-[#ffd363]"
                >
                  Profile ({displayName})
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    signOut({ callbackUrl: "/login" });
                  }}
                  className="border-b border-white/5 py-4 text-left text-sm font-medium text-red-400 transition-colors hover:text-red-300"
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={closeMenu}
                className="border-b border-white/5 py-4 text-sm font-medium text-[#f4c44e] transition-colors hover:text-[#ffd363]"
              >
                Login / Sign Up
              </Link>
            )}

            <Link
              href="/contact"
              onClick={closeMenu}
              className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-[#f4c44e] px-6 py-3 text-sm font-semibold text-[#101114] transition-colors hover:bg-[#ffd363]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
