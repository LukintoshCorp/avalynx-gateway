import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "20mb" }));
app.use(cors());

const PORT = process.env.PORT || 3000;
const log = (...msg) => console.log("[Avalynx Gateway]", ...msg);

app.get("/", (req, res) => {
  res.json({ status: "Avalynx Gateway OK 🔥" });
});

// ======================================================
// 1) CHAT COMPLETIONS
// ======================================================
app.post("/v1/chat", async (req, res) => {
  try {
    const { model, messages, max_tokens } = req.body;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "Avalynx Cloud Gateway",
        "X-Proxy-Referer": "https://api.lukintosh.com"
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: max_tokens ?? 2048
      })
    });

    const data = await response.json();
    res.json(data);

  } catch (err) {
    res.json({ error: "Erro no Gateway CHAT" });
  }
});

// ======================================================
// 2) IMAGE GENERATION
// ======================================================
app.post("/v1/image", async (req, res) => {
  try {
    const { prompt } = req.body;

    const response = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "Avalynx Cloud Gateway",
        "X-Proxy-Referer": "https://api.lukintosh.com"
      },
      body: JSON.stringify({
        model: "openai/gpt-image-1",
        prompt,
        size: "1024x1024"
      })
    });

    const data = await response.json();

    if (!data.data?.[0]?.b64_json) {
      return res.json({ error: "Erro ao gerar imagem" });
    }

    res.json({ image: data.data[0].b64_json });

  } catch (err) {
    res.json({ error: "Erro no Gateway IMAGE" });
  }
});

// ======================================================
// 3) WEB SEARCH (Perplexity)
// ======================================================
app.post("/v1/web", async (req, res) => {
  try {
    const { query } = req.body;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "Avalynx Cloud Gateway",
        "X-Proxy-Referer": "https://api.lukintosh.com"
      },
      body: JSON.stringify({
        model: "perplexity/sonar-large",
        messages: [
          { role: "system", content: "Você é Avalynx. Realize busca real na web e cite fontes." },
          { role: "user", content: query }
        ]
      })
    });

    const data = await response.json();
    res.json(data);

  } catch (err) {
    res.json({ error: "Erro no Gateway WEB" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Avalynx Gateway rodando em http://localhost:${PORT}`);
});