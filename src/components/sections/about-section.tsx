"use client";

import { motion } from "framer-motion";

const team = [
  {
    name: "Anchal Singh",
    role: "design / story",
    desc: "Crafted the narrative vision and the editorial soul of INKWELL.",
  },
  {
    name: "Prakhar Upadhyay",
    role: "full-stack / cognee",
    desc: "Built the Cognee pipeline, API layer, and the entire frontend.",
  },
];

const fadeUp = (delay: number) => ({
  initial: { y: 24, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
});

export default function AboutSection() {
  return (
    <section id="about" className="border-t border-border">
      <div className="mx-auto max-w-5xl px-6 py-24 md:py-32">
        <motion.div {...fadeUp(0)}>
          <p className="font-mono text-xs text-muted tracking-[0.15em] uppercase">
            Team Vellox
          </p>
          <div className="mt-2 h-px w-10 bg-border" />
        </motion.div>

        <motion.p {...fadeUp(0.1)} className="font-mono text-xs text-muted/60 mt-5 mb-16">
          Built for WeMakeDevs &ldquo;The Hangover Part AI&rdquo; &mdash; July 2026
        </motion.p>

        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          {team.map((member, i) => (
            <motion.div key={member.name} {...fadeUp(0.15 + i * 0.12)} className="group">
              <div className="border border-border p-6 transition-colors duration-300 group-hover:border-border-hover">
                <p className="font-mono text-sm text-foreground">{member.name}</p>
                <div className="mt-2 h-px w-6 bg-border group-hover:w-full transition-all duration-500" />
                <p className="font-mono text-xs text-muted mt-3 uppercase tracking-wider">
                  {member.role}
                </p>
                <p className="font-mono text-xs text-muted/60 mt-3 leading-relaxed">
                  {member.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
