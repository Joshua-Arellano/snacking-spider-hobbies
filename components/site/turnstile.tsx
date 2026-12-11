"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: Record<string, unknown>,
      ) => string;
      remove: (widgetId: string) => void;
    };
  }
}

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const READY_EVENT = "ss-turnstile-ready";

function ensureScript(onLoad: () => void): () => void {
  const script = document.querySelector<HTMLScriptElement>(
    "script[data-ss-turnstile]",
  );

  if (script) {
    script.addEventListener("load", onLoad);
    return () => script.removeEventListener("load", onLoad);
  }

  const element = document.createElement("script");
  element.src = SCRIPT_SRC;
  element.async = true;
  element.defer = true;
  element.dataset.ssTurnstile = "";
  element.addEventListener("load", () => {
    window.dispatchEvent(new Event(READY_EVENT));
  });
  element.addEventListener("load", onLoad);
  document.head.appendChild(element);

  return () => element.removeEventListener("load", onLoad);
}

/**
 * Cloudflare Turnstile widget. Renders nothing unless a site key is set, and
 * reports an empty token when the challenge expires.
 */
export function Turnstile({
  onToken,
  className,
}: {
  onToken: (token: string) => void;
  className?: string;
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const container = useRef<HTMLDivElement | null>(null);
  const callback = useRef(onToken);

  useEffect(() => {
    callback.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!siteKey) return;

    let widget: string | null = null;
    const render = () => {
      if (widget || !container.current || !window.turnstile) return;
      widget = window.turnstile.render(container.current, {
        sitekey: siteKey,
        callback: (token: string) => callback.current(token),
        "expired-callback": () => callback.current(""),
        theme: "light",
      });
    };

    window.addEventListener(READY_EVENT, render);
    const removeListener = ensureScript(render);
    render();

    return () => {
      window.removeEventListener(READY_EVENT, render);
      removeListener();
      if (widget) window.turnstile?.remove(widget);
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return <div ref={container} className={className} />;
}
