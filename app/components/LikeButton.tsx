"use client";

import { useEffect, useState } from "react";

interface LikeButtonProps {
  postId: string;
}

export default function LikeButton({ postId }: LikeButtonProps) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadLikeState() {
      try {
        const response = await fetch(
          `/api/like?postId=${encodeURIComponent(postId)}`,
          {
            cache: "no-store",
          }
        );

        const responseText = await response.text();

        console.log("LIKE API STATUS:", response.status);
        console.log("LIKE API RESPONSE:", responseText);

        if (response.status === 401) {
  return;
}

        const data = JSON.parse(responseText);

        if (!cancelled) {
          setLiked(Boolean(data.liked));
          setCount(Number(data.count) || 0);
        }
      } catch (error) {
        console.error("Failed to load like state:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadLikeState();

    return () => {
      cancelled = true;
    };
  }, [postId]);

  async function handleLike() {
    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch("/api/like", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Failed to update like"
        );
      }

      setLiked(Boolean(data.liked));
      setCount(Number(data.count) || 0);
    } catch (error) {
      console.error("Failed to update like:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2 p-3">
      <button
        type="button"
        onClick={handleLike}
        disabled={loading}
        aria-label={liked ? "Unlike post" : "Like post"}
        className="text-2xl transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {liked ? "❤️" : "🤍"}
      </button>

      <span className="text-sm font-medium">
        {count} {count === 1 ? "like" : "likes"}
      </span>
    </div>
  );
}