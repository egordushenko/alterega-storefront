import { useState } from "react";
import { createPortal } from "react-dom";

import type { ResolvedProductDownloadAction } from "../../../lib/productModalDownloads";
import { cx } from "../buttonStyles";

type ProductModalDownloadsProps = {
  downloadActions: ResolvedProductDownloadAction[];
  compact: boolean;
  title?: string | null;
  featured?: boolean;
  productId?: string;
};

const warningPhraseByLocale = [
  "Windows может показать предупреждение",
  "Windows may warn",
  "Windows kann vor einem nicht signierten Plugin warnen"
];

function renderDownloadDescription(description: string) {
  const warningPhrase = warningPhraseByLocale.find((phrase) => description.includes(phrase));
  if (!warningPhrase) {
    return description;
  }

  const [before, after] = description.split(warningPhrase);
  return (
    <>
      {before}
      <span className="font-medium text-[#D77A8D]/92">{warningPhrase}</span>
      {after}
    </>
  );
}

export default function ProductModalDownloads({
  downloadActions,
  compact,
  title,
  featured = false,
  productId
}: ProductModalDownloadsProps) {
  const [expandedVerificationKey, setExpandedVerificationKey] = useState<string | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  const [activeHost, setActiveHost] = useState<"premiere" | "aftereffects">("premiere");

  const isAegasync = productId === "aegasync";

  const effectiveActions = downloadActions;

  if (effectiveActions.length === 0) {
    return null;
  }

  return (
    <div
      className={cx(
        "flex w-full flex-col items-stretch",
        featured ? "mt-3 gap-3" : compact ? "mt-3 gap-2.5" : "mt-5 gap-3"
      )}
    >
      {title ? (
        featured ? (
          <div className="flex items-center gap-3 px-1" aria-label={title}>
            <span className="h-px flex-1 bg-[linear-gradient(90deg,transparent,rgba(99,236,227,0.32))]" />
            <span className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.28em] text-[#8EF1EB]/82">
              {title}
            </span>
            <span className="h-px flex-1 bg-[linear-gradient(90deg,rgba(99,236,227,0.32),transparent)]" />
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="inline-flex items-center justify-center rounded-[8px] border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[0.58rem] font-bold uppercase tracking-[0.2em] text-[#BFFAF6]">
              {title}
            </span>
          </div>
        )
      ) : null}
      {isAegasync ? (
        <div className="w-full animate-[fadeIn_0.3s_ease-out]" aria-label="Выбор хоста для загрузки">
          <div className="flex rounded-[12px] border border-white/10 bg-black/45 p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] w-full">
            <button
              type="button"
              onClick={() => setActiveHost("premiere")}
              className={cx(
                "flex-1 rounded-[10px] py-2 text-[0.65rem] font-mono font-semibold uppercase tracking-[0.16em] transition duration-200 text-center cursor-pointer",
                activeHost === "premiere"
                  ? "bg-[#38A9A1]/20 text-[#63ECE3] border border-[#63ECE3]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] font-black"
                  : "text-white/55 hover:text-white/80"
              )}
            >
              Premiere Pro
            </button>
            <button
              type="button"
              onClick={() => setActiveHost("aftereffects")}
              className={cx(
                "flex-1 rounded-[10px] py-2 text-[0.65rem] font-mono font-semibold uppercase tracking-[0.16em] transition duration-200 text-center cursor-pointer",
                activeHost === "aftereffects"
                  ? "bg-[#38A9A1]/20 text-[#63ECE3] border border-[#63ECE3]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] font-black"
                  : "text-white/55 hover:text-white/80"
              )}
            >
              After Effects
            </button>
          </div>
        </div>
      ) : null}
      <div
        className={cx(
          "relative overflow-hidden rounded-[10px] grid w-full gap-2",
          effectiveActions.length > 1
            ? featured
              ? "grid-cols-1"
              : "mx-auto max-w-[280px] grid-cols-2"
            : "max-w-[260px] grid-cols-1"
        )}
      >
        {isAegasync ? (
          <div className="downloads-flash-rail" key={activeHost} />
        ) : null}
        {effectiveActions.map((action, index) => {
          const actionKey = `${action.url}-${action.badge ?? "default"}`;
          const hasVerification = Boolean(action.verificationUrl && action.verificationLabel);
          const isVerificationExpanded = expandedVerificationKey === actionKey;
          const cardClassName = cx(
              "inline-flex min-w-0 items-center justify-center gap-2 rounded-[10px] border border-white/20 bg-transparent px-3 text-[0.64rem] font-mono font-medium uppercase tracking-[0.18em] text-white/70",
              featured
                ? "min-h-[92px] flex-col items-start justify-start px-4 py-3.5 text-left"
                : compact ? "py-2.5" : "py-3",
              "shadow-[0_10px_28px_rgba(0,0,0,0.32)] transition duration-200 motion-reduce:transition-none",
              featured
                ? "bg-[linear-gradient(180deg,rgba(24,32,35,0.88),rgba(10,13,15,0.96))] md:hover:border-[#63ECE3]/38 md:hover:bg-white/[0.055] md:hover:text-white"
                : "md:hover:bg-white/5 md:hover:border-white/30 md:hover:text-white/85",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63ECE3]/18"
          );

          const contentNode = (
            <>
              <span className="flex w-full min-w-0 items-center justify-center gap-2">
                <span className={cx("truncate", featured && "text-[0.68rem] text-white/90")}>
                  {action.label}
                </span>
                {action.badge ? (
                  <span
                    aria-hidden="true"
                    className={cx(
                      "inline-flex h-5 shrink-0 items-center justify-center rounded-[4px] border border-[#38A9A1]/45 bg-[linear-gradient(180deg,rgba(23,31,35,0.95),rgba(11,15,17,0.95))] text-[#63ECE3] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_10px_rgba(56,169,161,0.18)]",
                      action.badge.toLowerCase() === "windows"
                        ? "w-5"
                        : action.badge.length > 3
                          ? "px-1.5 text-[0.5rem] font-mono font-semibold normal-case tracking-[0.04em]"
                          : "px-1.5 text-[0.58rem] font-mono font-semibold normal-case tracking-[0.04em]"
                    )}
                  >
                    {action.badge.toLowerCase() === "windows" ? (
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                        <path d="M1.5 2.5h6v5h-6zM8.5 2.5h6v5h-6zM1.5 8.5h6v5h-6zM8.5 8.5h6v5h-6z" />
                      </svg>
                    ) : (
                      action.badge
                    )}
                  </span>
                ) : null}
              </span>
              {action.description ? (
                <span className="mt-1 block text-[0.68rem] font-sans normal-case leading-relaxed tracking-normal text-white/58">
                  {renderDownloadDescription(action.description)}
                </span>
              ) : null}
            </>
          );

          return (
            <div
              key={actionKey}
              className={cx(
                featured
                  ? "rounded-[10px] border border-white/20 bg-[linear-gradient(180deg,rgba(24,32,35,0.88),rgba(10,13,15,0.96))] p-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.32)]"
                  : "contents",
                isAegasync
                  ? index === 0
                    ? "aegasync-tile-animate-1"
                    : "aegasync-tile-animate-2"
                  : ""
              )}
            >
              <a
                className={cx(cardClassName, featured && "min-h-0 border-0 bg-transparent p-0 shadow-none")}
                href={action.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {contentNode}
              </a>
              {hasVerification ? (
                <div className="mt-2 border-t border-white/8 pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={action.verificationUrl ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[0.66rem] leading-snug underline decoration-1 underline-offset-4 transition md:hover:brightness-125"
                      style={{
                        color: "#6EA8FF",
                        textDecorationLine: "underline",
                        textDecorationColor: "rgba(110, 168, 255, 0.78)"
                      }}
                    >
                      {action.verificationLabel}
                    </a>
                    {action.verificationImageSrc ? (
                      <button
                        type="button"
                        aria-expanded={isVerificationExpanded}
                        onClick={() =>
                          setExpandedVerificationKey(isVerificationExpanded ? null : actionKey)
                        }
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border border-[#83B9FF]/24 bg-[#83B9FF]/8 text-[#9FC9FF]/88 transition md:hover:border-[#83B9FF]/42 md:hover:bg-[#83B9FF]/12"
                      >
                        <svg
                          viewBox="0 0 16 16"
                          className={cx(
                            "h-3.5 w-3.5 transition-transform",
                            isVerificationExpanded ? "rotate-180" : "rotate-0"
                          )}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M4 6l4 4 4-4" />
                        </svg>
                        <span className="sr-only">Toggle VirusTotal screenshot</span>
                      </button>
                    ) : null}
                  </div>
                  {isVerificationExpanded && action.verificationImageSrc ? (
                    <div className="mt-2 overflow-hidden rounded-[8px] border border-white/10 bg-black/35">
                      <button
                        type="button"
                        className="block w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#83B9FF]/35"
                        onClick={() =>
                          setFullscreenImage({
                            src: action.verificationImageSrc ?? "",
                            alt: action.verificationLabel ?? "VirusTotal check"
                          })
                        }
                      >
                        <img
                          src={action.verificationImageSrc}
                          alt={action.verificationLabel ?? "VirusTotal check"}
                          className="block w-full"
                          loading="lazy"
                        />
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {fullscreenImage && typeof document !== "undefined" ? createPortal(
        <div
          className="fixed inset-0 z-[999] overflow-hidden bg-black/86 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={fullscreenImage.alt}
          onClick={() => setFullscreenImage(null)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/18 bg-black/65 text-white/86 shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition md:hover:border-[#83B9FF]/45 md:hover:text-white"
            onClick={(event) => {
              event.stopPropagation();
              setFullscreenImage(null);
            }}
            aria-label="Close screenshot"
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
          <div className="flex min-h-full items-center justify-center py-10">
            <img
              src={fullscreenImage.src}
              alt={fullscreenImage.alt}
              className="block h-auto w-auto rounded-[10px] border border-white/16 object-contain shadow-[0_22px_70px_rgba(0,0,0,0.72)]"
              style={{
                maxWidth: "calc(100vw - 2rem)",
                maxHeight: "calc(100dvh - 5rem)"
              }}
              onClick={(event) => event.stopPropagation()}
            />
          </div>
        </div>,
        document.body
      ) : null}
    </div>
  );
}
