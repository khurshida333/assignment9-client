// client/src/app/(private)/dashboard/profile/page.tsx
"use client";

import Image from "next/image";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { UserCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { uploadImageToImgbb } from "@/lib/auth-helpers";

interface ProfileRecord {
  name?: string;
  email?: string;
  role?: string;
  image?: string;
  phone?: string;
  address?: string;
}

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("customer");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    apiFetch<{ data?: ProfileRecord }>("/dashboard/profile", { auth: true })
      .then((res) => {
        if (!active || !res.data) return;
        setName(res.data.name || "");
        setEmail(res.data.email || "");
        setRole((res.data.role || "customer").toLowerCase());
        setImage(res.data.image || "");
        setPhone(res.data.phone || "");
        setAddress(res.data.address || "");
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load profile"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadedUrl = await uploadImageToImgbb(file);
      setImage(uploadedUrl);
      toast.success("Profile photo uploaded to imgbb");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch<{ data?: ProfileRecord; message?: string }>(
        "/dashboard/profile",
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({
            name: name.trim(),
            image: image.trim(),
            phone: phone.trim(),
            address: address.trim(),
          }),
        }
      );

      if (res.data) {
        setName(res.data.name || name);
        setImage(res.data.image || image);
        setPhone(res.data.phone || phone);
        setAddress(res.data.address || address);
      }

      toast.success(res.message || "Profile updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
        {image ? (
          <Image
            src={image}
            alt={name || "Profile avatar"}
            width={64}
            height={64}
            className="h-16 w-16 rounded-full border border-slate-200 object-cover dark:border-slate-700"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
            <UserCircle className="h-10 w-10" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            My Profile
          </h1>
          <span className="mt-1 inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold uppercase text-amber-700 dark:text-amber-400">
            {role}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="profile-name"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Email Address (Read-Only)
          </label>
          <input
            id="profile-email"
            type="email"
            disabled
            value={email}
            className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950/60"
          />
        </div>

        <div>
          <label
            htmlFor="profile-image"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Profile Image URL or Upload (imgbb)
          </label>
          <input
            id="profile-image"
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://i.ibb.co/..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <div className="mt-2 flex items-center gap-3">
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={handleAvatarUpload}
              className="text-xs text-slate-600 file:mr-2 file:rounded-md file:border-0 file:bg-slate-100 file:px-2.5 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200 dark:text-slate-400"
            />
            {uploading && (
              <span className="text-xs text-slate-500">Uploading...</span>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="profile-address"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Address
            </label>
            <input
              id="profile-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="City, street, or delivery address"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 transition cursor-pointer"
          >
            {saving ? "Saving Changes..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}