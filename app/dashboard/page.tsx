"use client";

import { useCallback, useEffect, useState, Suspense, type ReactNode } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Download, Trash2, UploadCloud, BookOpen, FileText, ImageIcon, Video, Sparkles, CheckCircle, XCircle, ShieldBan, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { createStoredUser, deleteStoredUser, dispatchAuthChange, getStoredUsers as getRemoteUsers, updateStoredUser } from "@/lib/users-store";

interface UploadedFile {
  id: string;
  title: string;
  name: string;
  size: string;
  date: string;
  url: string;
  filePath: string; 
  uploadedBy: string;
  ownerId: string;
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

interface ActiveUploadTask {
  id: string;
  fileName: string;
  progress: number;
  status: "uploading" | "completed" | "error" | "cancelled";
  xhr: XMLHttpRequest;
}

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
  fullNameArabic: "",
  email: "",
  role: "student",
  isOwner: false,
  status: "approved",
};

function normalizeUserStatus(value: unknown): AuthUser["status"] {
  const normalized = String(value ?? "").toLowerCase();
  if (normalized === "active" || normalized === "approved") return "approved";
  if (normalized === "rejected") return "rejected";
  return "pending";
}

function normalizeUserFromRow(row: Record<string, unknown>): AuthUser {
  const rawName = String(row.name ?? "");
  const metadata = rawName ? (() => {
    try {
      const parsed = JSON.parse(rawName) as Record<string, unknown>;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  })() : {};

  const persistedName = String(metadata.displayName ?? metadata.fullNameArabic ?? rawName ?? "");
  const username = String(metadata.username ?? row.username ?? "");
  const password = String(metadata.password ?? row.password ?? "");
  const isOwner = Boolean(metadata.isOwner || (username === OWNER_USERNAME && password === OWNER_PASSWORD));

  return {
    id: String(row.id ?? ""),
    name: persistedName,
    username: username || persistedName,
    password,
    fullNameArabic: String(metadata.fullNameArabic ?? persistedName),
    email: String(row.email ?? ""),
    role: (metadata.role as AuthUser["role"]) ?? (row.role as AuthUser["role"]) ?? (isOwner ? "teacher" : "student"),
    isOwner,
    status: normalizeUserStatus(metadata.status ?? row.status ?? (isOwner ? "approved" : "pending")),
  };
}

const chaptersData: Record<string, { name: string; lessons: { id: string; name: string }[] }> = {
  chapter1: {
    name: "الفصل الأول: التيار الكهربي وقانون أوم وكيرشوف",
    lessons: [
      { id: "ch1_l1", name: "الدرس الأول: التيار الكهربي وقانون أوم" },
      { id: "ch1_l2", name: "الدرس الثاني: توصيل المقاومات" },
      { id: "ch1_l3", name: "الدرس الثالث: قانون أوم للدائرة المغلقة" },
      { id: "ch1_l4", name: "الدرس الرابع: قانونا كيرشوف" },
    ],
  },
  chapter2: {
    name: "الفصل الثاني: التأثير المغناطيسي وأجهزة القياس",
    lessons: [
      { id: "ch2_l1", name: "الدرس الأول: الفيض وكثافة الفيض المغناطيسي" },
      { id: "ch2_l2", name: "الدرس الثاني: القوة وعزم الازدواج على سلك وملف" },
      { id: "ch2_l3", name: "الدرس الثالث: أجهزة القياس (الأميتر، الفولتميتر، الأوميتر)" },
    ],
  },
  chapter3: {
    name: "الفصل الثالث: الحث الكهرومغناطيسي",
    lessons: [
      { id: "ch3_l1", name: "الدرس الأول: قانون فاراداي وقاعدة لنز" },
      { id: "ch3_l2", name: "الدرس الثاني: المولد الكهربي (الدينامو)" },
      { id: "ch3_l3", name: "الدرس الثالث: المحول والمحرك الكهربي (الموتور)" },
      { id: "ch3_l4", name: "الدرس الرابع: الحث الذاتي والمتبادل" },
    ],
  },
  chapter4: {
    name: "الفصل الرابع: دوائر التيار المتردد",
    lessons: [
      { id: "ch4_l1", name: "الدرس الأول: الدوائر الأساسية (مقاومة، محث، مكثف)" },
      { id: "ch4_l2", name: "الدرس الثاني: دائرة الرنين في التيار المتردد" },
    ],
  },
  chapter5: {
    name: "الفصل الخامس: ازدواجية الموجة والجسيم",
    lessons: [
      { id: "ch5_l1", name: "الدرس الأول: إشعاع الجسم الأسود" },
      { id: "ch5_l2", name: "الدرس الثاني: التأثير الكهروضوئي واظهار كومتون" },
    ],
  },
  chapter6: {
    name: "الفصل السادس: الأطياف الذرية",
    lessons: [
      { id: "ch6_l1", name: "الدرس الأول: أطياف ذرة الهيدروجين والأشعة السينية" },
    ],
  },
  chapter7: {
    name: "الفصل السابع: الليزر",
    lessons: [
      { id: "ch7_l1", name: "الدرس الأول: انبعاث واكتشاف شعاع الليزر وأنواعه" },
    ],
  },
  chapter8: {
    name: "الفصل الثامن: الإلكترونيات الحديثة",
    lessons: [
      { id: "ch8_l1", name: "الدرس الأول: أشباه الموصلات والوصلة الثنائية" },
      { id: "ch8_l2", name: "الدرس الثاني: الترانزستور والدوائر الرقمية" },
    ],
  },
};

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const chapterFromUrl = searchParams.get("chapter");
  const requestedAuthMode = searchParams.get("mode");
  const shouldOpenAuthModal = requestedAuthMode === "login" || requestedAuthMode === "register";

  const normalizeChapterId = (value: string | null | undefined): string => {
    if (!value) return "chapter1";
    const match = value.match(/^chapter[-_]?([0-9]+)$/i);
    return match ? `chapter${match[1]}` : value;
  };

  // Initialize with safe defaults to prevent hydration mismatch
  const [currentUser, setCurrentUser] = useState<AuthUser>(guestUser);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load auth state from localStorage after hydration
  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedUser = window.localStorage.getItem(ACTIVE_USER_STORAGE_KEY);
    if (!savedUser) {
      setCurrentUser(guestUser);
      setIsAuthenticated(false);
      setPendingApproval(false);
      return;
    }

    try {
      const user = JSON.parse(savedUser) as AuthUser;
      const normalizedStatus = normalizeUserStatus(user.status);
      const normalizedUser = { ...user, status: normalizedStatus };
      setCurrentUser(normalizedUser);
      setPendingApproval(normalizedStatus === "pending");
      setIsAuthenticated(normalizedStatus !== "pending");
    } catch {
      window.localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      setCurrentUser(guestUser);
      setIsAuthenticated(false);
      setPendingApproval(false);
    }
  }, []);

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authFullName, setAuthFullName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authIsOwner, setAuthIsOwner] = useState(false);
  const [ownerUsername, setOwnerUsername] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [pendingApproval, setPendingApproval] = useState(false);

  const [selectedChapter, setSelectedChapter] = useState<string>(() => {
    const initialChapter = normalizeChapterId(chapterFromUrl);
    return initialChapter && chaptersData[initialChapter] ? initialChapter : "chapter1";
  });
  const [selectedLesson, setSelectedLesson] = useState<string>(() => {
    const initialChapter = normalizeChapterId(chapterFromUrl);
    const resolvedChapter = initialChapter && chaptersData[initialChapter] ? initialChapter : "chapter1";
    return chaptersData[resolvedChapter]?.lessons[0]?.id ?? "ch1_l1";
  });

  const activeChapter = normalizeChapterId(chapterFromUrl) && chaptersData[normalizeChapterId(chapterFromUrl)!]
    ? normalizeChapterId(chapterFromUrl)!
    : selectedChapter;
  const activeLesson = chaptersData[activeChapter]?.lessons.some((lesson) => lesson.id === selectedLesson)
    ? selectedLesson
    : chaptersData[activeChapter]?.lessons[0]?.id ?? "ch1_l1";

  const [fileTitleInput, setFileTitleInput] = useState<string>("");
  const [activeUploadTasks, setActiveUploadTasks] = useState<ActiveUploadTask[]>([]);
  const [activeTab, setActiveTab] = useState<"files" | "quiz" | "admin">("files");
  const [allUsers, setAllUsers] = useState<AuthUser[]>([]);
  const [adminRefresh, setAdminRefresh] = useState(0);

  const [quizQuestions, setQuizQuestions] = useState<Question[]>([
    {
      id: "q1",
      question: "ما هي وحدة قياس شدة التيار الكهربي في النظام الدولي للوحدات؟",
      options: ["فولت", "أبير (أمبير)", "أوم", "كولوم"],
      correctAnswer: 1
    },
    {
      id: "q2",
      question: "قانون أوم ينص على أن شدة التيار تتناسب طردياً مع:",
      options: ["المقاومة", "فرق الجهد", "القدرة", "الزمن"],
      correctAnswer: 1
    }
  ]);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const [newQuestionText, setNewQuestionText] = useState("");
  const [newOptions, setNewOptions] = useState(["", "", "", ""]);
  const [newCorrectAnswer, setNewCorrectAnswer] = useState(0);

  const [teacherBooks, setTeacherBooks] = useState<UploadedFile[]>([]);
  const [files, setFiles] = useState<Record<string, UploadedFile[]>>({});

  useEffect(() => {
    if (!shouldOpenAuthModal) return;

    const timeoutId = window.setTimeout(() => {
      setAuthMode(requestedAuthMode === "register" ? "register" : "login");
      setAuthError("");
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [shouldOpenAuthModal, requestedAuthMode]);

  const fetchCloudFiles = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("platform_files").select("*");
      if (error) throw error;

      if (data) {
        const books: UploadedFile[] = [];
        const lessonFiles: Record<string, UploadedFile[]> = {
          [`${activeLesson}-video`]: [],
          [`${activeLesson}-image`]: [],
          [`${activeLesson}-pdf`]: [],
        };

        data.forEach((item) => {
          const formattedFile: UploadedFile = {
            id: item.id,
            title: item.title,
            name: item.file_name || "file",
            size: item.file_size || "0 MB",
            date: item.created_at ? item.created_at.split("T")[0] : "",
            url: item.file_url,
            filePath: item.file_path || "",
            uploadedBy: item.uploaded_by || "الإدارة",
            ownerId: item.owner_id || "",
          };

          if (item.file_type === "teacher_book") {
            books.push(formattedFile);
          } else if (item.lesson_id === activeLesson) {
            const key = `${activeLesson}-${item.file_type}`;
            if (!lessonFiles[key]) lessonFiles[key] = [];
            lessonFiles[key].push(formattedFile);
          }
        });

        setTeacherBooks(books);
        setFiles(lessonFiles);
      }
    } catch (err) {
      console.error("خطأ في جلب البيانات من السحابة:", err);
    }
  }, [activeLesson]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchCloudFiles();
    }, 0);
    const intervalId = window.setInterval(() => {
      void fetchCloudFiles();
    }, 5000);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [fetchCloudFiles]);

  const handleSelectChapterDirectly = (chKey: string) => {
    const normalizedChapter = normalizeChapterId(chKey);
    setSelectedChapter(normalizedChapter);
    if (chaptersData[normalizedChapter] && chaptersData[normalizedChapter].lessons.length > 0) {
      setSelectedLesson(chaptersData[normalizedChapter].lessons[0].id);
    }
    resetQuiz();

    // استخدام router.push لتحديث الـ URL وإجبار المكون على إعادة المزامنة
    router.push(`?chapter=${normalizedChapter}`, { scroll: false });

    const targetElement = document.getElementById("lessons-control-section");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  // ========== دوال الإدارة ==========
  const loadAllUsers = async () => {
    try {
      const users = await getRemoteUsers();
      const normalizedUsers = users
        .filter((u) => !u.isOwner)
        .sort((a, b) => {
          const statusRank: Record<string, number> = { pending: 0, approved: 1, rejected: 2 };
          return statusRank[a.status] - statusRank[b.status];
        });
      setAllUsers(normalizedUsers);
    } catch (error) {
      console.error("فشل جلب المستخدمين", error);
      setAllUsers([]);
    }
  };

  const handleApproveUser = async (userId: string) => {
    const approvedUser = await updateStoredUser(userId, { status: "approved" });
    if (approvedUser?.id) {
      const updatedUsers = allUsers.map((user) => user.id === approvedUser.id ? approvedUser : user);
      setAllUsers(updatedUsers);
      setAdminRefresh((prev) => prev + 1);
    }
    await loadAllUsers();
  };

  const handleDeleteUser = async (userId: string) => {
    if (confirm("هل تريد حذف هذا الحساب نهائياً؟ لا يمكن التراجع عن هذا الإجراء.")) {
      await deleteStoredUser(userId);
      setAllUsers((prev) => prev.filter((user) => user.id !== userId));
      setAdminRefresh((prev) => prev + 1);
      await loadAllUsers();
    }
  };

  const handleBlockUser = async (userId: string) => {
    const users = await getRemoteUsers();
    const user = users.find((u) => u.id === userId);
    if (user) {
      const isBlocked = user.status === "rejected";
      const newStatus: "pending" | "rejected" = isBlocked ? "pending" : "rejected";
      const updatedUser = await updateStoredUser(userId, { status: newStatus });
      if (updatedUser?.id) {
        setAllUsers((prev) => prev.map((item) => item.id === updatedUser.id ? updatedUser : item));
      }
      setAdminRefresh((prev) => prev + 1);
      await loadAllUsers();
    }
  };

  // تحديث قائمة المستخدمين عند تغيير tab
  useEffect(() => {
    if (activeTab === "admin" && currentUser.isOwner) {
      void loadAllUsers();
      const intervalId = window.setInterval(() => {
        void loadAllUsers();
      }, 5000);

      return () => window.clearInterval(intervalId);
    }

    return undefined;
  }, [activeTab, adminRefresh, currentUser.isOwner]);

  useEffect(() => {
    if (!currentUser.isOwner) return;

    const channel = supabase
      .channel("owner-users-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users" },
        () => {
          void loadAllUsers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser.isOwner]);

  useEffect(() => {
    if (!currentUser.id || currentUser.isOwner || currentUser.status !== "pending") return;

    const channel = supabase
      .channel(`student-approval-${currentUser.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "users",
          filter: `id=eq.${currentUser.id}`,
        },
        (payload) => {
          const updatedRow = payload.new as Record<string, unknown> | undefined;
          if (!updatedRow) return;
          const updatedUser = normalizeUserFromRow(updatedRow);
          if (updatedUser.status === "approved") {
            const activatedUser = { ...currentUser, ...updatedUser, status: "approved" as AuthUser["status"] };
            window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(activatedUser));
            dispatchAuthChange();
            setCurrentUser(activatedUser);
            setIsAuthenticated(true);
            setPendingApproval(false);
            setAuthError("");
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser.id, currentUser.isOwner, currentUser.status]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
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
        setAuthError("يرجى إدخال الاسم الكامل والاسم الثلاثي والبريد الإلكتروني واسم المستخدم وكلمة المرور.");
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
          setAuthError("بيانات مالك المنصة غير صحيحة، لذلك لن يتم إنشاء حساب مالك.");
          return;
        }
      }

      const users = await getRemoteUsers();
      const existingUser = users.find((user) => user.username === normalizedUsername || user.email === normalizedEmail);
      if (existingUser) {
        setAuthError("اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل، اختر بيانات أخرى.");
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

      const createdUser = await createStoredUser(newUser);
      const persistedUser = (createdUser as AuthUser | undefined) ?? newUser;

      if (authIsOwner) {
        window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(persistedUser));
        dispatchAuthChange();
        setCurrentUser(persistedUser);
        setIsAuthenticated(true);
        setPendingApproval(false);
      } else {
        window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(persistedUser));
        dispatchAuthChange();
        setCurrentUser(persistedUser);
        setIsAuthenticated(false);
        setPendingApproval(true);
        setAuthError("تم إرسال طلبك إلى مالك المنصة، وسيتم تفعيل حسابك بعد الموافقة.");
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
      const normalizedStoredUser = { ...storedUser, status: normalizeUserStatus(storedUser.status) };

      if (normalizedStoredUser.status === "pending") {
        window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(normalizedStoredUser));
        dispatchAuthChange();
        setCurrentUser(normalizedStoredUser);
        setIsAuthenticated(false);
        setPendingApproval(true);
        setAuthError("حسابك في انتظار موافقة مالك المنصة.");
        return;
      }

      if (normalizedStoredUser.status === "rejected") {
        setCurrentUser(normalizedStoredUser);
        setIsAuthenticated(false);
        setPendingApproval(false);
        setAuthError("تم رفض حسابك، تواصل مع مالك المنصة.");
        return;
      }

      window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(normalizedStoredUser));
      dispatchAuthChange();
      setCurrentUser(normalizedStoredUser);
      setIsAuthenticated(true);
      setPendingApproval(false);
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
      setPendingApproval(false);
      setAuthUsername("");
      setAuthPassword("");
      return;
    }

    setAuthError("اسم المستخدم أو كلمة المرور غير صحيحة.");
  };

  const handleGoogleSignIn = async () => {
    const googleUser: AuthUser = {
      id: `google_${Date.now()}`,
      name: "مستخدم Google",
      username: `google_${Date.now()}`,
      password: "google",
      fullNameArabic: "مستخدم Google",
      email: `google_${Date.now()}@gmail.com`,
      role: "student",
      isOwner: false,
      status: "pending",
    };

    const createdGoogleUser = await createStoredUser(googleUser);
    const persistedGoogleUser = (createdGoogleUser as AuthUser | undefined) ?? googleUser;
    window.localStorage.setItem(ACTIVE_USER_STORAGE_KEY, JSON.stringify(persistedGoogleUser));
    dispatchAuthChange();
    setCurrentUser(persistedGoogleUser);
    setIsAuthenticated(false);
    setPendingApproval(true);
    setAuthError("تم تسجيل حسابك كطالب في انتظار موافقة مالك المنصة.");
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
      dispatchAuthChange();
    }
    setCurrentUser({
      id: "guest",
      name: "طالب زائر",
      username: "guest",
      password: "",
      fullNameArabic: "طالب زائر",
      email: "",
      role: "student",
      isOwner: false,
      status: "approved",
    });
    setIsAuthenticated(false);
    setPendingApproval(false);
  };

  const uploadSingleFileWithIndividualProgress = (
    file: File, 
    fileType: string, 
    lessonId: string,
    onTaskUpdate: (taskId: string, updatedProps: Partial<ActiveUploadTask>) => void
  ): Promise<void> => {
    return new Promise((resolve, reject) => {
      const taskId = `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseAnonKey) {
        reject(new Error("Supabase credentials missing"));
        return;
      }

      const cleanFileName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "_");
      const storagePath = `${Date.now()}_${cleanFileName}`;
      const endpoint = `${supabaseUrl}/storage/v1/object/files/${storagePath}`;
      
      const xhr = new XMLHttpRequest();

      const newTask: ActiveUploadTask = {
        id: taskId,
        fileName: file.name,
        progress: 0,
        status: "uploading",
        xhr: xhr
      };

      setActiveUploadTasks(prev => [newTask, ...prev]);

      xhr.open("POST", endpoint, true);
      xhr.setRequestHeader("apikey", supabaseAnonKey);
      xhr.setRequestHeader("Authorization", `Bearer ${supabaseAnonKey}`);
      xhr.setRequestHeader("x-upsert", "true");

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onTaskUpdate(taskId, { progress: percent });
        }
      };

      xhr.onload = async () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const { data: publicUrlData } = supabase.storage.from("files").getPublicUrl(storagePath);
            const originalTitle = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
            const finalTitle = fileTitleInput.trim() && fileType === "teacher_book" ? fileTitleInput.trim() : originalTitle;

            const newFileItem = {
              title: finalTitle,
              file_name: file.name,
              file_size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
              file_url: publicUrlData.publicUrl,
              file_path: storagePath,
              file_type: fileType,
              lesson_id: lessonId,
              uploaded_by: currentUser.name,
              owner_id: currentUser.id,
            };

            await supabase.from("platform_files").insert([newFileItem]);
            onTaskUpdate(taskId, { progress: 100, status: "completed" });
            resolve();
          } catch (dbErr) {
            onTaskUpdate(taskId, { status: "error" });
            reject(dbErr);
          }
        } else {
          onTaskUpdate(taskId, { status: "error" });
          reject(new Error(`خطأ في رفع الملف: ${xhr.status}`));
        }
      };

      xhr.onerror = () => {
        onTaskUpdate(taskId, { status: "error" });
        reject(new Error("خطأ شبكة"));
      };

      xhr.onabort = () => {
        onTaskUpdate(taskId, { status: "cancelled" });
        resolve();
      };

      xhr.send(file);
    });
  };

  const handleMultipleFilesUpload = async (fileList: FileList, fileType: string, lessonId: string) => {
    if (currentUser.role !== "teacher") return;
    const filesArray = Array.from(fileList);
    if (filesArray.length === 0) return;

    const updateTask = (taskId: string, updatedProps: Partial<ActiveUploadTask>) => {
      setActiveUploadTasks(prev => 
        prev.map(task => task.id === taskId ? { ...task, ...updatedProps } : task)
      );
    };

    const promises = filesArray.map(file => 
      uploadSingleFileWithIndividualProgress(file, fileType, lessonId, updateTask)
    );

    await Promise.allSettled(promises);
    await fetchCloudFiles();
    setFileTitleInput("");
  };

  const cancelSpecificTask = (task: ActiveUploadTask) => {
    if (task.xhr) {
      task.xhr.abort();
    }
  };

  const removeTaskFromList = (taskId: string) => {
    setActiveUploadTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleTeacherBookUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await handleMultipleFilesUpload(e.target.files, "teacher_book", "general");
      e.target.value = "";
    }
  };

  const handleFileUpload = async (type: "video" | "image" | "pdf", e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await handleMultipleFilesUpload(e.target.files, type, activeLesson);
      e.target.value = "";
    }
  };

  const handleDeleteFile = async (fileId: string, filePath: string) => {
    if (currentUser.role !== "teacher") return;
    if (!confirm("هل أنت متأكد من حذف هذا الملف نهائياً من السحابة؟")) return;

    try {
      if (filePath) {
        await supabase.storage.from("files").remove([filePath]);
      }
      const { error: dbError } = await supabase.from("platform_files").delete().eq("id", fileId);
      if (dbError) throw dbError;
      await fetchCloudFiles();
    } catch (err) {
      alert("فشل الحذف من السحابة.");
      console.error(err);
    }
  };

  const handleDownloadFile = (file: UploadedFile) => {
    if (!file.url) return;

    const link = document.createElement("a");
    link.href = file.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.download = file.name || file.title;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderCloudFileCard = (
    file: UploadedFile,
    accentClass: string,
    icon: ReactNode,
    label: string,
    description: string
  ) => (
    <div key={file.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className={`rounded-lg border px-2 py-1 text-[10px] ${accentClass}`}>{icon}</div>
            <p className="truncate text-sm font-bold text-slate-200">{file.title}</p>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">{description} • {file.size}</p>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${accentClass}`}>{label}</span>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => handleDownloadFile(file)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-[11px] font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
        >
          <Download className="h-3.5 w-3.5" />
          تنزيل
        </button>
        {currentUser.role === "teacher" && (
          <button
            type="button"
            onClick={() => handleDeleteFile(file.id, file.filePath)}
            className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            حذف
          </button>
        )}
      </div>
    </div>
  );

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim() || newOptions.some(opt => !opt.trim())) {
      alert("يرجى إدخال السؤال وجميع الخيارات الأربعة!");
      return;
    }

    const newQ: Question = {
      id: `q_${Date.now()}`,
      question: newQuestionText,
      options: [...newOptions],
      correctAnswer: newCorrectAnswer
    };

    setQuizQuestions([...quizQuestions, newQ]);
    setNewQuestionText("");
    setNewOptions(["", "", "", ""]);
    setNewCorrectAnswer(0);
  };

  const handleAnswerSelect = (questionId: string, optionIndex: number) => {
    if (quizSubmitted) return;
    setUserAnswers({ ...userAnswers, [questionId]: optionIndex });
  };

  const submitQuiz = () => {
    let score = 0;
    quizQuestions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswer) {
        score += 1;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);
  };

  const resetQuiz = () => {
    setUserAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  if (!isAuthenticated && pendingApproval) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-lg rounded-3xl border border-amber-500/30 bg-slate-900/95 p-8 shadow-2xl text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <ShieldBan className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-black text-white">حسابك قيد المراجعة</h2>
          <p className="mt-3 text-sm text-slate-400">
            سيتم فتح المنصة فور موافقة مالك المنصة. ستتلقّى تحديثًا تلقائيًا بمجرد أن يتم قبول حسابك.
          </p>
          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-right">
            <p className="text-sm font-bold text-cyan-300">بيانات الحساب</p>
            <p className="mt-2 text-sm text-slate-300">الاسم: {currentUser.name}</p>
            <p className="mt-1 text-sm text-slate-300">اسم المستخدم: @{currentUser.username}</p>
            <p className="mt-1 text-sm text-slate-300">الحالة: في انتظار الموافقة</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-bold text-slate-300"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md rounded-3xl border border-cyan-500/30 bg-slate-900/95 p-6 shadow-2xl">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-extrabold text-cyan-400">مرحبًا بك في منصة WikiPhysX</h2>
            <p className="text-sm text-slate-400 mt-2">سجل دخولك أو أنشئ حسابًا للبدء في رحلتك التعليمية.</p>
          </div>

          <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-1 mb-5">
            <button
              type="button"
              onClick={() => { setAuthMode("login"); setAuthError(""); }}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition ${authMode === "login" ? "bg-cyan-500 text-slate-950" : "text-slate-400"}`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode("register"); setAuthError(""); }}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition ${authMode === "register" ? "bg-cyan-500 text-slate-950" : "text-slate-400"}`}
            >
              إنشاء حساب
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3">
            {authMode === "register" && (
              <>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">الاسم الكامل</label>
                  <input
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                    placeholder="مثال: محمد أحمد"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1">الاسم الثلاثي بالعربي</label>
                  <input
                    type="text"
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                    placeholder="مثال: محمد أحمد علي"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1">البريد الإلكتروني</label>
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
              <label className="text-xs text-slate-300 block mb-1">اسم المستخدم</label>
              <input
                type="text"
                value={authUsername}
                onChange={(e) => setAuthUsername(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                placeholder="username"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1">كلمة المرور</label>
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                placeholder="••••••••"
              />
            </div>

            {authMode === "register" && (
              <div>
                <label className="text-xs text-slate-300 block mb-1">تأكيد كلمة المرور</label>
                <input
                  type="password"
                  value={authConfirmPassword}
                  onChange={(e) => setAuthConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                  placeholder="••••••••"
                />
              </div>
            )}

            {authMode === "register" && (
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
                      <label className="text-[11px] text-slate-300 block mb-1">اسم مالك المنصة</label>
                      <input
                        type="text"
                        value={ownerUsername}
                        onChange={(e) => setOwnerUsername(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-500"
                        placeholder="admin"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">كلمة مرور المالك</label>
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
            )}

            {authError && (
              <p className={`text-xs font-bold ${authError.includes("تم") ? "text-cyan-400" : "text-red-400"}`}>
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
            >
              {authMode === "login" ? "دخول المنصة" : "إنشاء الحساب"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-slate-800"
          >
            <span>G</span>
            المتابعة مع Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans" dir="rtl">
      
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-cyan-400 flex items-center gap-3">
            <span>⚡ منصة الفيزياء التعليمية</span>
            <span className="text-xs bg-cyan-950 text-cyan-400 border border-cyan-800 px-3 py-1 rounded-full font-normal">
              WikiPhysX - لوحة التحكم المباشرة
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">توجيه دقيق للفصول والدروس والمحتوى السحابي.</p>
        </div>

        <div>
          {!isAuthenticated ? (
            <button
              onClick={() => { setAuthMode("login"); setAuthError(""); }}
              className="bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-800/60 px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shadow-lg"
            >
              <span>🔒 دخول/تسجيل المنصة</span>
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-cyan-950/80 border border-cyan-500/40 px-4 py-2 rounded-xl">
              <span className="text-xs text-cyan-300 font-bold">👑 أهلاً بك {currentUser.name}</span>
              <button
                onClick={handleLogout}
                className="bg-red-500/20 hover:bg-red-500/40 text-red-300 border border-red-500/30 text-xs px-2.5 py-1 rounded-lg transition"
              >
                خروج
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto flex flex-col gap-8">
        
        {activeUploadTasks.length > 0 && (
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <span>📊 مركز الرفع الفردي المتزامن</span>
                <span className="text-xs bg-cyan-950 px-2.5 py-0.5 rounded-full border border-cyan-800 text-cyan-400">
                  {activeUploadTasks.filter(t => t.status === "uploading").length} ملفات جاري رفعها الآن
                </span>
              </h3>
              <button
                onClick={() => setActiveUploadTasks([])}
                className="text-xs text-slate-400 hover:text-slate-200 bg-slate-800 px-3 py-1 rounded-lg"
              >
                إخفاء القائمة ✕
              </button>
            </div>

            <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pl-1">
              {activeUploadTasks.map((task) => (
                <div key={task.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-slate-200 truncate max-w-[70%]">📄 {task.fileName}</span>
                    
                    <div className="flex items-center gap-2">
                      {task.status === "uploading" && (
                        <>
                          <span className="text-cyan-400 font-bold">{task.progress}%</span>
                          <button
                            onClick={() => cancelSpecificTask(task)}
                            className="bg-red-500/20 hover:bg-red-500/40 text-red-300 border border-red-500/30 text-[10px] px-2 py-0.5 rounded transition"
                          >
                            إلغاء
                          </button>
                        </>
                      )}
                      {task.status === "completed" && (
                        <span className="text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-0.5 rounded text-[11px]">
                          تم الرفع بنجاح ✓
                        </span>
                      )}
                      {task.status === "cancelled" && (
                        <span className="text-amber-400 font-bold bg-amber-950/40 border border-amber-500/30 px-2.5 py-0.5 rounded text-[11px]">
                          تم الإلغاء ✕
                        </span>
                      )}
                      {task.status === "error" && (
                        <span className="text-red-400 font-bold bg-red-950/40 border border-red-500/30 px-2.5 py-0.5 rounded text-[11px]">
                          فشل الرفع ⚠️
                        </span>
                      )}

                      {(task.status === "completed" || task.status === "cancelled" || task.status === "error") && (
                        <button
                          onClick={() => removeTaskFromList(task.id)}
                          className="text-slate-500 hover:text-slate-300 text-xs px-1"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-150 ${
                        task.status === "completed" 
                          ? "bg-emerald-500" 
                          : task.status === "error" 
                          ? "bg-red-500" 
                          : task.status === "cancelled"
                          ? "bg-amber-500"
                          : "bg-cyan-500"
                      }`}
                      style={{ width: `${task.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <section className="rounded-3xl border border-amber-500/30 bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 p-6 shadow-2xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <BookOpen className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-amber-400">كتب وأدلة المعلم العامة</h2>
                <p className="mt-1 text-xs text-slate-400">المراجع السحابية العامة المتاحة لكل الطلاب مع زر تنزيل مباشر في كل بطاقة.</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-amber-500/20 bg-slate-950/60 px-3 py-2 text-xs text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{teacherBooks.length} كتاب متاح</span>
            </div>

            {currentUser.role === "teacher" && (
              <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
                <input
                  type="text"
                  placeholder="عنوان الكتاب (اختياري)..."
                  value={fileTitleInput}
                  onChange={(e) => setFileTitleInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 outline-none focus:border-amber-500 sm:w-48"
                />
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg transition hover:bg-amber-400 sm:w-auto">
                  <UploadCloud className="h-4 w-4" />
                  <span>رفع كتب متعددة</span>
                  <input type="file" accept=".pdf" multiple className="hidden" onChange={handleTeacherBookUpload} />
                </label>
              </div>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-amber-900/30 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {teacherBooks.length === 0 ? (
              <p className="col-span-full py-6 text-center text-xs text-slate-500">لا توجد كتب مرفوعة سحابياً حالياً.</p>
            ) : (
              teacherBooks.map((book) => renderCloudFileCard(book, "border-amber-500/30 bg-amber-500/10 text-amber-300", <BookOpen className="h-3.5 w-3.5" />, "كتاب", "ملف مرجعي عام"))
            )}
          </div>
        </section>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">اختر الفصل الدراسي (الباب):</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Object.keys(chaptersData).map((chKey) => (
              <button
                key={chKey}
                onClick={() => handleSelectChapterDirectly(chKey)}
                className={`p-3 rounded-xl text-right transition-all border flex flex-col gap-1 cursor-pointer ${activeChapter === chKey ? "bg-cyan-950/60 border-cyan-500 text-cyan-300 shadow-md ring-2 ring-cyan-500/20" : "bg-slate-950/40 border-slate-800 text-slate-300 hover:border-slate-700"}`}
              >
                <span className="text-[10px] text-slate-400">الفصل الدراسي</span>
                <span className="font-bold text-xs truncate">{chaptersData[chKey].name}</span>
                <span className="text-[10px] text-cyan-400 mt-1 underline">انتقال وعرض الدروس ↗</span>
              </button>
            ))}
          </div>
        </div>

        <div id="lessons-control-section" className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-4 flex flex-col gap-3 scroll-mt-6 shadow-lg">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              الدروس التابعة لـ: <span className="text-amber-300">{chaptersData[activeChapter]?.name}</span>
            </label>
            <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2.5 py-0.5 rounded border border-cyan-800">تم اختيار الفصل بنجاح</span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {chaptersData[activeChapter]?.lessons.map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => { setSelectedLesson(lesson.id); resetQuiz(); }}
                className={`p-3 rounded-xl text-right transition-all border flex items-center justify-between cursor-pointer ${activeLesson === lesson.id ? "bg-cyan-900/50 border-cyan-400 text-cyan-200 shadow" : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700"}`}
              >
                <span className="text-xs font-bold truncate">{lesson.name}</span>
                <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300 shrink-0">عرض</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <button
            onClick={() => setActiveTab("files")}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === "files" ? "bg-cyan-500 text-slate-950 shadow-lg" : "bg-slate-900 text-slate-400 hover:bg-slate-800"}`}
          >
            📂 ملفات السحابة للدرس
          </button>
          <button
            onClick={() => setActiveTab("quiz")}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === "quiz" ? "bg-purple-500 text-slate-950 shadow-lg" : "bg-slate-900 text-slate-400 hover:bg-slate-800"}`}
          >
            📝 الاختبار التفاعلي للدرس
          </button>
          {currentUser.isOwner && (
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 ${activeTab === "admin" ? "bg-amber-500 text-slate-950 shadow-lg" : "bg-slate-900 text-slate-400 hover:bg-slate-800"}`}
            >
              <Users className="h-4 w-4" />
              إدارة المستخدمين
            </button>
          )}
        </div>

        {currentUser.isOwner && currentUser.isOwner && activeTab === "admin" ? (
          <div className="w-full">
            <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 p-8 shadow-2xl">
              <div className="flex items-center gap-4 mb-8">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                  <Users className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-amber-400">🛡️ لوحة إدارة المنصة</h2>
                  <p className="text-sm text-slate-400 mt-1">إدارة حسابات المستخدمين والموافقة والحظر والحذف</p>
                </div>
              </div>

              {allUsers.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <p className="text-sm">لا توجد حسابات مستخدمين بعد</p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {[
                    { key: "pending", title: "طلبات انتظار الموافقة", users: allUsers.filter((u) => u.status === "pending") },
                    { key: "approved", title: "الحسابات المفعلّة", users: allUsers.filter((u) => u.status === "approved") },
                    { key: "rejected", title: "الحسابات المحظورة", users: allUsers.filter((u) => u.status === "rejected") },
                  ].map((group) => (
                    <div key={group.key} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-200">{group.title}</h3>
                        <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-400">
                          {group.users.length}
                        </span>
                      </div>
                      {group.users.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-sm text-slate-500">
                          لا توجد عناصر في هذا القسم حالياً.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3">
                          {group.users.map((user) => (
                            <div
                              key={user.id}
                              className={`rounded-2xl border p-4 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                                user.status === "approved"
                                  ? "border-emerald-500/30 bg-emerald-950/20"
                                  : user.status === "rejected"
                                  ? "border-red-500/30 bg-red-950/20"
                                  : "border-amber-500/30 bg-amber-950/20"
                              }`}
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <div className="h-10 w-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold text-sm">
                                    {user.fullNameArabic.charAt(0) || user.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-bold text-slate-200 text-sm">{user.name}</p>
                                    <p className="text-xs text-slate-400">@{user.username}</p>
                                  </div>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-3 text-xs">
                                  <span className="px-2.5 py-1 rounded-full border border-slate-700 bg-slate-950 text-slate-300">
                                    {user.role === "teacher" ? "👨‍🏫 معلم" : "👨‍🎓 طالب"}
                                  </span>
                                  <span className="px-2.5 py-1 rounded-full border border-slate-700 bg-slate-950 text-slate-300">
                                    {user.email}
                                  </span>
                                  <span className={`px-2.5 py-1 rounded-full border font-bold ${
                                    user.status === "approved"
                                      ? "border-emerald-500 bg-emerald-950 text-emerald-300"
                                      : user.status === "rejected"
                                      ? "border-red-500 bg-red-950 text-red-300"
                                      : "border-amber-500 bg-amber-950 text-amber-300"
                                  }`}>
                                    {user.status === "approved" ? "✓ موافق عليه" : user.status === "rejected" ? "✕ محظور" : "⏳ في الانتظار"}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                                {user.status === "pending" && (
                                  <button
                                    onClick={() => handleApproveUser(user.id)}
                                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-500/20 hover:bg-emerald-500/40 border border-emerald-500/50 text-emerald-300 font-bold px-4 py-2.5 rounded-xl text-xs transition"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                    موافقة
                                  </button>
                                )}

                                <button
                                  onClick={() => handleBlockUser(user.id)}
                                  className={`flex-1 sm:flex-none flex items-center justify-center gap-2 font-bold px-4 py-2.5 rounded-xl text-xs transition ${
                                    user.status === "rejected"
                                      ? "bg-amber-500/20 hover:bg-amber-500/40 border border-amber-500/50 text-amber-300"
                                      : "bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-300"
                                  }`}
                                >
                                  <ShieldBan className="h-4 w-4" />
                                  {user.status === "rejected" ? "فك الحظر" : "حظر"}
                                </button>

                                <button
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-300 font-bold px-4 py-2.5 rounded-xl text-xs transition"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  حذف
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center">
                <p className="text-2xl font-bold text-cyan-400">{allUsers.length}</p>
                <p className="text-xs text-slate-400 mt-1">إجمالي المستخدمين</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center">
                <p className="text-2xl font-bold text-emerald-400">{allUsers.filter(u => u.status === "approved").length}</p>
                <p className="text-xs text-slate-400 mt-1">موافق عليهم</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center">
                <p className="text-2xl font-bold text-amber-400">{allUsers.filter(u => u.status === "pending").length}</p>
                <p className="text-xs text-slate-400 mt-1">في الانتظار</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center">
                <p className="text-2xl font-bold text-red-400">{allUsers.filter(u => u.status === "rejected").length}</p>
                <p className="text-xs text-slate-400 mt-1">محظور</p>
              </div>
            </div>
          </div>
        ) : activeTab === "files" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* قسم الفيديوهات */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="font-bold text-sm text-cyan-400">🎬 فيديوهات الدرس</h2>
                <span className="text-xs bg-slate-950 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-800">{files[`${activeLesson}-video`]?.length || 0}</span>
              </div>
              
              {currentUser.role === "teacher" && (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-center transition hover:border-cyan-500 hover:bg-slate-950">
                  <div className="rounded-full border border-cyan-500/30 bg-cyan-500/10 p-2 text-cyan-400">
                    <UploadCloud className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold text-slate-200">رفع عدة فيديوهات معاً</span>
                  <span className="text-[11px] text-slate-400">يمكنك رفع أكثر من ملف في دفعة واحدة</span>
                  <input type="file" accept="video/*" multiple className="hidden" onChange={(e) => handleFileUpload("video", e)} />
                </label>
              )}

              <div className="flex flex-col gap-2.5 max-h-[240px] overflow-y-auto pl-1">
                {!files[`${activeLesson}-video`] || files[`${activeLesson}-video`].length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">لا توجد فيديوهات سحابية لهذا الدرس.</p>
                ) : (
                  files[`${activeLesson}-video`].map((file) => renderCloudFileCard(file, "border-cyan-500/30 bg-cyan-500/10 text-cyan-300", <Video className="h-3.5 w-3.5" />, "فيديو", "ملف مرئي للدرس"))
                )}
              </div>
            </div>

            {/* قسم الصور */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="font-bold text-sm text-purple-400">🖼️ صور ومخططات الدرس</h2>
                <span className="text-xs bg-slate-950 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-800">{files[`${activeLesson}-image`]?.length || 0}</span>
              </div>

              {currentUser.role === "teacher" && (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-center transition hover:border-purple-500 hover:bg-slate-950">
                  <div className="rounded-full border border-purple-500/30 bg-purple-500/10 p-2 text-purple-400">
                    <UploadCloud className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold text-slate-200">رفع عدة صور ومخططات</span>
                  <span className="text-[11px] text-slate-400">أضف صورًا أو مخططات للدرس دفعة واحدة</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFileUpload("image", e)} />
                </label>
              )}

              <div className="flex flex-col gap-2.5 max-h-[240px] overflow-y-auto pl-1">
                {!files[`${activeLesson}-image`] || files[`${activeLesson}-image`].length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">لا توجد صور أو مخططات مرفوعة.</p>
                ) : (
                  files[`${activeLesson}-image`].map((file) => renderCloudFileCard(file, "border-purple-500/30 bg-purple-500/10 text-purple-300", <ImageIcon className="h-3.5 w-3.5" />, "صورة", "ملف بصري للدرس"))
                )}
              </div>
            </div>

            {/* قسم ملفات الـ PDF والشروحات */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="font-bold text-sm text-emerald-400">📄 ملفات وملخصات PDF للدرس</h2>
                <span className="text-xs bg-slate-950 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-800">{files[`${activeLesson}-pdf`]?.length || 0}</span>
              </div>

              {currentUser.role === "teacher" && (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-center transition hover:border-emerald-500 hover:bg-slate-950">
                  <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 p-2 text-emerald-400">
                    <UploadCloud className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold text-slate-200">رفع عدة ملفات PDF</span>
                  <span className="text-[11px] text-slate-400">أضف ملخصات أو شروحات بصيغة PDF دفعة واحدة</span>
                  <input type="file" accept=".pdf" multiple className="hidden" onChange={(e) => handleFileUpload("pdf", e)} />
                </label>
              )}

              <div className="flex flex-col gap-2.5 max-h-[240px] overflow-y-auto pl-1">
                {!files[`${activeLesson}-pdf`] || files[`${activeLesson}-pdf`].length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">لا توجد ملفات PDF لهذا الدرس.</p>
                ) : (
                  files[`${activeLesson}-pdf`].map((file) => renderCloudFileCard(file, "border-emerald-500/30 bg-emerald-500/10 text-emerald-300", <FileText className="h-3.5 w-3.5" />, "PDF", "ملف تعليمي قابل للتنزيل"))
                )}
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-purple-400">📝 الاختبار التفاعلي للدرس الحالي</h2>
                <p className="text-xs text-slate-400 mt-1">قم بالإجابة على الأسئلة واختبر مدى استيعابك للمفاهيم الفيزيائية.</p>
              </div>
              {quizSubmitted && (
                <div className="bg-purple-950/80 border border-purple-500/50 px-4 py-2 rounded-xl text-xs text-purple-300 font-bold">
                  نتيجة الاختبار: {quizScore} من {quizQuestions.length}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-6">
              {quizQuestions.map((q, idx) => (
                <div key={q.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
                  <p className="text-xs font-bold text-slate-200">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = userAnswers[q.id] === optIdx;
                      const isCorrect = q.correctAnswer === optIdx;
                      let btnStyle = "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700";

                      if (isSelected) {
                        btnStyle = "bg-cyan-950/60 border-cyan-500 text-cyan-300 font-bold";
                      }
                      if (quizSubmitted) {
                        if (isCorrect) {
                          btnStyle = "bg-emerald-950/60 border-emerald-500 text-emerald-300 font-bold";
                        } else if (isSelected && !isCorrect) {
                          btnStyle = "bg-red-950/60 border-red-500 text-red-300 font-bold";
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleAnswerSelect(q.id, optIdx)}
                          disabled={quizSubmitted}
                          className={`p-3 rounded-xl border text-right text-xs transition cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              {!quizSubmitted ? (
                <button
                  onClick={submitQuiz}
                  className="bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg transition cursor-pointer"
                >
                  إرسال وتصحيح الإجابات 🎯
                </button>
              ) : (
                <button
                  onClick={resetQuiz}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-6 py-2.5 rounded-xl text-xs transition cursor-pointer"
                >
                  إعادة المحاولة 🔄
                </button>
              )}
            </div>

            {currentUser.role === "teacher" && (
              <form onSubmit={handleAddQuestion} className="bg-slate-950 border border-cyan-500/30 rounded-xl p-4 flex flex-col gap-4 mt-6">
                <h3 className="text-xs font-bold text-cyan-400">➕ إضافة سؤال جديد للاختبار (خاص بالمعلم)</h3>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">نص السؤال:</label>
                  <input
                    type="text"
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    placeholder="اكتب السؤال هنا..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {newOptions.map((opt, oIdx) => (
                    <div key={oIdx}>
                      <label className="text-[10px] text-slate-400 block mb-1">الخيار {oIdx + 1}:</label>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const updated = [...newOptions];
                          updated[oIdx] = e.target.value;
                          setNewOptions(updated);
                        }}
                        placeholder={`الخيار ${oIdx + 1}`}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">رقم الإجابة الصحيحة (من 1 إلى 4):</label>
                  <select
                    value={newCorrectAnswer}
                    onChange={(e) => setNewCorrectAnswer(Number(e.target.value))}
                    className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                  >
                    <option value={0}>الخيار الأول</option>
                    <option value={1}>الخيار الثاني</option>
                    <option value={2}>الخيار الثالث</option>
                    <option value={3}>الخيار الرابع</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-5 py.5 rounded-xl text-xs shadow transition self-end cursor-pointer"
                >
                  حفظ وإضافة السؤال 📌
                </button>
              </form>
            )}
          </div>
        )}

      </main>
    </div>
  );
}

export default function ProfessionalDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-cyan-400 flex items-center justify-center font-bold">جاري تحميل لوحة التحكم...</div>}>
      <DashboardContent />
    </Suspense>
  );
}