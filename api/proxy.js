export default async function handler(req, res) {
  // Izinkan akses dari browser (CORS)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method Not Allowed" } });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const provider = body.provider || "gemini";
    const model = body.model || "gemini-2.5-flash";

    if (provider === "gemini") {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: { message: "GEMINI_API_KEY belum diatur di Vercel Environment Variables." },
        });
      }

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const upstream = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body.payload),
      });

      const data = await upstream.json();
      return res.status(upstream.status).json(data);
    }

    if (provider === "openai") {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: { message: "OPENAI_API_KEY belum diatur di Vercel Environment Variables." },
        });
      }

      const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body.payload),
      });

      const data = await upstream.json();
      return res.status(upstream.status).json(data);
    }

    return res.status(400).json({ error: { message: "Provider tidak dikenal." } });
  } catch (err) {
    return res.status(500).json({ error: { message: err.message } });
  }
}
