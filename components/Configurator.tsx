"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COLOURS } from "@/lib/colours";
import { VIEWS, VIEW_ORDER, type ViewKey } from "@/lib/views";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const GROUPS = ["Moody", "Bright", "Pastel"] as const;
type Group = (typeof GROUPS)[number];

export default function Configurator() {
  const [colour, setColour] = useState(COLOURS.find((c) => c.name === "Mason Blue") ?? COLOURS[0]);
  const [group, setGroup] = useState<Group>(colour.group);
  const [view, setView] = useState<ViewKey>("overview");
  const [autoRotate, setAutoRotate] = useState(true);

  return (
    <>
      <div className="stage">
        <Scene hex={colour.hex} view={view} autoRotate={autoRotate} />
      </div>

      <motion.header
        className="head"
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}
      >
        <motion.small variants={{ hidden: { opacity: 0, y: -8 }, show: { opacity: 1, y: 0 } }}>Consculpt</motion.small>
        <motion.h1 variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 18 } } }}>
          Wānaka
        </motion.h1>
      </motion.header>

      <motion.nav
        className="views"
        aria-label="Camera views"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.5 }}
      >
        <div className="vpills">
          {VIEW_ORDER.map((key) => (
            <button
              key={key}
              className={"vbtn" + (view === key ? " active" : "")}
              aria-pressed={view === key}
              onClick={() => { setView(key); setAutoRotate(false); }}
            >
              {view === key && (
                <motion.span layoutId="vglide" className="glide" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
              )}
              <span className="lbl">{VIEWS[key].label}</span>
            </button>
          ))}
        </div>
        <button className="spin" aria-pressed={autoRotate} title="Toggle auto-rotate" onClick={() => setAutoRotate((a) => !a)}>
          <motion.span
            className="spinico"
            animate={{ rotate: autoRotate ? 360 : 0 }}
            transition={{ repeat: autoRotate ? Infinity : 0, duration: 6, ease: "linear" }}
          >
            ↻
          </motion.span>
          <span>Spin</span>
        </button>
      </motion.nav>

      <motion.section
        className="panel"
        aria-label="Concrete colour"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 120, damping: 20 }}
      >
        <div className="card">
          <div className="cardhead">
            <div className="now">
              <span className="eyebrow">Finish</span>
              <span className="nowname" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.b
                    key={colour.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {colour.name}
                  </motion.b>
                </AnimatePresence>
              </span>
            </div>
            <span className="hex">{colour.hex.toUpperCase()}</span>
          </div>

          <div className="seg" role="tablist" aria-label="Colour family">
            {GROUPS.map((g) => (
              <button
                key={g}
                role="tab"
                aria-selected={group === g}
                className={"segb" + (group === g ? " on" : "")}
                onClick={() => setGroup(g)}
              >
                {group === g && (
                  <motion.span layoutId="segslide" className="segslide" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <span className="seglabel">{g}</span>
              </button>
            ))}
          </div>

          <div className="tiles">
            <AnimatePresence mode="popLayout" initial={false}>
              {COLOURS.filter((c) => c.group === group).map((c, i) => (
                <motion.button
                  key={c.name}
                  layout
                  initial={{ opacity: 0, y: 14, scale: 0.88 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.88 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28, delay: i * 0.04 }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.94 }}
                  className={"tile" + (c.name === colour.name ? " sel" : "")}
                  style={{ "--c": c.hex } as React.CSSProperties}
                  aria-label={c.name}
                  aria-pressed={c.name === colour.name}
                  onClick={() => setColour(c)}
                >
                  <span className="tilefill" />
                  <span className="tilecheck">✓</span>
                  <span className="tilename">{c.name}</span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>

          <p className="note">Non-official visual demo. Swatch values are approximated from product photography; request a true sample from the maker.</p>
        </div>
      </motion.section>
    </>
  );
}
