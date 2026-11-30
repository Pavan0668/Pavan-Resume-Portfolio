"use client";

import { useEffect, useRef } from "react";

declare global {
    interface Window {
        grecaptcha?: {
            render: (element: HTMLElement, options: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void; "error-callback": () => void }) => number;
            reset: (widgetId?: number) => void;
        };
    }
}

export default function Recaptcha({ onToken, resetSignal = 0 }: { onToken: (token: string) => void; resetSignal?: number }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetId = useRef<number | undefined>(undefined);
    const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    useEffect(() => {
        if (!siteKey || !containerRef.current) return;

        const render = () => {
            if (window.grecaptcha && containerRef.current && widgetId.current === undefined) {
                widgetId.current = window.grecaptcha.render(containerRef.current, {
                    sitekey: siteKey,
                    callback: onToken,
                    "expired-callback": () => onToken(""),
                    "error-callback": () => onToken(""),
                });
            }
        };

        if (!document.querySelector('script[src^="https://www.google.com/recaptcha/api.js"]')) {
            const script = document.createElement("script");
            script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
            script.async = true;
            script.defer = true;
            script.onload = render;
            document.head.appendChild(script);
        } else {
            render();
        }
    }, [onToken, siteKey]);

    useEffect(() => {
        if (resetSignal > 0 && widgetId.current !== undefined) {
            window.grecaptcha?.reset(widgetId.current);
            onToken("");
        }
    }, [resetSignal, onToken]);

    if (!siteKey) {
        return <p className="text-sm text-red-500">reCAPTCHA is not configured. Add NEXT_PUBLIC_RECAPTCHA_SITE_KEY to .env.local.</p>;
    }

    return <div ref={containerRef} aria-label="Security verification" />;
}
