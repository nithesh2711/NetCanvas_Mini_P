"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const VISITED_KEY = "netcanvas_visited";
const DISPLAY_DURATION = 2500;
const FADE_DURATION = 300;

export default function LoadingScreen() {
  const [show, setShow] = useState(false);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(VISITED_KEY) !== null) return;

    setShow(true);
    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
      hideTimer = setTimeout(() => {
        setShow(false);
        sessionStorage.setItem(VISITED_KEY, "true");
      }, FADE_DURATION);
    }, DISPLAY_DURATION);

    return () => {
      clearTimeout(fadeTimer);
      if (hideTimer !== null) clearTimeout(hideTimer);
    };
  }, []);

  if (!show) return null;

  return (
    <div className={`nc-loading-screen${isFading ? " is-fading" : ""}`} aria-label="Loading NetCanvas">
      <div className="nc-loading-content">
        <Image
          className="nc-loading-logo"
          src="/netcanvas-logo.png"
          alt="NetCanvas"
          width={1568}
          height={818}
          priority
        />
        <div className="nc-loading-track" aria-hidden="true">
          <div className="nc-loading-progress" />
        </div>
      </div>
    </div>
  );
}
