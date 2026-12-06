"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FollowButton({
  userId,
  initialFollowing,
}: {
  userId: string;
  initialFollowing: boolean;
}) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);

  async function toggle() {
    const res = await fetch("/api/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setFollowing(data.following);
    router.refresh();
  }

  return (
    <button
      onClick={toggle}
      className={`rounded-lg px-5 py-2 text-sm font-medium ${
        following ? "bg-zinc-700" : "bg-blue-600 hover:bg-blue-500"
      }`}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}