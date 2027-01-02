"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  CURRENT_TUTORIAL_ID,
  TUTORIAL_REPLAY_EVENT,
  dispatchTourMenu,
  getTutorialSteps,
} from "@/utils/tutorial.utils";
import type { TutorialStep } from "@/types/tutorial.type";

type TargetRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

const PADDING = 8;

/**
 * Tuto guidé des nouveautés : voile sombre, cible éclairée, flèche et texte.
 * La première lecture est enregistrée sur le compte. Le Menu permet de le revoir.
 */
export function ProductTour() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [active, setActive] = useState(false);
  const [replay, setReplay] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [ready, setReady] = useState(false);

  const steps = useMemo(
    () => getTutorialSteps(session?.user?.roleCode),
    [session?.user?.roleCode]
  );
  const step: TutorialStep | undefined = steps[stepIndex];

  const persistCompletion = useCallback(async () => {
    try {
      const response = await fetch("/api/tutorial", { method: "POST" });
      if (!response.ok) {
        throw new Error("tutorial persist failed");
      }
    } catch {
      /* le tuto pourra se relancer si l'enregistrement échoue */
    }
  }, []);

  const stopTour = useCallback(
    async (persist: boolean) => {
      dispatchTourMenu(false);
      setActive(false);
      setReplay(false);
      setStepIndex(0);
      setRect(null);
      if (persist) {
        await persistCompletion();
      }
    },
    [persistCompletion]
  );

  useEffect(() => {
    const onReplay = () => {
      setReplay(true);
      setStepIndex(0);
      setActive(true);
      if (pathname !== "/dashboard") {
        router.push("/dashboard");
      }
    };
    window.addEventListener(TUTORIAL_REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(TUTORIAL_REPLAY_EVENT, onReplay);
  }, [pathname, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch("/api/tutorial");
        const payload = await response.json();
        if (cancelled || !payload?.success) return;
        setReady(true);
        if (!payload.data.completed && pathname === "/dashboard") {
          setActive(true);
        }
      } catch {
        if (!cancelled) setReady(true);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [pathname, status]);

  useEffect(() => {
    if (!active || !step) return;
    dispatchTourMenu(Boolean(step.openMenu));

    const measure = () => {
      if (!step.target) {
        setRect(null);
        return;
      }
      const element = document.querySelector<HTMLElement>(
        `[data-tour="${step.target}"]`
      );
      if (!element) {
        setRect(null);
        return;
      }
      element.scrollIntoView({ block: "center", inline: "nearest" });
      const box = element.getBoundingClientRect();
      setRect({
        top: box.top - PADDING,
        left: box.left - PADDING,
        width: box.width + PADDING * 2,
        height: box.height + PADDING * 2,
      });
    };

    const timeout = window.setTimeout(measure, step.openMenu ? 180 : 40);
    const retry = window.setInterval(measure, 250);
    const stopRetry = window.setTimeout(() => window.clearInterval(retry), 2500);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(retry);
      window.clearTimeout(stopRetry);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [active, step]);

  useEffect(() => {
    if (!active || !step?.interactive || !step.target) return;
    const element = document.querySelector<HTMLElement>(
      `[data-tour="${step.target}"]`
    );
    if (!element) return;

    const onClick = () => {
      setStepIndex((current) => Math.min(current + 1, steps.length - 1));
    };
    element.addEventListener("click", onClick);
    return () => element.removeEventListener("click", onClick);
  }, [active, step, steps.length]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        void stopTour(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, stopTour]);

  if (!ready || !active || !step) {
    return null;
  }

  const isLast = stepIndex === steps.length - 1;
  const tooltipStyle = rect
    ? placeTooltip(rect)
    : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[80]"
      data-tour-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-tour-title"
    >
      {rect ? (
        <>
          <div className="pointer-events-auto absolute inset-x-0 top-0" style={{ height: Math.max(rect.top, 0) }} />
          <div
            className="pointer-events-auto absolute inset-x-0 bottom-0"
            style={{ top: rect.top + rect.height }}
          />
          <div
            className="pointer-events-auto absolute"
            style={{
              top: rect.top,
              left: 0,
              width: Math.max(rect.left, 0),
              height: rect.height,
            }}
          />
          <div
            className="pointer-events-auto absolute"
            style={{
              top: rect.top,
              left: rect.left + rect.width,
              right: 0,
              height: rect.height,
            }}
          />
          <div
            className="pointer-events-none absolute rounded-xl ring-2 ring-orange-400"
            style={{
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              boxShadow: "0 0 0 9999px rgba(2, 6, 23, 0.78)",
            }}
          />
        </>
      ) : (
        <div className="pointer-events-auto absolute inset-0 bg-slate-950/80" />
      )}

      {rect && (
        <span
          className="pointer-events-none absolute h-3 w-3 rotate-45 bg-orange-500"
          style={placeArrow(rect)}
          aria-hidden="true"
        />
      )}

      <div
        className="pointer-events-auto absolute z-[81] w-[min(92vw,360px)] rounded-md bg-slate-900 p-4 text-white shadow-xl"
        style={tooltipStyle}
      >
        <p className="text-xs uppercase tracking-wide text-orange-300">
          {replay ? "Rappel" : "Nouveautés"} · {stepIndex + 1}/{steps.length}
        </p>
        <h2 id="product-tour-title" className="mt-1 text-lg font-semibold">
          {step.title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-100">{step.body}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            className="text-sm text-slate-300 underline"
            onClick={() => void stopTour(true)}
          >
            Passer
          </button>
          <button
            type="button"
            className="rounded bg-orange-500 px-3 py-1.5 text-sm font-semibold"
            onClick={() => {
              if (isLast) {
                void stopTour(true);
                return;
              }
              setStepIndex((current) => current + 1);
            }}
          >
            {isLast ? "C'est compris" : "Suivant"}
          </button>
        </div>
        <p className="sr-only">{CURRENT_TUTORIAL_ID}</p>
      </div>
    </div>
  );
}

/** Place le texte du tuto sous la cible, ou au-dessus s'il manque de place. */
function placeTooltip(rect: TargetRect) {
  const tooltipWidth = Math.min(window.innerWidth * 0.92, 360);
  const left = Math.min(
    Math.max(16, rect.left),
    window.innerWidth - tooltipWidth - 16
  );
  const below = rect.top + rect.height + 16;
  const fitsBelow = below + 220 < window.innerHeight;
  return {
    top: fitsBelow ? below : Math.max(16, rect.top - 220),
    left,
  };
}

/** Place la flèche entre le texte et l'élément mis en avant. */
function placeArrow(rect: TargetRect) {
  const below = rect.top + rect.height + 16 + 220 < window.innerHeight;
  return {
    top: below ? rect.top + rect.height + 8 : rect.top - 14,
    left: rect.left + Math.min(rect.width / 2, 28),
  };
}
