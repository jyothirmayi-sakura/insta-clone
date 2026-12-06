"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewPostPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!file) {
      setError("Choose an image.");
      return;
    }
    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("caption", caption);

    const res = await fetch("/api/posts", { method: "POST", body: formData });
    setLoading(false);

    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || "Upload failed");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-transparent">
      <form
        onSubmit={handleSubmit}
        className="flex w-80 flex-col gap-3 rounded-lg border border-zinc-700 p-6"
      >
        <h1 className="text-2xl font-semibold text-white">New post</h1>
        <input
          type="file"
          accept="image/*"
          className="text-sm text-zinc-300"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        <textarea
          className="rounded bg-zinc-900 p-2 text-white"
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button
          disabled={loading}
          className="rounded bg-blue-600 p-2 font-medium text-white disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Share"}
        </button>
        <a href="/" className="text-sm text-zinc-400">
          Back to feed
        </a>
      </form>
    </div>
  );
}