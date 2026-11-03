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
  const [colour, setColour] = useState(COLOURS.find((c) => c.name === "Dart Grey") ?? COLOURS[0]);
  const [group, setGroup] = useState<Group>(colour.group);
  const finishes = COLOURS.filter((c) => c.group === group);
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
        <motion.small className="brand" variants={{ hidden: { opacity: 0, y: -8 }, show: { opacity: 1, y: 0 } }}>
          Consculpt
        </motion.small>
        <motion.h1 variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 18 } } }}>
          Wānaka
        </motion.h1>
        <motion.span className="kind" variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}>
          Basin
        </motion.span>
        <motion.span className="rule" variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} />
        <motion.p className="blurb" variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}>
          A refined basin defined by sculptural fluting and contemporary form.
        </motion.p>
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
      </motion.nav>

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

      <motion.section
        className="panel"
        aria-label="Finish"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 120, damping: 20 }}
      >
        <div className="card">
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
          <div className="row">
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

          <span className="divider" aria-hidden="true" />

          <div className="tiles" role="group" aria-label="Finish colours">
            {finishes.map((c, i) => {
              const selected = c.name === colour.name;
              return (
                <motion.button
                  key={c.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 26, delay: 0.55 + i * 0.05 }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  className={"tile" + (selected ? " sel" : "")}
                  style={{ "--c": c.hex } as React.CSSProperties}
                  aria-label={c.name}
                  aria-pressed={selected}
                  onClick={() => setColour(c)}
                >
                  <span className="tilefill">
                    <span className="tilecheck" aria-hidden="true">✓</span>
                  </span>
                  <span className="tilename">{c.name}</span>
                </motion.button>
              );
            })}
          </div>
          </div>
        </div>
      </motion.section>

      <p className="note">Non-official visual demo. Colours approximated from product photography.</p>
    </>
  );
}
