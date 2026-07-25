"use client";

import React, { useState, useRef, useEffect } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { Navbar } from "@/components/navbar";
import { Bot, User, Send, Sparkles, RefreshCw, Zap, Paperclip, X } from "lucide-react";

interface Message {
  id: string;
  sender: "ai" | "user";
  text: string;
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "ai",
      text: "مرحباً بك! أنا مساعدك الذكي في المنصة ⚡. أقدر أساعدك في أي سؤال أو مسألة، سواء في الفيزياء أو أي موضوع آخر، وأشرح لك الإجابة بسهولة.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState<{
    name: string;
    type: string;
    dataUrl: string;
    previewUrl?: string;
  } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nextMessageId = useRef(2);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if ((!query.trim() && !selectedAttachment) || isLoading) return;

    const userMsg: Message = {
      id: `${nextMessageId.current}`,
      sender: "user",
      text: query || (selectedAttachment ? `مرفق: ${selectedAttachment.name}` : ""),
    };
    nextMessageId.current += 1;

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query || "حلل هذا المرفق",
          attachment: selectedAttachment,
        }),
      });

      const data = await res.json();

      const aiMsg: Message = {
        id: `${nextMessageId.current}`,
        sender: "ai",
        text: data.reply || "حدث خطأ أثناء معالجة الطلب.",
      };
      nextMessageId.current += 1;

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `${nextMessageId.current}`, sender: "ai", text: "تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً." },
      ]);
      nextMessageId.current += 1;
    } finally {
      setSelectedAttachment(null);
      setIsLoading(false);
    }
  };

  const handleFileSelection = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setSelectedAttachment({
        name: file.name,
        type: file.type,
        dataUrl,
        previewUrl: file.type.startsWith("image/") ? dataUrl : undefined,
      });
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  // دالة تنسيق النص الذكية لعرض القوانين والمعادلات في كروت منفصلة
  const renderFormattedText = (text: string) => {
    const lines = text.split("\n").filter((line) => line.trim() !== "");

    return lines.map((line, idx) => {
      let cleanLine = line.trim();

      // فحص إذا كان السطر عبارة عن قانون أو معادلة رياضية
      const isEquation =
        cleanLine.includes("$$") ||
        cleanLine.includes("=") ||
        cleanLine.includes("\\mathbf") ||
        cleanLine.includes("sum");

      // تنظيف رموز LaTeX وتحويلها لنصوص رياضية واضحة
      cleanLine = cleanLine
        .replace(/\$\$/g, "")
        .replace(/\*\*/g, "")
        .replace(/\\mathbf\{([^}]+)\}/g, "$1")
        .replace(/\\text\{([^}]+)\}/g, "$1")
        .replace(/\\times/g, "×")
        .replace(/\\sum/g, "Σ ")
        .replace(/_\{in\}/g, " in")
        .replace(/_\{out\}/g, " out");

      if (isEquation && !cleanLine.startsWith("•") && !cleanLine.startsWith("-")) {
        return (
          <div
            key={idx}
            className="my-3 p-3.5 rounded-xl bg-slate-950/80 border border-cyan-500/40 text-cyan-300 font-mono text-center font-bold text-sm tracking-wider shadow-lg shadow-cyan-950/20 dir-ltr"
          >
            {cleanLine}
          </div>
        );
      }

      // تنسيق العناوين أو النقاط الرئيسية
      if (line.includes("**") || line.startsWith("#")) {
        return (
          <h3 key={idx} className="text-sm font-bold text-cyan-400 mt-2 mb-1">
            {cleanLine}
          </h3>
        );
      }

      return (
        <p key={idx} className="mb-2 leading-relaxed text-slate-200">
          {cleanLine}
        </p>
      );
    });
  };

  const quickPrompts = [
    "اشرح لي قانون أوم بأسلوب بسيط",
    "ما الفرق بين قانون كيرشوف الأول والثاني؟",
    "احسب المقاومة المكافئة على التوازي",
  ];

  return (
    <AuthGuard>
    <main className="min-h-screen bg-slate-950 text-slate-50 selection:bg-cyan-500 selection:text-slate-950 flex flex-col">
      <Navbar />

      <div className="container mx-auto px-4 pt-28 pb-6 max-w-4xl flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 bg-slate-900/60 p-4 rounded-2xl border border-slate-800 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 flex items-center gap-2">
                الأستاذ الذكي للفيزياء
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/30">
                  نشط الآن
                </span>
              </h1>
              <p className="text-xs text-slate-400">مستعد للإجابة وحل كافة المسائل والتجارب</p>
            </div>
          </div>

          <button
            onClick={() => setMessages([messages[0]])}
            className="p-2 text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-all text-xs flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">محادثة جديدة</span>
          </button>
        </div>

        {/* Chat Messages Box */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-xl min-h-[400px] max-h-[550px]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-sm ${
                  msg.sender === "user"
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    : "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                }`}
              >
                {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] p-4 rounded-2xl text-xs md:text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-amber-500/10 text-slate-100 border border-amber-500/20 rounded-tr-none"
                    : "bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none"
                }`}
              >
                {msg.sender === "ai" ? renderFormattedText(msg.text) : msg.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-xs flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                جاري التفكير وتحليل السؤال الفيزيائي...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 text-xs whitespace-nowrap border border-slate-800 transition-all flex items-center gap-1.5 shrink-0"
            >
              <Zap className="w-3 h-3 text-cyan-400" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>

        {/* Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex flex-col gap-2"
        >
          {selectedAttachment && (
            <div className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-200">
              <span className="truncate">{selectedAttachment.name}</span>
              <button
                type="button"
                onClick={() => setSelectedAttachment(null)}
                className="ml-2 rounded-full p-1 hover:bg-cyan-500/20"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك الفيزيائي هنا أو أرسل صورة أو ملف..."
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3.5 pl-20 pr-4 text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition-all"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute left-11 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <button
              type="submit"
              disabled={(!input.trim() && !selectedAttachment) || isLoading}
              className="absolute left-2 p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold disabled:opacity-40 disabled:hover:bg-cyan-500 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,application/pdf,.doc,.docx,.txt"
            capture="environment"
            className="hidden"
            onChange={handleFileSelection}
          />
        </form>
      </div>
    </main>
    </AuthGuard>
  );
}