"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function EditProfilePage() {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/profile", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Failed to load profile."
          );
        }

        setBio(data.bio || "");
      } catch (error) {
        console.error(error);

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSaving(true);

    try {
      const formData = new FormData();

      if (file) {
        formData.append("profileImage", file);
      }

      formData.append("bio", bio);

      const response = await fetch("/api/profile", {
        method: "PATCH",
        body: formData,
      });

      const responseText = await response.text();

      let data: {
        username?: string;
        error?: string;
        details?: string;
      } = {};

      try {
        data = JSON.parse(responseText);
      } catch {
        data = {
          details: responseText,
        };
      }

      if (!response.ok) {
        setError(
          data.details ||
            data.error ||
            `Update failed (${response.status})`
        );
        return;
      }

      if (!data.username) {
        setError(
          "Profile updated, but no username was returned."
        );
        return;
      }

      router.push(`/profile/${data.username}`);
      router.refresh();
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-transparent">
      <form
        onSubmit={handleSubmit}
        className="flex w-80 flex-col gap-4 rounded-lg border border-zinc-700 p-6"
      >
        <h1 className="text-2xl font-semibold text-white">
          Edit Profile
        </h1>

        <label className="text-sm text-zinc-300">
          Profile picture
        </label>

        <input
          type="file"
          accept="image/*"
          className="text-sm text-zinc-300"
          onChange={(event) => {
            setFile(event.target.files?.[0] || null);
          }}
        />

        <label className="text-sm text-zinc-300">
          Bio
        </label>

        <textarea
          value={bio}
          onChange={(event) => {
            setBio(event.target.value);
          }}
          placeholder="Tell people about yourself..."
          rows={4}
          maxLength={150}
          className="rounded border border-zinc-700 bg-zinc-900 p-3 text-sm text-white outline-none"
        />

        <p className="text-xs text-zinc-500">
          {bio.length}/150
        </p>

        {error && (
          <div className="rounded bg-red-950 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded bg-blue-600 p-2 font-medium text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>

        <a
          href="/"
          className="text-center text-sm text-zinc-400"
        >
          Cancel
        </a>
      </form>
    </div>
  );
}