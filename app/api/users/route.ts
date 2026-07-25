import { randomUUID } from "crypto";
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

function makeValidUserId(rawId?: string): string {
  const candidate = String(rawId ?? "").trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(candidate)) {
    return candidate;
  }
  return randomUUID();
}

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

function mergeUsers(baseUsers: AuthUser[], incomingUsers: AuthUser[]): AuthUser[] {
  const merged = [...baseUsers];

  incomingUsers.forEach((incoming) => {
    const existingIndex = merged.findIndex(
      (user) => user.id === incoming.id || user.username === incoming.username || user.email === incoming.email
    );

    if (existingIndex >= 0) {
      merged[existingIndex] = {
        ...merged[existingIndex],
        ...incoming,
        id: incoming.id || merged[existingIndex].id,
        username: incoming.username || merged[existingIndex].username,
        email: incoming.email || merged[existingIndex].email,
        status: normalizeStatusValue(incoming.status ?? merged[existingIndex].status),
      };
    } else {
      merged.push(incoming);
    }
  });

  return merged;
}

function isDuplicateUserError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /duplicate|unique|already exists/i.test(message);
}

function normalizeUserRow(row: Record<string, unknown>): AuthUser {
  const rawName = String(row.name ?? "");
  const metadata = parseStoredMetadata(rawName);
  const persistedName = metadata.displayName || metadata.fullNameArabic || rawName || "";
  const password = String(metadata.password ?? row.password ?? "");
  const username = String(metadata.username ?? row.username ?? "");
  const isOwner = Boolean(metadata.isOwner || (username === "admin" && password === "physics2026"));

  return {
    id: makeValidUserId(String(row.id ?? "")),
    name: persistedName,
    username: username || persistedName,
    password,
    fullNameArabic: String(metadata.fullNameArabic || persistedName),
    email: String(row.email ?? metadata.username ?? ""),
    role: (metadata.role as AuthUser["role"]) ?? (row.role as AuthUser["role"]) ?? (isOwner ? "teacher" : "student"),
    isOwner,
    status: normalizeStatusValue(metadata.status ?? row.status ?? (isOwner ? "approved" : "pending")),
  };
}

function buildDbPayload(user: AuthUser): Record<string, unknown> {
  const metadata: StoredUserMetadata = {
    displayName: user.name,
    fullNameArabic: user.fullNameArabic || user.name,
    username: user.username,
    password: user.password,
    role: user.role,
    isOwner: user.isOwner,
    status: user.status,
  };

  return {
    id: makeValidUserId(user.id),
    name: JSON.stringify(metadata),
    password: user.password,
    email: user.email,
    role: user.role === "teacher" ? "teacher" : "student",
  };
}

const OWNER_USERNAME = "admin";
const OWNER_PASSWORD = "physics2026";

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

const createDefaultOwner = (): AuthUser => ({
  id: randomUUID(),
  name: "مالك المنصة",
  username: OWNER_USERNAME,
  password: OWNER_PASSWORD,
  fullNameArabic: "مالك المنصة",
  email: "owner@physics-platform.com",
  role: "teacher",
  isOwner: true,
  status: "approved",
});

async function readUsers(): Promise<AuthUser[]> {
  try {
    const persistedUsers = await readPersistedUsers();
    const { data, error } = await supabase.from("users").select("*");

    if (!error && Array.isArray(data)) {
      const rows = (data ?? []).map((row) => normalizeUserRow(row as Record<string, unknown>));
      const mergedUsers = mergeUsers(persistedUsers, rows);
      const repairedUsers = await ensureOwnerExists(mergedUsers);
      await writePersistedUsers(repairedUsers);
      return repairedUsers;
    }

    return persistedUsers;
  } catch (error) {
    console.error("Unexpected error while reading users", error);
    return [];
  }
}

