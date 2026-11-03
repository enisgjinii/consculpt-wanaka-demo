"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { COLOURS } from "@/lib/colours";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const GROUPS = ["Moody", "Bright", "Pastel"] as const;

export default function Configurator() {
  const [colour, setColour] = useState(COLOURS.find((c) => c.name === "Mason Blue") ?? COLOURS[0]);
  return (
    <>
      <div className="stage">
        <Scene hex={colour.hex} />
      </div>
      <header className="head">
        <small>Consculpt</small>
        <h1>Wānaka</h1>
      </header>
      <aside className="spec">
        Ø 365 mm · H 120 mm<br />GFRC concrete · 10 kg<br />Drag to rotate · scroll to zoom
      </aside>
      <section className="panel" aria-label="Concrete colour">
        <div className="now">
          <b>{colour.name}</b>
          <span>{colour.group} · {colour.hex.toUpperCase()}</span>
        </div>
        <div className="groups">
          {GROUPS.map((g) => (
            <div className="group" key={g}>
              <h2>{g}</h2>
              <div className="row">
                {COLOURS.filter((c) => c.group === g).map((c) => (
                  <button
                    key={c.name}
                    className="sw"
                    style={{ "--c": c.hex } as React.CSSProperties}
                    aria-label={c.name}
                    aria-pressed={c.name === colour.name}
                    title={c.name}
                    onClick={() => setColour(c)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="note">Non-official visual demo. Swatch values are approximated from product photography; request a true sample from the maker.</p>
      </section>
    </>
  );
}
