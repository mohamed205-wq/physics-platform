import { readFile, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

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

type StoredUserMetadata = {
  displayName: string;
  fullNameArabic: string;
  username: string;
  password: string;
  role: AuthUser["role"];
  isOwner: boolean;
  status: AuthUser["status"];
};

function parseStoredMetadata(rawName: string): Partial<StoredUserMetadata> {
  if (!rawName) return {};

  try {
    const parsed = JSON.parse(rawName) as Partial<StoredUserMetadata>;
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
  } catch {
    // fall back to legacy plain-text values
  }

  return {};
}

function normalizeStatusValue(value: unknown): AuthUser["status"] {
  const normalized = String(value ?? "").toLowerCase();
  if (normalized === "active" || normalized === "approved") return "approved";
  if (normalized === "rejected") return "rejected";
  return "pending";
}

const usersFilePath = path.join(process.cwd(), "data", "users.json");

async function readPersistedUsers(): Promise<AuthUser[]> {
  try {
    const fileContent = await readFile(usersFilePath, "utf8");
    const parsed = JSON.parse(fileContent) as AuthUser[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writePersistedUsers(users: AuthUser[]): Promise<void> {
  await writeFile(usersFilePath, JSON.stringify(users, null, 2), "utf8");
}

function normalizeUserRow(row: Record<string, unknown>): AuthUser {
  const rawName = String(row.name ?? "");
  const metadata = parseStoredMetadata(rawName);
  const persistedName = metadata.displayName || metadata.fullNameArabic || rawName || "";
  const username = String(metadata.username ?? row.username ?? "");
  const password = String(metadata.password ?? row.password ?? "");

  return {
    id: String(row.id ?? ""),
    name: persistedName,
    username: username || persistedName,
    password,
    fullNameArabic: String(metadata.fullNameArabic || persistedName),
    email: String(row.email ?? ""),
    role: (metadata.role as AuthUser["role"]) ?? (row.role as AuthUser["role"]) ?? "student",
    isOwner: Boolean(metadata.isOwner || row.isOwner),
    status: normalizeStatusValue(metadata.status ?? row.status ?? "pending"),
  };
}

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  const updates = (await request.json()) as Partial<AuthUser>;

  const { data: currentRow, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (fetchError || !currentRow) {
    console.error("User not found for update", fetchError?.message ?? userId);
    return NextResponse.json({ error: "user not found" }, { status: 404 });
  }

  const currentUser = normalizeUserRow(currentRow as Record<string, unknown>);
  const metadata = parseStoredMetadata(String(currentRow.name ?? ""));

  const nextMetadata: StoredUserMetadata = {
    displayName: updates.name ?? metadata.displayName ?? currentUser.name,
    fullNameArabic: updates.fullNameArabic ?? metadata.fullNameArabic ?? currentUser.fullNameArabic,
    username: updates.username ?? metadata.username ?? currentUser.username,
    password: updates.password ?? metadata.password ?? currentUser.password,
    role: updates.role ?? metadata.role ?? currentUser.role,
    isOwner: typeof updates.isOwner === "boolean" ? updates.isOwner : Boolean(metadata.isOwner ?? currentUser.isOwner),
    status: normalizeStatusValue(updates.status ?? metadata.status ?? currentUser.status),
  };

  const { data, error } = await supabase
    .from("users")
    .update({
      name: JSON.stringify(nextMetadata),
      password: nextMetadata.password,
      email: updates.email ?? currentRow.email ?? currentUser.email,
      role: nextMetadata.role === "teacher" ? "teacher" : "student",
    })
    .eq("id", userId)
    .select()
    .single();

  const updatedUser = normalizeUserRow((data as Record<string, unknown>) ?? currentRow);
  const persistedUsers = await readPersistedUsers();
  const nextPersistedUsers = persistedUsers.filter((item) => item.id !== updatedUser.id && item.username !== updatedUser.username && item.email !== updatedUser.email);
  nextPersistedUsers.push(updatedUser);
  await writePersistedUsers(nextPersistedUsers);

  if (error) {
    console.error("Failed to update user in Supabase", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(updatedUser);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  const persistedUsers = await readPersistedUsers();
  const remainingUsers = persistedUsers.filter((item) => item.id !== userId);
  await writePersistedUsers(remainingUsers);

  const { error } = await supabase.from("users").delete().eq("id", userId);

  if (error) {
    console.error("Failed to delete user in Supabase", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
