"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface FollowButtonProps {
  username: string;
}

type ListType = "followers" | "following";

interface ListUser {
  id: string;
  username: string;
  profileImage: string | null;
  bio: string | null;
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

export default function FollowButton({
  username,
}: FollowButtonProps) {
  const [following, setFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [listOpen, setListOpen] = useState<ListType | null>(null);
  const [listUsers, setListUsers] = useState<ListUser[]>([]);
  const [viewerLoggedIn, setViewerLoggedIn] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [rowSavingId, setRowSavingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadFollowInfo() {
      try {
        const response = await fetch(
          `/api/follow?username=${encodeURIComponent(username)}`,
          {
            cache: "no-store",
          }
        );

        const data = await readJson(response);

        if (!response.ok) {
          throw new Error(
            data?.error ||
              `Failed to load follow information (status ${response.status}).`
          );
        }

        setFollowing(Boolean(data?.following));
        setFollowersCount(Number(data?.followersCount) || 0);
        setFollowingCount(Number(data?.followingCount) || 0);
        setIsOwnProfile(Boolean(data?.isOwnProfile));
      } catch (error) {
        console.error("Follow load error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load follow information."
        );
      } finally {
        setLoading(false);
      }
    }

    loadFollowInfo();
  }, [username]);

  useEffect(() => {
    if (!listOpen) return;

    const type = listOpen;
    let cancelled = false;

    async function loadList() {
      setListLoading(true);
      setListError("");
      setListUsers([]);

      try {
        const response = await fetch(
          `/api/follow/list?username=${encodeURIComponent(
            username
          )}&type=${type}`,
          { cache: "no-store" }
        );

        const data = await readJson(response);

        if (!response.ok) {
          throw new Error(
            data?.error ||
              `Failed to load the list (status ${response.status}).`
          );
        }

        if (!cancelled) {
          setListUsers(Array.isArray(data?.users) ? data.users : []);
          setViewerLoggedIn(Boolean(data?.viewerLoggedIn));
        }
      } catch (err) {
        console.error("Follow list error:", err);

        if (!cancelled) {
          setListError(
            err instanceof Error
              ? err.message
              : "Failed to load the list."
          );
        }
      } finally {
        if (!cancelled) {
          setListLoading(false);
        }
      }
    }

    loadList();

    return () => {
      cancelled = true;
    };
  }, [listOpen, username]);

  useEffect(() => {
    if (!listOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setListOpen(null);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [listOpen]);

  async function handleFollow() {
    if (saving || isOwnProfile) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/follow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
        }),
      });

      const data = await readJson(response);

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Failed to update follow status (status ${response.status}).`
        );
      }

      setFollowing(Boolean(data?.following));
      setFollowersCount(Number(data?.followersCount) || 0);
      setFollowingCount(Number(data?.followingCount) || 0);
    } catch (error) {
      console.error("Follow update error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to update follow status."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleRowFollow(target: ListUser) {
    if (rowSavingId) return;

    setRowSavingId(target.id);
    setListError("");

    try {
      const response = await fetch("/api/follow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: target.username,
        }),
      });

      const data = await readJson(response);

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Failed to update follow status (status ${response.status}).`
        );
      }

      const nowFollowing = Boolean(data?.following);

      setListUsers((current) =>
        current.map((user) =>
          user.id === target.id
            ? { ...user, isFollowing: nowFollowing }
            : user
        )
      );

      // On your own profile, the "following" count tracks your own actions.
      if (isOwnProfile) {
        setFollowingCount((count) =>
          Math.max(0, count + (nowFollowing ? 1 : -1))
        );
      }

      // If you followed or unfollowed the profile owner from a list,
      // keep the main button in sync.
      if (target.username === username) {
        setFollowing(nowFollowing);
        setFollowersCount(Number(data?.followersCount) || 0);
      }
    } catch (err) {
      console.error("Row follow error:", err);

      setListError(
        err instanceof Error
          ? err.message
          : "Failed to update follow status."
      );
    } finally {
      setRowSavingId(null);
    }
  }

  function rowLabel(user: ListUser) {
    if (user.isFollowing) return "Following";
    if (user.followsYou) return "Follow back";
    return "Follow";
  }

  if (loading) {
    return (
      <div className="mt-4 text-sm text-zinc-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="mb-3 flex gap-5 text-sm text-zinc-400">
        <button
          type="button"
          onClick={() => setListOpen("followers")}
          className="hover:text-white hover:underline"
        >
          {followersCount}{" "}
          {followersCount === 1 ? "follower" : "followers"}
        </button>

        <button
          type="button"
          onClick={() => setListOpen("following")}
          className="hover:text-white hover:underline"
        >
          {followingCount} following
        </button>
      </div>

      {!isOwnProfile && (
        <button
          type="button"
          onClick={handleFollow}
          disabled={saving}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving
            ? "..."
            : following
              ? "Following"
              : "Follow"}
        </button>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}

      {listOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-transparent/70 p-4"
          onClick={() => setListOpen(null)}
        >
          <div
            className="flex max-h-[80vh] w-full max-w-sm flex-col rounded-xl border border-zinc-800 bg-zinc-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 p-4">
              <h2 className="font-semibold capitalize">
                {listOpen}
              </h2>
              <button
                type="button"
                onClick={() => setListOpen(null)}
                className="text-zinc-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="overflow-y-auto p-2">
              {listLoading && (
                <p className="p-3 text-sm text-zinc-500">
                  Loading...
                </p>
              )}

              {listError && (
                <p className="p-3 text-sm text-red-400">
                  {listError}
                </p>
              )}

              {!listLoading && !listError && listUsers.length === 0 && (
                <p className="p-3 text-sm text-zinc-500">
                  {listOpen === "followers"
                    ? "No followers yet."
                    : "Not following anyone yet."}
                </p>
              )}

              {listUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center gap-3 rounded-lg p-3 hover:bg-zinc-800"
                >
                  <Link
                    href={`/profile/${encodeURIComponent(user.username)}`}
                    onClick={() => setListOpen(null)}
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
                      {user.bio && (
                        <p className="truncate text-xs text-zinc-400">
                          {user.bio}
                        </p>
                      )}
                    </div>
                  </Link>

                  {viewerLoggedIn && !user.isSelf && (
                    <button
                      type="button"
                      onClick={() => handleRowFollow(user)}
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
          </div>
        </div>
      )}
    </div>
  );
}