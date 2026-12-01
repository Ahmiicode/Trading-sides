
"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    whatsapp: "",
  });

  const fetchProfile = useCallback(async () => {
    try {
      setLoadingProfile(true);

      const res = await fetch("/api/profile", {
        method: "GET",
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok || !data.user) {
        setMsg("Could not load profile.");
        return;
      }

      setForm({
        name: data.user.name || "",
        email: data.user.email || "",
        whatsapp: data.user.whatsapp || "",
      });
    } catch (error) {
      console.error("Profile fetch error:", error);
      setMsg("Unable to load profile.");
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }

    if (status === "authenticated") {
      fetchProfile();
    }
  }, [status, router, fetchProfile]);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMsg("");

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          whatsapp: form.whatsapp,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMsg(data.error || data.message || "Could not save profile.");
        return;
      }

      if (data.user) {
        const updatedUser = {
          name: data.user.name || "",
          email: data.user.email || "",
          whatsapp: data.user.whatsapp || "",
        };

        setForm(updatedUser);

        // Instantly update Navbar
        window.dispatchEvent(
          new CustomEvent("profile-updated", {
            detail: updatedUser,
          })
        );
      } else {
        await fetchProfile();
      }

      setIsEditing(false);
      setMsg("Profile saved successfully.");
    } catch (error) {
      console.error("Profile save error:", error);
      setMsg("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    setIsEditing(false);
    setMsg("");
    await fetchProfile();
  };

  if (status === "loading" || loadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07090d] text-white">
        Loading profile...
      </div>
    );
  }

  if (!session) return null;

  const welcomeHandle =
    form.email?.split("@")[0] || form.name || "User";

  return (
    <div className="min-h-screen bg-[#07090d] text-white pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Welcome, {welcomeHandle}
          </h1>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-400 hover:bg-red-500/20 transition cursor-pointer"
          >
            Log out
          </button>
        </div>

        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#f4c44e]/45 bg-[#0c0e13]/95 p-6 sm:p-8 shadow-2xl space-y-5"
        >
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-white">
              Profile Details
            </h2>
            <p className="text-sm text-zinc-400">
              Manage your name, email, and WhatsApp number
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-200 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              disabled={!isEditing}
              required
              className="w-full rounded-lg border border-white/10 bg-[#12141a] px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#f4c44e]/70 disabled:opacity-80"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-200 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              disabled
              className="w-full rounded-lg border border-white/10 bg-[#15171d] px-4 py-2.5 text-sm text-zinc-400 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-200 mb-2">
              WhatsApp Number
            </label>
            <input
              type="text"
              name="whatsapp"
              placeholder="+923001234567"
              value={form.whatsapp}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full rounded-lg border border-white/10 bg-[#12141a] px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#f4c44e]/70 disabled:opacity-80"
            />
          </div>

          {msg && <p className="text-sm text-[#f4c44e]">{msg}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(true);
                  setMsg("");
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#151820] px-4 py-2.5 text-xs font-medium text-white hover:border-[#f4c44e]/60 hover:text-[#f4c44e] transition cursor-pointer"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-white/15 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-white/5 transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#f4c44e] px-5 py-2.5 text-xs font-semibold text-[#101114] hover:bg-[#ffd363] transition disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
