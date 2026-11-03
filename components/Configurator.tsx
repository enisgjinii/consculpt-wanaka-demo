"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COLOURS } from "@/lib/colours";
import { VIEWS, VIEW_ORDER, type ViewKey } from "@/lib/views";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const GROUPS = ["Moody", "Bright", "Pastel"] as const;

export default function Configurator() {
  const [colour, setColour] = useState(COLOURS.find((c) => c.name === "Mason Blue") ?? COLOURS[0]);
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
        initial={{ y: 130, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 90, damping: 20 }}
      >
        <div className="now">
          <span className="nowname" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.b
                key={colour.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
              >
                {colour.name}
              </motion.b>
            </AnimatePresence>
          </span>
          <span>{colour.group} · {colour.hex.toUpperCase()}</span>
        </div>
        <div className="groups">
          {GROUPS.map((g) => (
            <div className="group" key={g}>
              <h2>{g}</h2>
              <div className="row">
                {COLOURS.filter((c) => c.group === g).map((c) => (
                  <motion.button
                    key={c.name}
                    layout
                    className="sw"
                    style={{ "--c": c.hex } as React.CSSProperties}
                    aria-label={c.name}
                    aria-pressed={c.name === colour.name}
                    title={c.name}
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setColour(c)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="note">Non-official visual demo. Swatch values are approximated from product photography; request a true sample from the maker.</p>
      </motion.section>
    </>
  );
}
