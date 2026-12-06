// Simple in-memory rate limiter: each IP gets MAX requests per WINDOW_MS.
// One projects page load is about 25 requests (the card list plus thumbnails),
// so 300 a minute leaves plenty of room for real visitors and stops floods.
const WINDOW_MS = 60 * 1000;
const MAX = Number(process.env.RATE_LIMIT_PER_MINUTE) || 300;
const MAX_TRACKED_IPS = 50000; // caps memory if a flood comes from many IPs

const hits = new Map();

// Drop expired windows once a minute so the map does not grow forever.
setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of hits) {
        if (now - entry.start >= WINDOW_MS) hits.delete(ip);
    }
}, WINDOW_MS).unref();

export default function rateLimit(req, res, next) {
    const now = Date.now();
    const ip = req.ip || "unknown";

    let entry = hits.get(ip);
    if (!entry || now - entry.start >= WINDOW_MS) {
        if (hits.size >= MAX_TRACKED_IPS) hits.clear();
        entry = { start: now, count: 0 };
        hits.set(ip, entry);
    }
    entry.count++;

    const resetSeconds = Math.ceil((entry.start + WINDOW_MS - now) / 1000);
    res.set("RateLimit-Limit", String(MAX));
    res.set("RateLimit-Remaining", String(Math.max(0, MAX - entry.count)));
    res.set("RateLimit-Reset", String(resetSeconds));

    if (entry.count > MAX) {
        res.set("Retry-After", String(resetSeconds));
        return res.status(429).json({ error: "Too many requests. Try again in a minute." });
    }
    next();
}
