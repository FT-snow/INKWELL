"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import cliff from "@/assets/cliff.webp";

const VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4";

/** The still paints first. The 16 MB video joins later, and only where it is affordable and welcome. */
function wantsVideo() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  return (
    window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches &&
    !connection?.saveData &&
    (connection?.effectiveType ?? "4g") === "4g"
  );
}

export default function HeroPicture() {
  const video = useRef<HTMLVideoElement>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!wantsVideo()) return;
    let timer: ReturnType<typeof setTimeout>;
    const start = () => {
      timer = setTimeout(() => setMounted(true), 1200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);

  return (
    <>
      <div className="absolute inset-0">
        <Image
          src={cliff}
          alt="A writer sits on a grassy cliff above the clouds at sunset, typing on a laptop."
          fill
          preload
          placeholder="blur"
          sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
          className="object-cover"
        />
        {mounted && (
          <video
            ref={video}
            src={VIDEO}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden
            onPlaying={() => setReady(true)}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.7),transparent_24%,transparent_42%,rgb(0_0_0/0.72)_74%,rgb(0_0_0/0.88))]" />
      </div>
      {ready && (
        <button
          type="button"
          aria-label={paused ? "Play background motion" : "Pause background motion"}
          onClick={() => {
            if (paused) video.current?.play();
            else video.current?.pause();
            setPaused(!paused);
          }}
          className="absolute right-4 top-20 z-10 flex size-11 items-center justify-center rounded-control text-cream transition-colors hover:bg-ground sm:right-8 xl:right-12"
        >
          {paused ? <Play aria-hidden size={18} /> : <Pause aria-hidden size={18} />}
        </button>
      )}
    </>
  );
}
