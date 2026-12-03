import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { requireAuth } from "../middleware/requireAuth.js";

dotenv.config();

const aiInvoiceRouter = express.Router();

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.warn("No Gemini API key found in .env");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const MODEL_CANDIDATES = [
  "gemini-3-flash-preview",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-flash-lite-latest",
];

function extractTextFromResponse(response) {
  if (!response) return null;
  if (typeof response.text === "string" && response.text.trim()) {
    return response.text.trim();
  }
  if (Array.isArray(response.candidates)) {
    for (const candidate of response.candidates) {
      const parts = candidate?.content?.parts;
      if (Array.isArray(parts)) {
        const joined = parts
          .map((p) => (typeof p?.text === "string" ? p.text : ""))
          .filter(Boolean)
          .join("\n")
          .trim();
        if (joined) return joined;
      }
    }
  }
  return null;
}

function classifyGeminiError(err) {
  const raw =
    err?.message ||
    err?.error?.message ||
    err?.response?.data?.error?.message ||
    JSON.stringify(err);
  const text = String(raw);

  if (text.includes("reported as leaked") || text.includes("PERMISSION_DENIED")) {
    return {
      type: "LEAKED_KEY",
      message: "AI service credentials are blocked or invalid. Please contact the administrator.",
    };
  }
  if (text.includes("RESOURCE_EXHAUSTED") || text.includes("quota") || text.includes("429")) {
    return {
      type: "QUOTA_EXCEEDED",
      message: "AI service is currently at capacity. Please try again in a few moments.",
    };
  }
  if (text.includes("503") || text.includes("UNAVAILABLE") || text.includes("high demand")) {
    return {
      type: "MODEL_UNAVAILABLE",
      message: "AI service is temporarily busy. Please try again shortly.",
    };
  }
  if (
    text.includes("NOT_FOUND") ||
    text.includes("not found for API version") ||
    text.includes("is not found")
  ) {
    return {
      type: "MODEL_NOT_FOUND",
      message: "Configured AI model is currently unavailable.",
    };
  }
  if (text.includes("API key not valid") || text.includes("invalid API key")) {
    return {
      type: "INVALID_KEY",
      message: "AI service configuration is invalid.",
    };
  }
  return { type: "UNKNOWN", message: text };
}

async function runGeminiPrompt(promptText) {
  if (!API_KEY) {
    const err = new Error("Server configuration failed: AI service is not configured.");
    err.statusCode = 500;
    throw err;
  }

  let lastError = null;
  for (const modelName of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: promptText,
      });
      const text = extractTextFromResponse(response);
      if (text && text.trim()) {
        return { text: text.trim(), modelName };
      }
      throw new Error(`Empty response from ${modelName}`);
    } catch (err) {
      const classified = classifyGeminiError(err);
      console.warn(`Model ${modelName} failed:`, classified.message);
      lastError = classified;
      if (classified.type === "LEAKED_KEY" || classified.type === "INVALID_KEY") {
        const fatal = new Error(classified.message);
        fatal.statusCode = 502;
        fatal.errorType = classified.type;
        throw fatal;
      }
    }
  }

  const fail = new Error(
    lastError?.message ? `AI generation failed: ${lastError.message}` : "AI generation failed."
  );
  fail.statusCode = 502;
  fail.errorType = lastError?.type || "UNKNOWN";
  throw fail;
}

function extractJsonObject(text) {
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;
  return text.slice(firstBrace, lastBrace + 1);
}

