export async function verifyRecaptcha(token: unknown) {
    const secret = process.env.RECAPTCHA_SECRET_KEY;

    if (!secret) {
        return { ok: false, error: "reCAPTCHA is not configured on the server. Add RECAPTCHA_SECRET_KEY." };
    }

    if (typeof token !== "string" || !token) {
        return { ok: false, error: "Please complete the reCAPTCHA verification." };
    }

    const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token }),
    });
    const result = await response.json() as { success?: boolean; score?: number; action?: string };

    return result.success && (result.score === undefined || result.score >= 0.5) && (result.action === undefined || result.action === "contact")
        ? { ok: true as const }
        : { ok: false as const, error: "reCAPTCHA verification failed. Please try again." };
}
