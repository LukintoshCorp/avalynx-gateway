import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "25mb" }));
app.use(cors());

const PORT = process.env.PORT || 3000;

const log = (...msg) => console.log("[Avalynx Gateway]", ...msg);

// ======================================================
// HEALTH CHECK
// ======================================================
app.get("/", (req, res) => {
  res.json({ status: "Avalynx Cloud Gateway OK 🔥" });
});

// ======================================================
// 1) CHAT COMPLETIONS (já existia — mantido igual)
// ======================================================
app.post("/v1/chat", async (req, res) => {
  try {
    const { model, messages, max_tokens } = req.body;

    if (!model || !messages) {
      return res.status(400).json({
        error: "model e messages são obrigatórios"
      });
    }

    log("→ Pedido recebido:", model);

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
        max_tokens: max_tokens ?? 2048,
        temperature: 0.7,
        top_p: 0.9
      })
    });

    const data = await response.json();

    if (data.error) {
      log("❌ Erro OpenRouter:", data.error);
      return res.json({ error: data.error });
    }

    const text = data.choices?.[0]?.message?.content || "[sem resposta]";

    res.json({
      model,
      response: text
    });

  } catch (err) {
    console.error("❌ Erro Gateway:", err);
    res.json({ error: "Erro no Avalynx Gateway" });
  }
});

// ======================================================
// 2) IMAGE GENERATION — NOVO ENDPOINT
// ======================================================
app.post("/v1/image", async (req, res) => {
  try {
    const { prompt, model, size } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "prompt é obrigatório" });
    }

    log("→ Gerando imagem:", prompt);

    const response = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: model || "black-forest-labs/flux-1-dev",
        prompt,
        size: size || "1024x1024"
      })
    });

    const data = await response.json();

    if (data.error) {
      log("❌ Erro ao gerar imagem:", data.error);
      return res.json({ error: data.error });
    }

    const base64 = data.data?.[0]?.b64_json;

    if (!base64) {
      return res.json({ error: "Nenhuma imagem retornada" });
    }

    res.json({ base64 });

  } catch (err) {
    console.error("❌ Erro /v1/image:", err);
    res.json({ error: "Erro ao gerar imagem" });
  }
});

// ======================================================
// 3) WEB SEARCH — NOVO ENDPOINT
// ======================================================
app.post("/v1/web", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: "query é obrigatória" });
    }

    log("→ Web search:", query);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "perplexity/sonar-large-32k-online",
        messages: [
          { role: "system", content: "You are Avalynx WebSearch Engine." },
          { role: "user", content: query }
        ]
      })
    });

    const data = await response.json();

    if (data.error) {
      log("❌ Erro Web:", data.error);
      return res.json({ error: data.error });
    }

    const text = data.choices?.[0]?.message?.content || "[sem resposta]";

    res.json({ result: text });

  } catch (err) {
    console.error("❌ Erro /v1/web:", err);
    res.json({ error: "Erro ao buscar na web" });
  }
});

// ======================================================
// START SERVER
// ======================================================
app.listen(PORT, () => {
  console.log(`🚀 Avalynx Cloud Gateway rodando em http://localhost:${PORT}`);
});