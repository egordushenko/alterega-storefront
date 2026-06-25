"use client";

import { useLocale } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { createPortal } from "react-dom";

import { cx } from "./buttonStyles";
import useModalA11y from "../../lib/hooks/useModalA11y";
import { getTerminalModalMotion } from "../../lib/motion/modalTerminal";
import {
  getSupportAttachmentError,
  getSupportSubmitError,
  type SupportMessageKey,
  RETRY_STATUS_KEY,
  SUCCESS_STATUS_KEY
} from "../../lib/supportModalUtils";

type SupportModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const MAX_MESSAGE_LENGTH = 1000;
const MIN_MESSAGE_LENGTH = 15;
const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;

const SUPPORT_COPY = {
  ru: {
    closeAria: "Закрыть окно поддержки",
    title: "SUPPORT",
    ticketSystem: "// TICKET SYSTEM",
    topicLabel: "ТЕМА",
    messageLabel: "СООБЩЕНИЕ",
    contactsLabel: "КОНТАКТЫ",
    sendTicket: "ОТПРАВИТЬ ТИКЕТ",
    topicPlaceholder: "Кратко опишите проблему",
    messagePlaceholder: "Подробно опишите ситуацию...",
    remainingLabel: (count: number) => `${count} осталось`,
    contactsPlaceholder: "Ваш Email или Telegram",
    attachMediaTitle: "ПРИКРЕПИТЬ МЕДИА",
    fileLabel: "ФАЙЛ",
    messages: {
      retryLater: "Не удалось отправить сообщение. Попробуйте позже",
      messageSent: "ГОТОВО: СООБЩЕНИЕ ОТПРАВЛЕНО",
      messageTooLong: "Сообщение превышает 1000 символов",
      messageTooShort: "Сообщение должно содержать не менее 15 символов",
      emptyMessage: "Заполните тему и сообщение (мин 15 символов)",
      attachmentTooLarge: "Файл слишком большой (макс 20MB)"
    }
  },
  en: {
    closeAria: "Close support modal",
    title: "SUPPORT",
    ticketSystem: "// TICKET SYSTEM",
    topicLabel: "TOPIC",
    messageLabel: "MESSAGE",
    contactsLabel: "CONTACTS",
    sendTicket: "SEND TICKET",
    topicPlaceholder: "Describe the issue briefly",
    messagePlaceholder: "Describe the situation in detail...",
    remainingLabel: (count: number) => `${count} left`,
    contactsPlaceholder: "Your email or Telegram",
    attachMediaTitle: "ATTACH MEDIA",
    fileLabel: "FILE",
    messages: {
      retryLater: "Could not send the message. Please try again later",
      messageSent: "DONE: MESSAGE SENT",
      messageTooLong: "Message exceeds 1000 characters",
      messageTooShort: "Message must be at least 15 characters long",
      emptyMessage: "Enter a topic and message (min 15 characters)",
      attachmentTooLarge: "File is too large (max 20MB)"
    }
  },
  de: {
    closeAria: "Support-Fenster schließen",
    title: "SUPPORT",
    ticketSystem: "// TICKET SYSTEM",
    topicLabel: "THEMA",
    messageLabel: "NACHRICHT",
    contactsLabel: "KONTAKTE",
    sendTicket: "TICKET SENDEN",
    topicPlaceholder: "Beschreiben Sie das Problem kurz",
    messagePlaceholder: "Beschreiben Sie die Situation ausführlich...",
    remainingLabel: (count: number) => `${count} übrig`,
    contactsPlaceholder: "Ihre E-Mail oder Ihr Telegram",
    attachMediaTitle: "MEDIEN ANHÄNGEN",
    fileLabel: "DATEI",
    messages: {
      retryLater: "Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut",
      messageSent: "FERTIG: NACHRICHT GESENDET",
      messageTooLong: "Die Nachricht überschreitet 1000 Zeichen",
      messageTooShort: "Die Nachricht muss mindestens 15 Zeichen lang sein",
      emptyMessage: "Geben Sie ein Thema und eine Nachricht ein (mindestens 15 Zeichen)",
      attachmentTooLarge: "Die Datei ist zu groß (max. 20 MB)"
    }
  }
} as const;

