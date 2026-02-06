import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

const log = (...msg) => console.log("[Avalynx Gateway]", ...msg);

app.get("/", (req, res) => {
  res.json({ status: "Avalynx Cloud Gateway OK 🔥" });
});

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
        
        // ⭐ SOLUÇÃO FUNCIONAL PARA 401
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

app.listen(PORT, () => {
  console.log(`🚀 Avalynx Cloud Gateway rodando em http://localhost:${PORT}`);
});