import { FormEvent, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpLeft, RotateCcw, Send } from "lucide-react";
import { DEFAULT_SITE_CONFIG } from "../data/siteData";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

const DEFAULT_QUICK_PROMPTS = [
  DEFAULT_SITE_CONFIG.quickPrompt1,
  DEFAULT_SITE_CONFIG.quickPrompt2,
  DEFAULT_SITE_CONFIG.quickPrompt3,
];

interface PersonalAiSectionProps {
  ownerName?: string;
  quickPrompts?: string[];
  externalPrompt?: { id: number; text: string } | null;
}

export default function PersonalAiSection({
  ownerName = DEFAULT_SITE_CONFIG.ownerName,
  quickPrompts = DEFAULT_QUICK_PROMPTS,
  externalPrompt,
}: PersonalAiSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: `مرحباً، أنا المساعد الشخصي لـ ${ownerName}. يمكنك سؤالي عن الخدمات البرمجية أو آلية العمل والتواصل.`,
    },
  ]);

  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const lastHandledPromptId = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const sheetY = useTransform(scrollYProgress, [0, 1], [36, 0]);
  const sheetScale = useTransform(scrollYProgress, [0, 1], [0.97, 1]);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === "welcome"
        ? [
            {
              id: "welcome",
              role: "model",
              text: `مرحباً، أنا المساعد الشخصي لـ ${ownerName}. يمكنك سؤالي عن الخدمات البرمجية أو آلية العمل والتواصل.`,
            },
          ]
        : prev
    );
  }, [ownerName]);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const resetChat = () => {
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "model",
        text: `أهلاً بك من جديد. كيف أساعدك بخصوص خدمات ${ownerName}؟`,
      },
    ]);
  };

  const sendMessage = async (promptText?: string, isRetry = false) => {
    const textToSend = (promptText ?? input).trim();
    if (!textToSend || isStreaming) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);
    if (!promptText) {
      setInput("");
    }

    const assistantMsgId = `model-${Date.now() + 1}`;
    const historySource = isRetry
      ? messages.filter(
          (m, idx) =>
            !(
              idx === messages.length - 1 &&
              m.role === "user" &&
              m.text === textToSend
            )
        )
      : messages;

    const historyPayload = historySource.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    if (isRetry) {
      setMessages((prev) => [
        ...prev,
        { id: assistantMsgId, role: "model", text: "" },
      ]);
    } else {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text: textToSend,
      };
      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: assistantMsgId, role: "model", text: "" },
      ]);
    }

    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.error || "تعذر الاتصال بالمساعد حالياً. يرجى المحاولة لاحقاً."
        );
      }

      if (!response.body) {
        throw new Error("لم يتم استلام استجابة من الخادم.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      const processEvents = (events: string[]) => {
        for (const eventChunk of events) {
          const line = eventChunk
            .split("\n")
            .find((l) => l.startsWith("data: "));
          if (!line) continue;

          const jsonText = line.slice(6);
          const parsed = JSON.parse(jsonText) as {
            text?: string;
            error?: string;
            done?: boolean;
          };

          if (parsed.error) {
            throw new Error(parsed.error);
          }

          if (parsed.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, text: m.text + parsed.text }
                  : m
              )
            );
          }
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        processEvents(events);
      }

      if (buffer.trim()) {
        processEvents([buffer.trim()]);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء توليد الرد.";
      setErrorMsg(message);
      setLastFailedPrompt(textToSend);
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && !m.text))
      );
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (
      externalPrompt &&
      externalPrompt.id !== lastHandledPromptId.current &&
      !isStreaming
    ) {
      lastHandledPromptId.current = externalPrompt.id;
      void sendMessage(externalPrompt.text);
    }
  }, [externalPrompt, isStreaming]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage();
  };

  return (
    <section
      ref={sectionRef}
      id="personal-ai"
      className="overflow-hidden border-t border-[#DCE5F2] bg-[#EEF4FC] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Intro & Prompt Links */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-4"
          >
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#1D56FF]">
                مساعد {ownerName}
              </p>
              <h2 className="mt-2 font-display text-balance text-2xl font-bold text-[#06122B] sm:text-[1.75rem]">
                استفسار سريع قبل التواصل
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5F82]">
                اكتب سؤالك هنا ليجيبك مساعدي فوراً حول تفاصيل الخدمات أو طريقة
                البدء في مشروعك.
              </p>

              <div className="mt-6 border-t border-[#D4E0F2] pt-4">
                <div className="text-xs font-medium text-[#5B6E91]">
                  أسئلة شائعة
                </div>
                <div className="mt-2.5 flex flex-col items-start gap-2">
                  {quickPrompts.filter((p) => p.trim()).map((prompt, idx) => (
                    <button
                      key={`${idx}-${prompt}`}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => void sendMessage(prompt)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-right text-sm font-medium text-[#06122B] transition-colors hover:text-[#1D56FF] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56FF] rounded"
                    >
                      <span>{prompt}</span>
                      <ArrowUpLeft
                        className="h-3.5 w-3.5 text-[#1D56FF]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 lg:mt-0">
              <button
                type="button"
                onClick={resetChat}
                className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-[#4B5F82] transition-colors hover:text-[#06122B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56FF] rounded"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>بدء محادثة جديدة</span>
              </button>
            </div>
          </motion.div>

          {/* Crisp Elevated Chat Sheet with Scroll Depth */}
          <motion.div
            style={{ y: sheetY, scale: sheetScale }}
            className="flex h-[360px] flex-col overflow-hidden rounded-xl border border-[#CEDBF0] bg-white shadow-[0_16px_40px_-18px_rgba(6,18,43,0.14)] lg:col-span-8"
          >
            <div className="flex items-center justify-between border-b border-[#EAF0FA] bg-[#FAFBFD] px-5 py-3">
              <span className="font-display text-xs font-bold text-[#06122B]">
                المساعد الشخصي · {ownerName}
              </span>
              <span className="text-[11px] font-medium text-[#5B6E91]">
                رد فوري مباشر
              </span>
            </div>

            <div
              ref={messagesContainerRef}
              className="flex-1 space-y-4 overflow-y-auto p-5"
              aria-live="polite"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-start" : "items-end"
                  }`}
                >
                  <span className="mb-1 text-[11px] font-medium text-[#6B7D9E]">
                    {msg.role === "user" ? "أنت" : ownerName}
                  </span>
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-tr-sm bg-[#1D56FF] text-white"
                        : "rounded-tl-sm border border-[#E4ECF7] bg-[#F5F8FE] text-[#06122B]"
                    }`}
                  >
                    {msg.text || (isStreaming ? "يكتب الآن..." : "")}
                  </div>
                </div>
              ))}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
                >
                  <span>{errorMsg}</span>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      disabled={isStreaming}
                      onClick={() => void sendMessage(lastFailedPrompt, true)}
                      className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
                    >
                      إعادة المحاولة
                    </button>
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="border-t border-[#E4ECF7] bg-[#FAFBFD] p-3"
            >
              <div className="flex items-center gap-2.5">
                <label htmlFor="ai-chat-input" className="sr-only">
                  اكتب سؤالك للمساعد الشخصي
                </label>
                <input
                  id="ai-chat-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isStreaming}
                  placeholder={`اكتب سؤالك لـ ${ownerName}...`}
                  className="min-h-[44px] flex-1 rounded-lg border border-[#D4DFEF] bg-white px-3.5 py-2 text-sm text-[#06122B] placeholder-[#7C8EAD] focus:border-[#1D56FF] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isStreaming || !input.trim()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#06122B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D56FF] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56FF]"
                >
                  <span>{isStreaming ? "يرد..." : "إرسال"}</span>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
