import { useEffect, useState, type RefObject } from "react";

type ProductModalHeroVideoProps = {
  heroVideoRef: RefObject<HTMLVideoElement | null>;
  heroPlaying: boolean;
  heroVideoSrc?: string | null;
  heroVideoWebmSrc?: string | null;
  heroYoutubeVideoId?: string | null;
  heroVideoPoster?: string | null;
  heroVideoAutoplay: boolean;
  heroVideoMuted: boolean;
  heroVideoLoop: boolean;
  heroVideoControls: boolean;
  onEnded: () => void;
  onPlayClick: () => void | Promise<void>;
};

export default function ProductModalHeroVideo({
  heroVideoRef,
  heroPlaying,
  heroVideoSrc,
  heroVideoWebmSrc,
  heroYoutubeVideoId,
  heroVideoPoster,
  heroVideoAutoplay,
  heroVideoMuted,
  heroVideoLoop,
  heroVideoControls,
  onEnded,
  onPlayClick
}: ProductModalHeroVideoProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const showYoutubeEmbed = Boolean(heroYoutubeVideoId);
  const showFallback =
    !showYoutubeEmbed && (videoFailed || (!heroVideoWebmSrc && !heroVideoSrc));

  useEffect(() => {
    setVideoFailed(false);
  }, [heroVideoSrc, heroVideoWebmSrc, heroVideoPoster]);

  return (
    <div className="mt-5">
      <div className="rounded-[18px] border-t border-x border-b border-t-white/22 border-x-white/10 border-b-black/80 bg-[linear-gradient(180deg,rgba(36,43,47,0.7),rgba(13,15,16,0.78))] p-2 shadow-[0_0_0_1px_rgba(99,236,227,0.06),0_26px_70px_rgba(0,0,0,0.55)]">
        <div className="relative w-full overflow-hidden rounded-[14px] border border-white/10 bg-black/70 pt-[56.25%] shadow-[inset_0_0_38px_rgba(0,0,0,0.55)]">
          {showYoutubeEmbed ? (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube.com/embed/${heroYoutubeVideoId}?feature=oembed&rel=0&modestbranding=1`}
              title="AEGA Sync demo video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : heroVideoPoster ? (
            <img
              src={heroVideoPoster}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(99,236,227,0.22),transparent_36%),linear-gradient(180deg,rgba(36,43,47,0.82),rgba(13,15,16,0.94))]" />
          )}
          {!showYoutubeEmbed ? (
            <video
              key={`${heroVideoWebmSrc ?? ""}|${heroVideoSrc ?? ""}`}
              ref={heroVideoRef}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${showFallback ? "opacity-0" : "opacity-100"}`}
              preload="metadata"
              autoPlay={heroVideoAutoplay}
              muted={heroVideoMuted}
              loop={heroVideoLoop}
              controls={heroVideoControls}
              playsInline
              poster={heroVideoPoster ?? undefined}
              onCanPlay={() => setVideoFailed(false)}
              onLoadedData={() => setVideoFailed(false)}
              onError={() => setVideoFailed(true)}
              onEnded={onEnded}
            >
              {heroVideoWebmSrc ? (
                <source src={heroVideoWebmSrc ?? undefined} type="video/webm" />
              ) : null}
              <source src={heroVideoSrc ?? undefined} type="video/mp4" />
            </video>
          ) : null}
          {showFallback ? (
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,8,0.04),rgba(5,7,8,0.42))]">
              <div className="absolute left-3 top-3 rounded-full border border-white/12 bg-black/45 px-3 py-1 text-[0.58rem] font-mono font-semibold uppercase tracking-[0.18em] text-white/72 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                Demo Preview
              </div>
            </div>
          ) : null}
          {!showYoutubeEmbed && !showFallback && !heroVideoAutoplay && !heroPlaying ? (
            <button
              type="button"
              className="absolute inset-0 flex items-center justify-center bg-black/35 text-white transition md:hover:bg-black/20 md:hover:drop-shadow-[0_0_18px_rgba(99,236,227,0.28)]"
              onClick={onPlayClick}
              aria-label="Play video"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/50 bg-black/70 shadow-[0_0_18px_rgba(99,236,227,0.25),0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-sm ring-1 ring-teal2/30">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 fill-white">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