async function ensureOwnerExists(users: AuthUser[]): Promise<AuthUser[]> {
  const nextUsers = [...users];
  const owner = createDefaultOwner();
  const ownerIndex = nextUsers.findIndex(
    (user) => user.isOwner || user.username === OWNER_USERNAME || user.email === owner.email || user.password === OWNER_PASSWORD
  );

  if (ownerIndex >= 0) {
    nextUsers[ownerIndex] = {
      ...nextUsers[ownerIndex],
      ...owner,
      id: nextUsers[ownerIndex].id,
      name: owner.name,
      username: owner.username,
      password: owner.password,
      fullNameArabic: owner.fullNameArabic,
      email: owner.email,
      role: "teacher",
      isOwner: true,
      status: "approved",
    };
  } else {
    nextUsers.unshift(owner);
  }

  const { data, error } = await supabase.from("users").insert([buildDbPayload(owner)]).select().single();

  if (error) {
    if (isDuplicateUserError(error)) {
      const { data: existingRows, error: lookupError } = await supabase
        .from("users")
        .select("*")
        .eq("email", owner.email)
        .limit(1);

      if (!lookupError && Array.isArray(existingRows) && existingRows.length > 0) {
        const repairedOwner = normalizeUserRow(existingRows[0] as Record<string, unknown>);
        const ownerPosition = nextUsers.findIndex((user) => user.email === repairedOwner.email || user.username === repairedOwner.username);
        if (ownerPosition >= 0) {
          nextUsers[ownerPosition] = { ...nextUsers[ownerPosition], ...repairedOwner, isOwner: true, status: "approved" };
        } else {
          nextUsers.unshift(repairedOwner);
        }
        return nextUsers;
      }
    }

    console.error("Failed to create default owner", error.message);
    return nextUsers;
  }

  const insertedOwner = normalizeUserRow((data as Record<string, unknown>) ?? {});
  const insertedOwnerIndex = nextUsers.findIndex((user) => user.email === insertedOwner.email || user.username === insertedOwner.username);
  if (insertedOwnerIndex >= 0) {
    nextUsers[insertedOwnerIndex] = { ...nextUsers[insertedOwnerIndex], ...insertedOwner, isOwner: true, status: "approved" };
  } else {
    nextUsers.unshift(insertedOwner);
  }

  return nextUsers;
}

export const dynamic = "force-dynamic";

export async function GET() {
  const users = await readUsers();
  const normalizedUsers = await ensureOwnerExists(users);
  return NextResponse.json(normalizedUsers);
}

export async function POST(request: Request) {
  const payload = (await request.json()) as AuthUser;
  const users = await readUsers();

  const existingUser = users.find(
    (user) => user.username === payload.username || user.email === payload.email
  );

  if (existingUser) {
    return NextResponse.json({ error: "duplicate user" }, { status: 409 });
  }

  const newUser: AuthUser = {
    ...payload,
    id: makeValidUserId(payload.id),
    status: normalizeStatusValue(payload.status ?? (payload.isOwner ? "approved" : "pending")),
  };

  try {
    const existingUsers = await readPersistedUsers();
    const exists = existingUsers.some((item) => item.id === newUser.id || item.username === newUser.username || item.email === newUser.email);
    if (!exists) {
      existingUsers.push(newUser);
      await writePersistedUsers(existingUsers);
    }

    try {
      const { data, error } = await supabase.from("users").insert([buildDbPayload(newUser)]).select().single();

      if (error) {
        if (isDuplicateUserError(error)) {
          const { data: existingRows, error: lookupError } = await supabase
            .from("users")
            .select("*")
            .or(`username.eq.${newUser.username},email.eq.${newUser.email}`)
            .limit(1);

          if (!lookupError && Array.isArray(existingRows) && existingRows.length > 0) {
            const persistedUser = normalizeUserRow(existingRows[0] as Record<string, unknown>);
            const mergedUsers = existingUsers.filter((item) => item.id !== persistedUser.id && item.username !== persistedUser.username);
            mergedUsers.push(persistedUser);
            await writePersistedUsers(mergedUsers);
            return NextResponse.json(persistedUser);
          }
        }

        console.error("Failed to create user in Supabase", error.message);
        return NextResponse.json(newUser);
      }

      const persistedUser = normalizeUserRow((data as Record<string, unknown>) ?? newUser);
      const mergedUsers = existingUsers.filter((item) => item.id !== persistedUser.id && item.username !== persistedUser.username);
      mergedUsers.push(persistedUser);
      await writePersistedUsers(mergedUsers);
      return NextResponse.json(persistedUser);
    } catch (error) {
      console.error("Unexpected error while creating user", error);
      return NextResponse.json(newUser);
    }
  } catch (error) {
    console.error("Unexpected error while persisting user", error);
    return NextResponse.json(newUser);
  }
}
