import type { RefObject } from "react";

type ProductModalAudioDemoProps = {
  src?: string | null;
  audioPlaying: boolean;
  audioDuration: number;
  audioTime: number;
  audioVolume: number;
  audioRef: RefObject<HTMLAudioElement | null>;
  onToggle: () => void | Promise<void>;
  onSeek: (value: number) => void;
  onVolumeChange: (value: number) => void;
  onLoadedMetadata: () => void;
  onTimeUpdate: () => void;
  onEnded: () => void;
};

const createTrackFillStyle = (value: number, fadeStartOffset: number, fadeEndOffset: number) => {
  const fadeStart = Math.max(0, value - fadeStartOffset);
  const fadeEnd = Math.min(100, value + fadeEndOffset);
  return {
    backgroundImage: `linear-gradient(to right, rgba(99,236,227,0.95) 0%, rgba(99,236,227,0.6) ${fadeStart}%, rgba(99,236,227,0) ${fadeEnd}%)`
  };
};

const formatAudioTime = (value: number) => {
  if (!Number.isFinite(value)) {
    return "0:00";
  }

  const totalSeconds = Math.max(0, Math.floor(value));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

export default function ProductModalAudioDemo({
  src,
  audioPlaying,
  audioDuration,
  audioTime,
  audioVolume,
  audioRef,
  onToggle,
  onSeek,
  onVolumeChange,
  onLoadedMetadata,
  onTimeUpdate,
  onEnded
}: ProductModalAudioDemoProps) {
  if (!src) {
    return null;
  }

  const audioProgress = audioDuration
    ? Math.min(100, (audioTime / audioDuration) * 100)
    : 0;
  const audioProgressStyle = createTrackFillStyle(audioProgress, 4, 3);
  const volumeProgressStyle = createTrackFillStyle(audioVolume * 100, 4, 5);

  return (
    <div className="mt-6 rounded-[16px] border-t border-x border-b border-t-white/20 border-x-white/10 border-b-black/80 bg-[linear-gradient(180deg,rgba(36,43,47,0.35),rgba(13,15,16,0.55))] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      <p className="mb-2 text-[0.55rem] font-mono font-semibold uppercase tracking-[0.32em] text-white/55">
        {"AUDIO DEMO"}
      </p>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggle}
          className="flex h-10 w-10 items-center justify-center rounded-full border-t border-x border-b border-t-white/26 border-x-white/14 border-b-black/80 bg-[linear-gradient(180deg,rgba(36,43,47,0.55),rgba(13,15,16,0.6))] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition md:hover:scale-105 md:hover:border-x-teal2/50 md:hover:text-white"
          aria-label={audioPlaying ? "Pause audio" : "Play audio"}
        >
          {audioPlaying ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-white">
              <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 translate-x-[1px] fill-white"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={100}
            step={0.1}
            value={audioProgress}
            onChange={(event) => onSeek(Number(event.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 md:hover:brightness-110 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal2 [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(99,236,227,0.6)] [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-teal2 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-[0_0_10px_rgba(99,236,227,0.6)]"
            style={audioProgressStyle}
          />
        </div>
        <span className="text-xs tabular-nums text-text/60">
          {formatAudioTime(audioTime)} / {formatAudioTime(audioDuration)}
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={audioVolume}
          onChange={(event) => onVolumeChange(Number(event.target.value))}
          className="h-2 w-20 cursor-pointer appearance-none rounded-full bg-white/10 md:hover:brightness-110 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal2 [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(99,236,227,0.6)] [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-teal2 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-[0_0_8px_rgba(99,236,227,0.6)]"
          style={volumeProgressStyle}
          aria-label="Volume"
        />
      </div>
      <audio
        ref={audioRef}
        src={src ?? undefined}
        preload="metadata"
        onLoadedMetadata={onLoadedMetadata}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
      />
    </div>
  );
}