export default function SupportModal({ isOpen, onClose }: SupportModalProps) {
  const titleId = useId();
  const reduceMotion = useReducedMotion() ?? false;
  const locale = useLocale();
  const copy =
    locale === "de" ? SUPPORT_COPY.de : locale === "en" ? SUPPORT_COPY.en : SUPPORT_COPY.ru;

  const [mounted, setMounted] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [company, setCompany] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resolveMessage = (key: SupportMessageKey) => copy.messages[key];
  const resetStatus = () => {
    setStatus("idle");
    setStatusMessage("");
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    resetStatus();
  }, [isOpen]);

  useModalA11y({
    isOpen,
    onClose,
    panelRef,
    closeButtonRef,
    openerRef
  });

  if (!mounted) {
    return null;
  }

  const trimmedMessage = message.trim();
  const isValid =
    subject.trim().length > 0 && trimmedMessage.length >= MIN_MESSAGE_LENGTH;
  const remainingChars = Math.max(0, MAX_MESSAGE_LENGTH - message.length);
  const isOverLimit = message.length > MAX_MESSAGE_LENGTH;
  const isDisabled = !isValid || isOverLimit || isSubmitting;

  const handleSubmit = async () => {
    const submitError = getSupportSubmitError({
      isSubmitting,
      isOverLimit,
      trimmedMessage,
      isValid,
      minMessageLength: MIN_MESSAGE_LENGTH
    });

    if (submitError) {
      setStatus("error");
      setStatusMessage(resolveMessage(submitError));
      return;
    }

    setIsSubmitting(true);
    resetStatus();

    window.setTimeout(() => {
      setStatus("success");
      setStatusMessage(resolveMessage(SUCCESS_STATUS_KEY));
      setIsSubmitting(false);
    }, 250);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setAttachmentName("");
      return;
    }

    const attachmentError = getSupportAttachmentError(file.size, MAX_ATTACHMENT_BYTES);
    if (attachmentError) {
      setStatus("error");
      setStatusMessage(resolveMessage(attachmentError));
      setAttachmentName("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    setAttachmentName(file.name);
  };

  const statusClasses =
    status === "error"
      ? "border-t border-x border-b border-t-white/20 border-x-[#501620]/60 border-b-black/80 bg-[linear-gradient(180deg,rgba(80,22,32,0.26),rgba(13,15,16,0.86))] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_18px_rgba(80,22,32,0.22)]"
      : "border-t border-x border-b border-t-white/20 border-x-[#3A9F7A]/55 border-b-black/80 bg-[linear-gradient(180deg,rgba(58,159,122,0.18),rgba(13,15,16,0.86))] text-white/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_18px_rgba(58,159,122,0.18)]";

  const overlayClass = cx(
    "fixed inset-0 z-[90] flex items-center justify-center px-5 py-8 backdrop-blur-xl",
    "bg-[#15191B]/50",
    "bg-[radial-gradient(circle_at_50%_16%,rgba(99,236,227,0.05),transparent_54%),radial-gradient(circle_at_22%_84%,rgba(255,255,255,0.02),transparent_64%)]",
    "before:pointer-events-none before:absolute before:inset-0 before:bg-black/25 before:content-['']",
    "transition-opacity duration-350 ease-[cubic-bezier(0.1,0.7,0.2,1)] motion-reduce:transition-none"
  );

  const panelClass = cx(
    "relative w-full max-w-[640px] max-h-[90vh] overflow-y-auto no-scrollbar",
    "rounded-[18px] sm:rounded-[24px]",
    "border-t border-x border-b border-t-white/30 border-x-white/10 border-b-black/80",
    "bg-[linear-gradient(180deg,rgba(27,33,36,0.92)_0%,rgba(20,24,27,0.94)_55%,rgba(13,15,16,0.96)_100%)]",
    "shadow-[0_30px_90px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(0,0,0,0.7)]",
    "p-6 md:p-7 lg:p-8 text-[#F2F2F2]",
    "transition-transform duration-420 ease-[cubic-bezier(0.1,0.7,0.2,1)] motion-reduce:transition-none motion-reduce:transform-none"
  );

  const terminalMotion = getTerminalModalMotion(reduceMotion);

  return createPortal(
    <AnimatePresence initial={false} mode="wait">
      {isOpen && (
        <m.div
          key="support-modal"
          variants={terminalMotion.overlayVariants}
          initial="hidden"
          animate="show"
          exit="hidden"
          transition={terminalMotion.overlayTransition}
          className={overlayClass}
          onClick={onClose}
        >
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            variants={terminalMotion.panelVariants}
            initial="hidden"
            animate="show"
            exit="hidden"
            transition={terminalMotion.panelTransition}
            style={{ "--modal-radius": "clamp(18px, 3vw, 24px)" } as Record<string, string>}
            onClick={(event) => event.stopPropagation()}
            className={panelClass}
          >
            <m.div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 right-6 top-[22%] z-20 h-px bg-[linear-gradient(90deg,transparent,rgba(99,236,227,0.7),transparent)] opacity-70"
              variants={terminalMotion.scanlineVariants}
              initial="hidden"
              animate="show"
              exit="hidden"
              transition={terminalMotion.scanlineTransition}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[18px] sm:rounded-[24px]"
            >
              <div className="absolute inset-0 rounded-[18px] sm:rounded-[24px] bg-[image:var(--noise-image)] opacity-[0.035] mix-blend-soft-light" />
              <div className="absolute inset-0 rounded-[18px] sm:rounded-[24px] bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.05),transparent_46%),radial-gradient(circle_at_70%_24%,rgba(56,169,161,0.035),transparent_58%)] opacity-80" />
              <div className="absolute left-0 right-0 top-[22%] h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.16),transparent)]" />
              <div className="absolute inset-0 rounded-[18px] sm:rounded-[24px] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]" />
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              aria-label={copy.closeAria}
              onClick={onClose}
              className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border-t border-x border-b border-t-white/26 border-x-white/10 border-b-black/80 bg-[linear-gradient(180deg,rgba(36,43,47,0.92),rgba(13,15,16,0.92))] text-white/72 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition duration-200 md:hover:-translate-y-[1px] md:hover:border-x-[#38A9A1]/45 md:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/20 motion-reduce:transition-none motion-reduce:transform-none"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="M6 6l12 12" />
              </svg>
            </button>

            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <h3
                  id={titleId}
                  className="text-2xl font-semibold uppercase tracking-[0.18em] text-white/95 sm:text-3xl"
                >
                  {copy.title}
                </h3>
                <span className="hidden pr-14 font-mono text-[0.7rem] uppercase tracking-[0.22em] text-[#38A9A1] sm:block">
                  {copy.ticketSystem}
                </span>
              </div>

              <div className="grid gap-6">
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.3em] text-white/75">
                    {copy.topicLabel}
                  </span>
                  <input
                    value={subject}
                    onChange={(event) => {
                      setSubject(event.target.value);
                      resetStatus();
                    }}
                    type="text"
                    placeholder={copy.topicPlaceholder}
                    className="w-full rounded-[14px] border border-white/10 bg-[#0D0F10]/95 px-4 py-2.5 text-sm text-white/90 outline-none transition duration-200 placeholder:text-white/30 focus:border-[#38A9A1]/70 focus:shadow-[0_0_16px_rgba(56,169,161,0.18)] focus-visible:ring-2 focus-visible:ring-[#63ECE3]/18 motion-reduce:transition-none md:py-3 md:text-base"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.3em] text-white/75">
                    {copy.messageLabel}
                  </span>
                  <textarea
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      resetStatus();
                    }}
                    rows={5}
                    placeholder={copy.messagePlaceholder}
                    maxLength={MAX_MESSAGE_LENGTH}
                    className="w-full resize-none rounded-[14px] border border-white/10 bg-[#0D0F10]/95 px-4 py-2.5 text-sm text-white/90 outline-none transition duration-200 placeholder:text-white/30 focus:border-[#38A9A1]/70 focus:shadow-[0_0_16px_rgba(56,169,161,0.16)] focus-visible:ring-2 focus-visible:ring-[#63ECE3]/16 motion-reduce:transition-none md:py-3 md:text-base"
                  />
                  <div className="mt-0.5 flex items-center justify-end text-xs text-white/30">
                    <span className={remainingChars < 100 ? "text-[#501620]/80" : ""}>
                      {copy.remainingLabel(remainingChars)}
                    </span>
                  </div>
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.3em] text-white/75">
                    {copy.contactsLabel}
                  </span>
                  <input
                    value={contact}
                    onChange={(event) => {
                      setContact(event.target.value);
                      resetStatus();
                    }}
                    type="text"
                    placeholder={copy.contactsPlaceholder}
                    className="w-full rounded-[14px] border border-white/10 bg-[#0D0F10]/95 px-4 py-2.5 text-sm text-white/90 outline-none transition duration-200 placeholder:text-white/30 focus:border-[#38A9A1]/70 focus:shadow-[0_0_16px_rgba(56,169,161,0.18)] focus-visible:ring-2 focus-visible:ring-[#63ECE3]/18 motion-reduce:transition-none md:py-3 md:text-base"
                  />
                </label>
              </div>

              <div className="space-y-3">
                {status !== "idle" && (
                  <div
                    className={`w-full rounded-[14px] px-4 py-2 text-center text-[0.62rem] font-semibold uppercase tracking-[0.3em] ${statusClasses}`}
                  >
                    {statusMessage}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <label
                    className="flex items-center gap-2 text-sm font-medium text-white/70 transition duration-200 md:hover:text-white motion-reduce:transition-none"
                    title={copy.attachMediaTitle}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border-t border-x border-b border-t-white/24 border-x-white/10 border-b-black/80 bg-[linear-gradient(180deg,rgba(36,43,47,0.84),rgba(13,15,16,0.92))] text-[#63ECE3] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_18px_rgba(56,169,161,0.16)] transition duration-200 md:hover:-translate-y-[1px] md:hover:border-x-[#38A9A1]/50 md:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_26px_rgba(56,169,161,0.22)] motion-reduce:transition-none motion-reduce:transform-none">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21.44 11.05l-8.49 8.49a5 5 0 01-7.07-7.07l8.49-8.49a3.5 3.5 0 014.95 4.95l-8.49 8.49a2 2 0 01-2.83-2.83l7.78-7.78" />
                      </svg>
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isDisabled}
                    aria-disabled={isDisabled}
                    className={cx(
                      "min-h-[44px] min-w-[200px] rounded-[10px] px-6 py-3 text-xs font-mono font-medium uppercase tracking-widest text-center leading-tight transition duration-200 motion-reduce:transition-none md:min-h-[48px] md:min-w-[260px] md:px-7 md:py-4 md:text-sm",
                      "btn-charge",
                      "border border-[#38A9A1]/75 bg-white/5",
                      "text-white/92 shadow-[inset_0_0_10px_rgba(56,169,161,0.4),inset_0_1px_0_rgba(255,255,255,0.14),0_12px_32px_rgba(0,0,0,0.45)]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/25",
                      isDisabled
                        ? "opacity-70"
                        : "md:hover:-translate-y-[1px] md:hover:border-[#63ECE3]/80 md:hover:bg-white/6 md:hover:text-white md:hover:shadow-[inset_0_0_14px_rgba(56,169,161,0.55),inset_0_1px_0_rgba(255,255,255,0.16),0_16px_36px_rgba(0,0,0,0.5)] motion-reduce:transform-none"
                    )}
                  >
                    {copy.sendTicket}
                  </button>
                </div>

                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  className="absolute -left-[10000px] top-auto h-0 w-0 overflow-hidden"
                />

                {attachmentName && (
                  <p className="text-sm text-white/60">
                    {copy.fileLabel}: {attachmentName}
                  </p>
                )}
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
