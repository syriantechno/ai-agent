import express from "express";
import fetch from "node-fetch";
import fs from "fs";
import path from "path";

const app = express();
app.use(express.json());

const PROJECT_ROOT = "/";

app.post("/read-file", (req, res) => {
  const { relativePath } = req.body;

  try {
    const fullPath = path.join(PROJECT_ROOT, relativePath);
    const content = fs.readFileSync(fullPath, "utf8");

    res.json({ ok: true, content });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/chat", async (req, res) => {
  const { messages } = req.body;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-coder",
        messages
      })
    });

    const data = await response.json();
    res.json({
      ok: true,
      reply: data?.choices?.[0]?.message?.content || ""
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(3000, () => {
  console.log("AI Agent running on port 3000");
});