function buildInvoicePrompt(promptText) {
  const today = new Date().toISOString().slice(0, 10);
  const invoiceTemplate = {
    invoiceNumber: "",
    issueDate: today,
    dueDate: "",
    paymentTerms: "Net 30",
    poNumber: "",
    fromBusinessName: "",
    fromEmail: "",
    fromAddress: "",
    fromPhone: "",
    fromWebsite: "",
    fromTaxId: "",
    currency: "USD",
    client: {
      name: "",
      company: "",
      email: "",
      address: "",
      phone: "",
    },
    items: [
      {
        id: "1",
        name: "",
        description: "",
        qty: 1,
        unitPrice: 0,
        discount: 0,
        taxPercent: 0,
      },
    ],
    taxPercent: 0,
    discountType: "percent",
    discountValue: 0,
    shipping: 0,
    notes: "",
  };

  return `You are a professional invoice generation assistant.
Analyze the user's transaction description and return ONLY a valid JSON object matching the schema below.
Rules:
- No markdown, no code fences, no explanations.
- Dates must be YYYY-MM-DD (today is ${today}).
- qty, unitPrice, discount, taxPercent, discountValue, shipping must be numbers.
- Infer currency code (USD, EUR, GBP, CAD, AUD, INR, PKR) from symbols/text, defaulting to USD.
- Each item should have a concise "name" and a professional "description".

Schema:
${JSON.stringify(invoiceTemplate, null, 2)}

User input:
${promptText}

Return JSON only.`;
}

// 1. Smart Invoice Generator
aiInvoiceRouter.post("/generate", requireAuth, async (req, res) => {
  try {
    const { prompt } = req.body || {};
    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ success: false, message: "Prompt text is required." });
    }
    if (String(prompt).length > 4000) {
      return res.status(400).json({ success: false, message: "Prompt is too long (max 4000 characters)." });
    }

    const { text, modelName } = await runGeminiPrompt(buildInvoicePrompt(String(prompt).trim()));
    const jsonText = extractJsonObject(text);
    if (!jsonText) {
      return res.status(502).json({
        success: false,
        message: "AI returned a malformed response. Please try again.",
        model: modelName,
      });
    }

    let data;
    try {
      data = JSON.parse(jsonText);
    } catch {
      return res.status(502).json({
        success: false,
        message: "AI returned invalid JSON. Please try again.",
        model: modelName,
      });
    }

    data.invoiceNumber = "";
    const rawItems = Array.isArray(data.items) ? data.items : [];
    const normalizedItems = rawItems
      .map((item, idx) => {
        const name = typeof item?.name === "string" ? item.name.trim() : "";
        const desc = typeof item?.description === "string" ? item.description.trim() : "";
        const qtyNum = Number(item?.qty);
        const priceStr =
          typeof item?.unitPrice === "string"
            ? item.unitPrice.replace(/[^0-9.-]/g, "")
            : item?.unitPrice;
        const priceNum = Number(priceStr);
        const discNum = Number(item?.discount ?? 0);
        const itemTaxNum = Number(item?.taxPercent ?? 0);
        return {
          id: item?.id ? String(item.id) : String(idx + 1),
          name: name || desc.slice(0, 60),
          description: desc || name,
          qty: Number.isFinite(qtyNum) && qtyNum > 0 ? qtyNum : 1,
          unitPrice: Number.isFinite(priceNum) && priceNum >= 0 ? priceNum : 0,
          discount: Number.isFinite(discNum) && discNum >= 0 ? Math.min(100, discNum) : 0,
          taxPercent: Number.isFinite(itemTaxNum) && itemTaxNum >= 0 ? itemTaxNum : 0,
        };
      })
      .filter((item) => item.name.length > 0 || item.description.length > 0);

    data.items = normalizedItems.length
      ? normalizedItems
      : [
          {
            id: "1",
            name: "Professional Service",
            description: String(prompt).trim().slice(0, 140),
            qty: 1,
            unitPrice: 0,
            discount: 0,
            taxPercent: 0,
          },
        ];

    const rawTax = Number(data.taxPercent);
    data.taxPercent = Number.isFinite(rawTax) && rawTax >= 0 ? rawTax : 0;
    data.discountValue = Number.isFinite(Number(data.discountValue))
      ? Math.max(0, Number(data.discountValue))
      : 0;
    data.shipping = Number.isFinite(Number(data.shipping))
      ? Math.max(0, Number(data.shipping))
      : 0;
    data.issueDate = data.issueDate || new Date().toISOString().slice(0, 10);
    data.currency = data.currency ? String(data.currency).toUpperCase() : "USD";

    return res.status(200).json({ success: true, model: modelName, data });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "AI generation failed.",
      errorType: err.errorType || "UNKNOWN",
    });
  }
});

