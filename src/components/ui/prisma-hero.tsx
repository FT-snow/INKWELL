"use client";

import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import HeroPicture from "@/components/ui/hero-picture";
import SiteNav from "@/components/site-nav";
import StorySelector from "@/components/story-selector";

const rise = (delay: number) => ({
  initial: { y: 20 },
  animate: { y: 0 },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
});

export default function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="relative isolate flex h-svh min-h-[44rem] w-full lg:min-h-[36rem] flex-col justify-between overflow-hidden">
        <HeroPicture />

        <header className="relative z-20 flex items-center justify-between gap-6 px-4 pt-3 sm:px-8 xl:px-12">
          <SiteNav className="w-full sm:w-auto" />
          <div className="hidden sm:block">
            <StorySelector />
          </div>
        </header>

        <div className="relative z-10 grid items-end gap-x-10 gap-y-5 px-4 pb-8 sm:px-8 lg:grid-cols-[auto_minmax(0,27rem)] lg:justify-between xl:px-12 xl:pb-10">
          <motion.h1
            {...rise(0)}
            className="-ml-[0.05em] text-[24.5vw] font-medium leading-[0.8] tracking-[-0.045em] text-[#E1E0CC] sm:text-[20vw] lg:text-[14.5vw]"
          >
            INKWELL
          </motion.h1>
          <motion.div {...rise(0.12)}>
            <p className="text-xl font-semibold leading-snug sm:text-2xl">Story memory for fiction writers</p>
            <p className="mt-2 max-w-[44ch] text-pretty text-base leading-relaxed sm:text-lg sm:leading-relaxed">
              Add your chapters. Inkwell remembers every character, contradiction and loose thread, so you can ask about any of it.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1">
              <Link href="/ingest" className="btn btn-primary min-h-12 px-6 text-base">
                Add a chapter
              </Link>
              <Link href="/query" className="btn-text text-base decoration-cream/60">
                Ask your story
              </Link>
            </div>
            <p className="mt-3 text-ui text-cream">Powered by Cognee</p>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
