"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createStoredUser, dispatchAuthChange, getStoredUsers as getRemoteUsers } from "@/lib/users-store";

interface AuthUser {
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

const ACTIVE_USER_STORAGE_KEY = "physics-platform-active-user";
const OWNER_USERNAME = "admin";
const OWNER_PASSWORD = "physics2026";

const guestUser: AuthUser = {
  id: "guest",
  name: "طالب زائر",
  username: "guest",
  password: "",
  fullNameArabic: "طالب زائر",
  email: "",
  role: "student",
  isOwner: false,
  status: "approved",
};

type Props = {
  children: ReactNode;
};

export function AuthGuard({ children }: Props) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser>(guestUser);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authFullName, setAuthFullName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [ownerUsername, setOwnerUsername] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [authIsOwner, setAuthIsOwner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedUser = window.localStorage.getItem(ACTIVE_USER_STORAGE_KEY);
    if (!savedUser) return;

    try {
      const parsedUser = JSON.parse(savedUser) as AuthUser;
      if (parsedUser.status === "approved") {
        setCurrentUser(parsedUser);
        setIsAuthenticated(true);
      } else {
        window.localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      }
    } catch {
      window.localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
    }
  }, []);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const normalizedName = authName.trim();
    const normalizedFullName = authFullName.trim();
    const normalizedUsername = authUsername.trim().toLowerCase();
    const normalizedPassword = authPassword.trim();
    const normalizedEmail = authEmail.trim().toLowerCase();
    const userFullNameWords = normalizedFullName.split(/\s+/).filter(Boolean);
    const isArabicNameValid = /^[\u0600-\u06FF\s]+$/u.test(normalizedFullName) && userFullNameWords.length >= 3;
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    if (authMode === "register") {
      if (!normalizedName || !normalizedFullName || !normalizedUsername || !normalizedPassword || !normalizedEmail) {
        setAuthError("يرجى إدخال الاسم الكامل والاسم الثلاثي واسم المستخدم وكلمة المرور والبريد الإلكتروني.");
        return;
      }

      if (!isArabicNameValid) {
        setAuthError("يرجى كتابة الاسم الثلاثي بالعربية فقط وبحد أدنى 3 كلمات.");
        return;
      }

      if (!isEmailValid) {
        setAuthError("يرجى إدخال بريد إلكتروني صحيح.");
        return;
      }

      if (authPassword !== authConfirmPassword) {
        setAuthError("كلمتا المرور غير متطابقتين.");
        return;
      }

      if (authIsOwner) {
        if (ownerUsername.trim() !== OWNER_USERNAME || ownerPassword.trim() !== OWNER_PASSWORD) {
          setAuthError("بيانات مالك المنصة غير صحيحة.");
          return;
        }
      }

      const users = await getRemoteUsers();
      const existingUser = users.find((user) => user.username === normalizedUsername || user.email === normalizedEmail);
      if (existingUser) {
        setAuthError("اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل.");
        return;
      }

      const newUser: AuthUser = {
        id: `user_${Date.now()}`,
        name: normalizedName,
        username: normalizedUsername,
        password: normalizedPassword,
        fullNameArabic: normalizedFullName,
        email: normalizedEmail,
        role: authIsOwner ? "teacher" : "student",
        isOwner: authIsOwner,
        status: authIsOwner ? "approved" : "pending",
      };

      try {
        await createStoredUser(newUser);
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : "تعذر إنشاء الحساب الآن. حاول مرة أخرى.");
        return;
      }

      if (authIsOwner) {
        window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(newUser));
        dispatchAuthChange();
        setCurrentUser(newUser);
        setIsAuthenticated(true);
      } else {
        setAuthError("تم إرسال طلبك إلى مالك المنصة، وسيتم تفعيله بعد الموافقة.");
      }

      setAuthName("");
      setAuthFullName("");
      setAuthEmail("");
      setAuthUsername("");
      setAuthPassword("");
      setAuthConfirmPassword("");
      setAuthIsOwner(false);
      setOwnerUsername("");
      setOwnerPassword("");
      return;
    }

    if (!normalizedUsername || !normalizedPassword) {
      setAuthError("أدخل اسم المستخدم وكلمة المرور.");
      return;
    }

    const users = await getRemoteUsers();
    const storedUser = users.find((user) => user.username === normalizedUsername && user.password === normalizedPassword);

    if (storedUser) {
      if (storedUser.status === "pending") {
        setAuthError("حسابك في انتظار موافقة مالك المنصة.");
        return;
      }
      if (storedUser.status === "rejected") {
        setAuthError("تم رفض حسابك، تواصل مع مالك المنصة.");
        return;
      }

      window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(storedUser));
      dispatchAuthChange();
      setCurrentUser(storedUser);
      setIsAuthenticated(true);
      setAuthUsername("");
      setAuthPassword("");
      return;
    }

    if (normalizedUsername === OWNER_USERNAME && normalizedPassword === OWNER_PASSWORD) {
      const ownerUser: AuthUser = {
        id: "owner_default",
        name: "مالك المنصة",
        username: OWNER_USERNAME,
        password: OWNER_PASSWORD,
        fullNameArabic: "مالك المنصة",
        email: "owner@physics-platform.com",
        role: "teacher",
        isOwner: true,
        status: "approved",
      };
      try {
        await createStoredUser(ownerUser);
      } catch {
        // owner already exists in the shared store
      }
      window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(ownerUser));
      dispatchAuthChange();
      setCurrentUser(ownerUser);
      setIsAuthenticated(true);
      setAuthUsername("");
      setAuthPassword("");
      return;
    }

    setAuthError("اسم المستخدم أو كلمة المرور غير صحيحة.");
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      dispatchAuthChange();
    }
    setCurrentUser(guestUser);
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-50 antialiased selection:bg-cyan-500 selection:text-slate-950">
        <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.15),_transparent_45%),linear-gradient(135deg,_#020617,_#0f172a)] p-4">
          <div className="w-full max-w-md rounded-3xl border border-cyan-500/30 bg-slate-900/95 p-6 shadow-2xl shadow-cyan-950/40 backdrop-blur">
            <div className="mb-6 text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-400">WikiPhysX</p>
              <h1 className="mt-2 text-2xl font-black text-white">أدخل إلى المنصة</h1>
              <p className="mt-2 text-sm text-slate-400">سجل دخولك أولًا ثم ستظهر لك جميع أقسام المنصة.</p>
            </div>

            <div className="mb-5 flex rounded-xl border border-slate-800 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition ${authMode === "login" ? "bg-cyan-500 text-slate-950" : "text-slate-400"}`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setAuthError("");
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition ${authMode === "register" ? "bg-cyan-500 text-slate-950" : "text-slate-400"}`}
              >
                إنشاء حساب
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3">
              {authMode === "register" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">الاسم الكامل</label>
                    <input
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                      placeholder="مثال: محمد أحمد"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-slate-300">الاسم الثلاثي بالعربي</label>
                    <input
                      type="text"
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                      placeholder="مثال: محمد أحمد علي"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-slate-300">البريد الإلكتروني</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                      placeholder="name@example.com"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs text-slate-300">اسم المستخدم</label>
                <input
                  type="text"
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                  placeholder="username"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">كلمة المرور</label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                  placeholder="••••••••"
                />
              </div>

              {authMode === "register" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">تأكيد كلمة المرور</label>
                    <input
                      type="password"
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={authIsOwner}
                        onChange={(e) => setAuthIsOwner(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-700 bg-slate-950"
                      />
                      <span>أنا مالك المنصة</span>
                    </label>

                    {authIsOwner && (
                      <div className="mt-3 space-y-2">
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-300">اسم مالك المنصة</label>
                          <input
                            type="text"
                            value={ownerUsername}
                            onChange={(e) => setOwnerUsername(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                            placeholder="admin"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] text-slate-300">كلمة مرور المالك</label>
                          <input
                            type="password"
                            value={ownerPassword}
                            onChange={(e) => setOwnerPassword(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                            placeholder="••••••••"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {authError && <p className={`text-xs font-bold ${authError.includes("تم") ? "text-cyan-400" : "text-red-400"}`}>{authError}</p>}

              <button
                type="submit"
                className="rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
              >
                {authMode === "login" ? "دخول المنصة" : "إنشاء الحساب"}
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-7xl items-center justify-end px-4 py-4">
        <div className="flex items-center gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-bold text-cyan-300">
          <span>مرحبًا {currentUser.name}</span>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-cyan-500/20 bg-slate-950/60 px-3 py-1 text-xs text-cyan-200 transition hover:bg-slate-900"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
