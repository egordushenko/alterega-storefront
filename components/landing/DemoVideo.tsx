"use client";

import { useEffect, useRef } from "react";

const LOOP_END_OFFSET = 1.2;

export default function DemoVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const handleTimeUpdate = () => {
      if (!video.duration || Number.isNaN(video.duration)) {
        return;
      }
      if (video.currentTime >= video.duration - LOOP_END_OFFSET) {
        video.currentTime = 0;
        if (video.paused) {
          video.play().catch(() => undefined);
        }
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    return () => video.removeEventListener("timeupdate", handleTimeUpdate);
  }, []);

  return (
    <video
      ref={videoRef}
      className="h-full w-full object-cover"
      autoPlay
      muted
      playsInline
      preload="auto"
    >
      <source
        src="/videos/aegacut.webm"
        type="video/webm"
      />
      <source
        src="/videos/aegacut.mp4"
        type="video/mp4"
      />
    </video>
  );
}
