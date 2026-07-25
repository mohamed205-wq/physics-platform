export interface AuthUser {
  id: string;
  name: string;
  username: string;
  password: string;
  fullNameArabic: string;
  email: string;
  role: "teacher" | "student";
  isOwner: boolean;
  status: "pending" | "approved" | "rejected";
}

const AUTH_CHANGE_EVENT = "physics-platform-auth-changed";

export const dispatchAuthChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
};

export async function getStoredUsers(): Promise<AuthUser[]> {
  try {
    const res = await fetch("/api/users", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch users");
    return (await res.json()) as AuthUser[];
  } catch {
    return [];
  }
}

export async function createStoredUser(user: AuthUser): Promise<AuthUser> {
  const payloadToSend = {
    ...user,
    id: user.id && user.id.startsWith("user_") ? undefined : user.id,
  };

  const res = await fetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payloadToSend),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to create user");
  }

  const payload = await res.json();
  return payload as AuthUser;
}

export async function updateStoredUser(userId: string, updates: Partial<AuthUser>): Promise<AuthUser> {
  const res = await fetch(`/api/users/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to update user");
  }

  return (await res.json()) as AuthUser;
}

export async function deleteStoredUser(userId: string): Promise<void> {
  const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to delete user");
  }
}
