export const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full border px-6 py-3 text-xs font-mono font-semibold uppercase tracking-[0.28em] transition duration-200";

export const buttonPrimary =
  `${buttonBase} relative overflow-hidden border-transparent bg-[linear-gradient(120deg,rgba(56,169,161,0.4),rgba(99,236,227,0.25))] text-text shadow-[0_0_50px_rgba(99,236,227,0.35)] before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:border before:border-teal2/60 before:opacity-60 before:content-[''] hover:before:opacity-100 hover:shadow-[0_0_70px_rgba(99,236,227,0.55)]`;

export const buttonSecondary =
  `${buttonBase} border-white/15 bg-white/5 text-text/80 hover:border-teal2/60 hover:text-teal2`;

export const buttonGhost =
  "text-xs font-semibold uppercase tracking-[0.3em] text-teal2 hover:text-teal";

export const buttonLink =
  "text-xs font-semibold uppercase tracking-[0.3em] text-text/70 hover:text-teal2";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
