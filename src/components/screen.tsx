import Image from "next/image";
import Link from "next/link";
import cliff from "@/assets/cliff.webp";
import SiteNav from "@/components/site-nav";
import StorySelector from "@/components/story-selector";

/** The frame of every inner screen. `crop` picks the part of the home picture this screen sits in. */
export default function Screen({
  title,
  intro,
  crop,
  children,
}: {
  title: string;
  intro: React.ReactNode;
  crop: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="relative z-20">
        <div aria-hidden className="absolute inset-0 overflow-hidden">
          <Image src={cliff} alt="" fill preload sizes="100vw" className="scale-[1.8] object-cover sm:scale-125" style={{ objectPosition: crop, transformOrigin: crop }} />
          <div className="absolute inset-0 bg-black/60" />
        </div>
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 pt-3">
            <Link href="/" className="flex min-h-11 items-center text-xl font-medium tracking-[-0.03em] text-cream">
              INKWELL
            </Link>
            <div className="min-w-0 sm:order-last">
              <StorySelector />
            </div>
            <SiteNav className="w-full pt-1 sm:mr-auto sm:w-auto sm:pt-0" />
          </div>
          <div className="pb-6 pt-8 sm:pb-8 sm:pt-14">
            <h1 className="text-title font-semibold tracking-[-0.02em]">{title}</h1>
            <p className="mt-2 max-w-[60ch] text-pretty text-base text-cream">{intro}</p>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 outline-none sm:px-8 sm:py-10">
        {children}
      </main>
      <footer className="mx-auto w-full max-w-[1200px] px-4 pb-8 text-meta text-faint sm:px-8">
        Story memory powered by{" "}
        <a href="https://www.cognee.ai" className="underline underline-offset-4 hover:text-cream">
          Cognee
        </a>
      </footer>
    </div>
  );
}
