import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined in the workspace secrets or environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Pricing analysis API endpoint
app.post("/api/analyze", async (req, res) => {
  try {
    const { location, season, occupancy, propertyType, bedrooms } = req.body;

    if (!location || !season || occupancy === undefined || !propertyType || bedrooms === undefined) {
      res.status(400).json({ error: "Missing required inputs: location, season, occupancy, propertyType, bedrooms." });
      return;
    }

    const ai = getGeminiClient();

    const promptText = `Analyze vacation rental market conditions and suggest an optimal nightly price for:
- Location: ${location}
- Season: ${season}
- Occupancy rate of similar listings in this location: ${occupancy}%
- Property type: ${propertyType}
- Bedrooms: ${bedrooms}

Strict Rules:
1. Provide pricing recommendations in THREE distinct currencies:
   a. USD (United States Dollar, formatted with '$', e.g. "$120")
   b. NPR (Nepalese Rupee, formatted with 'रू' or 'NPR', e.g. "रू 15,960" or "NPR 15,960" using a reasonable approximate exchange rate like 1 USD = 133 NPR)
   c. Local Currency (The native currency used in ${location}, formatted with the appropriate symbol/name, e.g. "€110" or "¥15,000" or "रू 12,000")
2. For backward compatibility, the 'suggested_price' and 'price_range' fields MUST be populated, and they should match the Local Currency values.
3. Formulate pricing based on actual or typical market trends for ${location} in ${season}.
4. Higher occupancy (${occupancy}%) indicates high demand; raise the price accordingly. Lower occupancy indicates the need to discount slightly to fill the calendar.
5. Provide the exact real-time short-term rental sources from which similar property rates are extracted or benchmarked with (e.g. "Booking.com Data Scrape", "Airbnb Active Listings Index", "Vrbo Comparative Pool", indices, local tax boards, etc.). Ensure there are at least 3-4 specific, credible sources listed.
6. Provide a list of 3-4 REAL, ACTUAL existing competitor properties or highly-rated benchmark hotels in ${location} that indeed compete with or calibrate this property. Each competitor MUST be a real, traceable property (for example: if Kathmandu, use "Dwarika's Heritage Hotel", "Kathmandu Marriott Hotel", "Baber Mahal Vilas", "The Pavilions Himalayas"; if Paris, use "Hôtel Plaza Athénée", "Pullman Paris Tour Eiffel", etc.). Estimate their actual real-time comparable nightly rates for ${season}. Provide a direct functional URL hyperlink for each property (such as their direct Booking.com checkout search query, official reservation page, or authentic Airbnb listings aggregator page in ${location}) to prove real-time validity.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: "You are an expert short-term rental (Airbnb, Vrbo, Booking.com) pricing analyst. Output only structured insights matching the response schema perfectly. No conversational preamble.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggested_price: {
              type: Type.STRING,
              description: "Optimal nightly price in Local market currency, include currency sign e.g. '€110', '¥15,000', or 'रू 12,000'"
            },
            suggested_price_usd: {
              type: Type.STRING,
              description: "Optimal nightly price in USD, include currency sign e.g. '$120'"
            },
            suggested_price_npr: {
              type: Type.STRING,
              description: "Optimal nightly price converted to Nepalese Rupee (NPR), include sign 'रू' or 'NPR' prefix, e.g. 'रू 15,960'"
            },
            suggested_price_local: {
              type: Type.STRING,
              description: "Optimal nightly price in local market currency, include symbol e.g., '€110' or '¥15,000'"
            },
            price_range: {
              type: Type.STRING,
              description: "A pricing range representing low-to-high seasonal bounds in Local currency, e.g. '€90 - €125'"
            },
            price_range_usd: {
              type: Type.STRING,
              description: "A pricing range representing low-to-high seasonal bounds in USD, e.g. '$100 - $140'"
            },
            price_range_npr: {
              type: Type.STRING,
              description: "A pricing range representing low-to-high seasonal bounds in NPR, e.g. 'रू 13,300 - रू 18,600'"
            },
            price_range_local: {
              type: Type.STRING,
              description: "A pricing range representing low-to-high seasonal bounds in Local currency, e.g. '€90 - €125'"
            },
            confidence: {
              type: Type.STRING,
              description: "Recommendation confidence level: 'High', 'Medium', or 'Low'"
            },
            reasoning: {
              type: Type.STRING,
              description: "Professional, analytical explanation justifying this recommendation based on occupancy, season, bedrooms, and property type"
            },
            tips: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: "Three specific, highly practical tips to optimize this listing's visibility and conversion rate based on the current metrics"
            },
            data_sources: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: "List of actual short-term lodging platforms or local registry channels from which rate indicators were analyzed (e.g., 'Booking.com Active Scrapes', 'Airbnb Competitor Rates', 'Vrbo Summer Listings Benchmark')"
            },
            nearby_properties: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "Complete real name of the hotel or short-term vacation property in that market"
                  },
                  type: {
                    type: Type.STRING,
                    description: "Property type classification (e.g. 'Luxury Boutique Hotel', 'Deluxe Townhouse', 'Premium Resort', 'Historic Guesthouse')"
                  },
                  source: {
                    type: Type.STRING,
                    description: "The primary reliable platform we extract it from, e.g. 'Booking.com Live', 'Airbnb Scrape Pool', 'Vrbo Real-Time Index'"
                  },
                  estimated_nightly_price: {
                    type: Type.STRING,
                    description: "Seasonal nightly pricing for this benchmark, formatted in USD & converted local symbol, e.g. '$140 (रू 18,620)' or '$210 (€195)'"
                  },
                  occupancy_status: {
                    type: Type.STRING,
                    description: "Real-time index status indicator, e.g., 'Almost Booked', 'Available', 'High Volatility', 'Peak Season Restrict'"
                  },
                  direct_url: {
                    type: Type.STRING,
                    description: "A valid direct hyperlink URL to this property on Booking.com, Airbnb, or Google Hotel Search (e.g. 'https://www.booking.com/searchresults.html?ss=Dwarika%27s+Hotel' or Airbnb counterpart)"
                  }
                },
                required: ["name", "type", "source", "estimated_nightly_price", "occupancy_status", "direct_url"]
              },
              description: "List of real, traceable benchmark properties or prominent active hotels nearby"
            }
          },
          required: [
            "suggested_price",
            "suggested_price_usd",
            "suggested_price_npr",
            "suggested_price_local",
            "price_range",
            "price_range_usd",
            "price_range_npr",
            "price_range_local",
            "confidence",
            "reasoning",
            "tips",
            "data_sources",
            "nearby_properties"
          ]
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response text received from the analysis model.");
    }

    const parsedResult = JSON.parse(textOutput.trim());
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Analysis API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred during pricing analysis." });
  }
});

// Serve frontend assets or mount Vite in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
