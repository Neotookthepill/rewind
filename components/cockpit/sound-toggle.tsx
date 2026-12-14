"use client";

import { useEffect, useState } from "react";
import { setSound, soundEnabled } from "@/lib/sound";

export function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => setOn(soundEnabled()), []);

  return (
    <button
      onClick={() => {
        const next = !on;
        setOn(next);
        setSound(next);
      }}
      aria-label={on ? "Mute" : "Unmute"}
      title={on ? "Sound on" : "Sound off"}
      className="ck-sound"
      style={{
        border: "1px solid #252a2e",
        background: "#101315",
        color: on ? "#d8ff3f" : "#5f686d",
        fontFamily: "var(--ck-mono)",
        fontSize: 10,
        letterSpacing: ".14em",
        padding: "7px 10px",
        cursor: "pointer",
      }}
    >
      {on ? "◉ SOUND" : "◌ SOUND"}
    </button>
  );
}
