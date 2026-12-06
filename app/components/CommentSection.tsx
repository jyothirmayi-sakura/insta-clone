"use client";

import { FormEvent, useEffect, useState } from "react";

interface Comment {
  id: string;
  text: string;
  user: {
    username: string;
  };
}

interface CommentSectionProps {
  postId: string;
}

export default function CommentSection({
  postId,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  async function loadComments() {
    try {
      const response = await fetch(
        `/api/comments?postId=${encodeURIComponent(postId)}`,
        {
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load comments");
      }

      const data = await response.json();
      setComments(data);
    } catch (error) {
      console.error("Failed to load comments:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComments();
  }, [postId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!text.trim() || posting) return;

    setPosting(true);

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postId,
          text: text.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Failed to create comment"
        );
      }

      setComments((current) => [...current, data]);
      setText("");
    } catch (error) {
      console.error("Failed to create comment:", error);
    } finally {
      setPosting(false);
    }
  }

  async function handleDelete(commentId: string) {
    try {
      const response = await fetch("/api/comments", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          commentId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Failed to delete comment"
        );
      }

      setComments((current) =>
        current.filter((comment) => comment.id !== commentId)
      );
    } catch (error) {
      console.error("Failed to delete comment:", error);
    }
  }

  return (
    <div className="border-t border-zinc-800 p-3">
      <div className="mb-3">
        <p className="mb-2 text-sm font-medium">
          {comments.length}{" "}
          {comments.length === 1 ? "comment" : "comments"}
        </p>

        {loading ? (
          <p className="text-sm text-zinc-500">
            Loading comments...
          </p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No comments yet.
          </p>
        ) : (
          <div className="space-y-2">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="flex items-start justify-between gap-3 text-sm"
              >
                <p>
                  <span className="font-medium">
                    {comment.user.username}
                  </span>{" "}
                  {comment.text}
                </p>

                <button
                  type="button"
                  onClick={() => handleDelete(comment.id)}
                  className="text-xs text-zinc-500 hover:text-red-400"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Add a comment..."
          disabled={posting}
          className="min-w-0 flex-1 rounded border border-zinc-700 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-zinc-500"
        />

        <button
          type="submit"
          disabled={posting || !text.trim()}
          className="rounded bg-blue-600 px-3 py-2 text-sm font-medium disabled:opacity-50"
        >
          {posting ? "..." : "Post"}
        </button>
      </form>
    </div>
  );
}