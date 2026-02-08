import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

const log = (...msg) => console.log("[Avalynx Gateway]", ...msg);

// =========================
// HEALTH CHECK
// =========================
app.get("/", (req, res) => {
  res.json({ status: "Avalynx Cloud Gateway OK 🔥" });
});

// =========================
// 1) CHAT COMPLETIONS
// =========================
app.post("/v1/chat", async (req, res) => {
  try {
    const { model, messages, max_tokens } = req.body;

    if (!model || !messages) {
      return res.status(400).json({ error: "model e messages são obrigatórios" });
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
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
          max_tokens: max_tokens ?? 2048,
          temperature: 0.7
        })
      }
    );

    const data = await response.json();

    const text = data.choices?.[0]?.message?.content || "[sem resposta]";
    res.json({ model, response: text });

  } catch (err) {
    console.error(err);
    res.json({ error: "Erro no Avalynx Gateway (CHAT)" });
  }
});

// =========================
// 2) IMAGE GENERATION
// =========================
app.post("/v1/image", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "prompt é obrigatório" });
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/images",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "X-Title": "Avalynx Cloud Gateway",
          "X-Proxy-Referer": "https://api.lukintosh.com"
        },
        body: JSON.stringify({
          model: "stability/stable-diffusion-xl",
          prompt,
          size: "1024x1024"
        })
      }
    );

    const data = await response.json();

    const base64 = data.data?.[0]?.b64_json;
    if (!base64) return res.json({ error: "Falha ao gerar imagem" });

    res.json({ image: base64 });

  } catch (err) {
    console.error(err);
    res.json({ error: "Erro no Avalynx Gateway (IMAGE)" });
  }
});

// =========================
// 3) WEB SEARCH (PERPLEXITY)
// =========================
app.post("/v1/web", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: "query é obrigatória" });
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "X-Title": "Avalynx Cloud Gateway",
          "X-Proxy-Referer": "https://api.lukintosh.com"
        },
        body: JSON.stringify({
          model: "perplexity/sonar-reasoning", // ESTE FUNCIONA
          messages: [
            {
              role: "system",
              content: "Você é Avalynx e deve buscar informações REAIS na web."
            },
            {
              role: "user",
              content: query
            }
          ]
        })
      }
    );

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "[sem resposta]";

    res.json({ query, response: text });

  } catch (err) {
    console.error(err);
    res.json({ error: "Erro no Avalynx Gateway (WEB)" });
  }
});

// =========================
// START SERVER
// =========================
app.listen(PORT, () => {
  console.log(`🚀 Avalynx Cloud Gateway rodando em http://localhost:${PORT}`);
});