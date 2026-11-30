"use client";

import { useEffect, useRef } from "react";

declare global {
    interface Window {
        grecaptcha?: {
            ready: (callback: () => void) => void;
            execute: (siteKey: string, options: { action: string }) => Promise<string>;
        };
    }
}

export default function Recaptcha({ onToken, resetSignal = 0 }: { onToken: (token: string) => void; resetSignal?: number }) {
    const onTokenRef = useRef(onToken);
    const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    useEffect(() => {
        onTokenRef.current = onToken;
    }, [onToken]);

    useEffect(() => {
        if (!siteKey) return;

        const execute = () => {
            if (window.grecaptcha) {
                window.grecaptcha.ready(() => {
                    window.grecaptcha?.execute(siteKey, { action: "contact" })
                        .then((token) => onTokenRef.current(token))
                        .catch(() => onTokenRef.current(""));
                });
            }
        };

        if (!document.querySelector('script[src^="https://www.google.com/recaptcha/api.js"]')) {
            const script = document.createElement("script");
            script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
            script.async = true;
            script.defer = true;
            script.onload = execute;
            document.head.appendChild(script);
        } else {
            execute();
        }
    }, [resetSignal, siteKey]);

    if (!siteKey) {
        return <p className="text-sm text-red-500">reCAPTCHA is not configured. Add NEXT_PUBLIC_RECAPTCHA_SITE_KEY to .env.local.</p>;
    }

    return <p className="text-xs text-foreground/50">Protected by reCAPTCHA. Google&apos;s Privacy Policy and Terms of Service apply.</p>;
}
