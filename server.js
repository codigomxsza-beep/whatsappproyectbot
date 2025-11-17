import express from "express";
import bodyParser from "body-parser";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(bodyParser.json());

// GET /webhook -> verification for Meta
app.get("/webhook", (req, res) => {
  const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode && token === VERIFY_TOKEN) return res.status(200).send(challenge);
  return res.sendStatus(403);
});

// POST /webhook -> handle incoming WhatsApp messages
app.post("/webhook", async (req, res) => {
  try {
    const body = req.body;
    if (
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0].value.messages &&
      body.entry[0].changes[0].value.messages[0]
    ) {
      const message = body.entry[0].changes[0].value.messages[0];
      const from = message.from; // sender phone number
      const text = message.text?.body || "";

      // Build prompt for ChatGPT
      const conversation = [
        { role: "system", content: "Eres un asistente de ventas para CodigoDigitalMx. Responde en español, breve, amable y profesional. Si el usuario pide comprar, solicita producto, cantidad y dirección." },
        { role: "user", content: text }
      ];

      // Call OpenAI Chat Completions
      const openaiRes = await axios.post("https://api.openai.com/v1/chat/completions", {
        model: process.env.LLM_MODEL || "gpt-4o-mini",
        messages: conversation,
        max_tokens: 250,
        temperature: 0.2
      }, {
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }
      });

      const reply = openaiRes.data.choices?.[0]?.message?.content?.trim() || "Lo siento, no puedo responder ahora.";

      // Send reply via WhatsApp Cloud API
      const phoneId = process.env.PHONE_NUMBER_ID;
      const sendBody = {
        messaging_product: "whatsapp",
        to: from,
        type: "text",
        text: { body: reply }
      };

      await axios.post(`https://graph.facebook.com/v17.0/${phoneId}/messages`, sendBody, {
        headers: {
          Authorization: `Bearer ${process.env.WABA_ACCESS_TOKEN}`,
          "Content-Type": "application/json"
        }
      });
    }
    res.sendStatus(200);
  } catch (err) {
    console.error("Webhook error:", err.response?.data || err.message);
    res.sendStatus(500);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Listening on port ${PORT}`));