// 2. AI Invoice Description Writer
aiInvoiceRouter.post("/describe", requireAuth, async (req, res) => {
  try {
    const { text, itemName } = req.body || {};
    const input = String(text || itemName || "").trim();
    if (!input) {
      return res.status(400).json({ success: false, message: "Item text is required." });
    }

    const prompt = `Rewrite this simple invoice line item into a concise, clear, professional billing description (1-2 sentences, max 35 words). Return ONLY the rewritten text without quotes or markdown.

Input: ${input}`;

    const result = await runGeminiPrompt(prompt);
    return res.status(200).json({
      success: true,
      model: result.modelName,
      description: result.text.replace(/^["']|["']$/g, "").trim(),
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Failed to improve description.",
    });
  }
});

// 3. AI Invoice Assistant (suggest structured line items from a project summary)
aiInvoiceRouter.post("/assist", requireAuth, async (req, res) => {
  try {
    const { prompt, currency = "USD" } = req.body || {};
    const input = String(prompt || "").trim();
    if (!input) {
      return res.status(400).json({ success: false, message: "Describe the work or project." });
    }

    const fullPrompt = `You are an expert billing assistant. Based on the user's project description, suggest 2 to 5 professional invoice line items in ${currency}.
Return ONLY a valid JSON object of the form:
{
  "items": [
    { "name": "Short title", "description": "Professional billing description", "qty": 1, "unitPrice": 100 }
  ],
  "notes": "One brief polite invoice note"
}
No markdown or explanations.

Project description:
${input}`;

    const { text, modelName } = await runGeminiPrompt(fullPrompt);
    const jsonText = extractJsonObject(text);
    if (!jsonText) {
      return res.status(502).json({ success: false, message: "AI returned malformed suggestions." });
    }

    const parsed = JSON.parse(jsonText);
    const items = (Array.isArray(parsed.items) ? parsed.items : []).map((it, idx) => ({
      id: `${Date.now()}-${idx + 1}`,
      name: String(it?.name || "Service").trim(),
      description: String(it?.description || it?.name || "").trim(),
      qty: Number.isFinite(Number(it?.qty)) && Number(it?.qty) > 0 ? Number(it.qty) : 1,
      unitPrice: Number.isFinite(Number(it?.unitPrice)) && Number(it?.unitPrice) >= 0 ? Number(it.unitPrice) : 0,
      discount: 0,
      taxPercent: 0,
    }));

    return res.status(200).json({
      success: true,
      model: modelName,
      data: { items, notes: parsed.notes || "" },
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "AI assistant failed.",
    });
  }
});

// 4. Payment Terms Generator
aiInvoiceRouter.post("/payment-terms", requireAuth, async (req, res) => {
  try {
    const { paymentTerms = "Net 30", currency = "USD", businessName = "", context = "" } = req.body || {};

    const prompt = `Write clear, professional invoice payment terms and notes (2-3 concise sentences) for a business invoice.
Payment schedule: ${paymentTerms}
Currency: ${currency}
Business name: ${businessName || "our company"}
Additional context: ${context || "Standard bank transfer or online payment"}
Return ONLY the plain text payment terms (no markdown, no quotes, no headings).`;

    const result = await runGeminiPrompt(prompt);
    return res.status(200).json({
      success: true,
      model: result.modelName,
      terms: result.text.replace(/^["']|["']$/g, "").trim(),
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Failed to generate payment terms.",
    });
  }
});

export default aiInvoiceRouter;
