"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface SearchUser {
  id: string;
  username: string;
  profileImage: string | null;
  bio: string | null;
  followersCount: number;
  isSelf: boolean;
  isFollowing: boolean;
  followsYou: boolean;
}

async function readJson(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<SearchUser[]>([]);
  const [viewerLoggedIn, setViewerLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [rowSavingId, setRowSavingId] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      setUsers([]);
      setSearched(false);
      setError("");
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/users/search?q=${encodeURIComponent(trimmed)}`,
          { cache: "no-store" }
        );

        const data = await readJson(response);

        if (!response.ok) {
          throw new Error(
            data?.error ||
              `Search failed (status ${response.status}).`
          );
        }

        if (!cancelled) {
          setUsers(Array.isArray(data?.users) ? data.users : []);
          setViewerLoggedIn(Boolean(data?.viewerLoggedIn));
          setSearched(true);
        }
      } catch (err) {
        console.error("Search error:", err);

        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Search failed."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  async function handleFollow(target: SearchUser) {
    if (rowSavingId) return;

    setRowSavingId(target.id);
    setError("");

    try {
      const response = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: target.username }),
      });

      const data = await readJson(response);

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Failed to update follow status (status ${response.status}).`
        );
      }

      setUsers((current) =>
        current.map((user) =>
          user.id === target.id
            ? {
                ...user,
                isFollowing: Boolean(data?.following),
                followersCount:
                  Number(data?.followersCount) || 0,
              }
            : user
        )
      );
    } catch (err) {
      console.error("Follow error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to update follow status."
      );
    } finally {
      setRowSavingId(null);
    }
  }

  function rowLabel(user: SearchUser) {
    if (user.isFollowing) return "Following";
    if (user.followsYou) return "Follow back";
    return "Follow";
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-transparent p-4 text-white">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Search</h1>
        <Link
          href="/"
          className="text-sm text-zinc-400 hover:text-white"
        >
          Back to feed
        </Link>
      </div>

      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by username..."
        autoFocus
        className="mb-4 w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-blue-500"
      />

      {error && (
        <p className="mb-3 text-sm text-red-400">{error}</p>
      )}

      {loading && (
        <p className="text-sm text-zinc-500">Searching...</p>
      )}

      {!loading && searched && users.length === 0 && !error && (
        <p className="text-sm text-zinc-500">
          No users found for &quot;{query.trim()}&quot;.
        </p>
      )}

      {!searched && !loading && !error && (
        <p className="text-sm text-zinc-500">
          Type a username to find people to follow.
        </p>
      )}

      <div className="space-y-1">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-3 rounded-lg p-3 hover:bg-zinc-900"
          >
            <Link
              href={`/profile/${encodeURIComponent(user.username)}`}
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              {user.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.profileImage}
                  alt={user.username}
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-700 text-sm font-semibold uppercase">
                  {user.username.charAt(0)}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {user.username}
                </p>
                <p className="truncate text-xs text-zinc-400">
                  {user.followersCount}{" "}
                  {user.followersCount === 1
                    ? "follower"
                    : "followers"}
                  {user.bio ? ` · ${user.bio}` : ""}
                </p>
              </div>
            </Link>

            {viewerLoggedIn && !user.isSelf && (
              <button
                type="button"
                onClick={() => handleFollow(user)}
                disabled={rowSavingId === user.id}
                className={
                  user.isFollowing
                    ? "shrink-0 rounded border border-zinc-600 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
                    : "shrink-0 rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                }
              >
                {rowSavingId === user.id ? "..." : rowLabel(user)}
              </button>
            )}
          </div>
        ))}
      </div>

      {searched && users.length > 0 && !viewerLoggedIn && (
        <p className="mt-4 text-sm text-zinc-500">
          <Link href="/login" className="text-blue-400">
            Log in
          </Link>{" "}
          to follow people.
        </p>
      )}
    </div>
  );
}