"use client";

import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import Link from "next/link";
import StorySelector from "@/components/story-selector";
import { NAV_ITEMS } from "@/lib/nav-data";

function WordsPullUp({ text, className, showAsterisk, style }: {
  text: string; className?: string; showAsterisk?: boolean; style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const words = text.split(" ");
  return (
    <div ref={ref} className={`inline-flex flex-wrap ${className ?? ""}`} style={style}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ y: 20, opacity: 0 }}
          animate={isInView ? { y: 0, opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
          style={{ marginRight: i === words.length - 1 ? 0 : "0.25em" }}
        >
          {word}
        </motion.span>
      ))}
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={href}
      className="relative text-[10px] sm:text-xs md:text-sm font-mono transition-colors"
      style={{ color: hovered ? "#E1E0CC" : "rgba(225, 224, 204, 0.7)" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
      <motion.span
        className="absolute -bottom-0.5 left-0 h-px bg-primary"
        initial={{ width: 0 }}
        animate={{ width: hovered ? "100%" : 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      />
    </Link>
  );
}

export default function Hero() {
  return (
    <section className="relative h-screen w-full overflow-hidden">
      <nav className="absolute left-1/2 top-5 z-20 -translate-x-1/2">
          <div className="flex items-center gap-6 rounded-full bg-black/40 px-6 py-2 backdrop-blur-md md:gap-10 md:px-8">
            <StorySelector />
            {NAV_ITEMS.map((item) => (
              <NavLink key={item} href={`/${item.toLowerCase()}`}>
                {item}
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 px-6 pb-6 md:px-12 md:pb-10">
          <div className="grid grid-cols-12 items-end gap-4">
            <div className="col-span-12 lg:col-span-8 flex flex-col items-start">
              <h1 className="font-sans font-medium leading-[0.85] tracking-[-0.04em] text-[22vw] sm:text-[20vw] md:text-[18vw] lg:text-[15vw] xl:text-[14vw] text-[#E1E0CC]">
                <WordsPullUp text="INKWELL" />
              </h1>
              <p className="font-mono text-[10px] sm:text-xs tracking-[0.15em] text-primary/40 mt-2 ml-0.5">
                Powered by Cognee
              </p>
            </div>
            <div className="col-span-12 flex flex-col gap-5 pb-4 lg:col-span-4 lg:pb-8">
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-xs text-primary/60 sm:text-sm md:text-base leading-relaxed"
              >
                Cognee is your story&apos;s second brain. Feed it chapters, and it remembers
                every character, every contradiction, every unresolved thread — so you
                never lose track of your world.
              </motion.p>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href="/ingest"
                  className="group inline-flex items-center gap-2 rounded-full bg-primary py-1.5 pl-5 pr-1.5 text-sm font-medium text-black transition-all hover:gap-3 sm:text-base"
                >
                  Start writing
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black transition-transform group-hover:scale-110 sm:h-9 sm:w-9">
                    <ArrowRight className="h-4 w-4 text-[#E1E0CC]" />
                  </span>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

    </section>
  );
}
