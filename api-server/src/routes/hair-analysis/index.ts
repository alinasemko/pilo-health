import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { photos, profile } = req.body as {
      photos: Array<{ base64: string; type: "overall" | "scalp" | "hair" }>;
      profile?: {
        name?: string;
        hairType?: string;
        scalpType?: string;
        concerns?: string[];
      };
    };

    if (!photos || !Array.isArray(photos) || photos.length === 0) {
      res.status(400).json({ error: "At least one photo is required" });
      return;
    }

    const profileContext = profile
      ? `User's hair profile:
- Hair type: ${profile.hairType ?? "unknown"}
- Scalp type: ${profile.scalpType ?? "unknown"}
- Concerns: ${profile.concerns?.join(", ") ?? "none specified"}`
      : "";

    const imageMessages = photos.map((photo) => ({
      type: "image_url" as const,
      image_url: {
        url: `data:image/jpeg;base64,${photo.base64}`,
        detail: "high" as const,
      },
    }));

    const photoLabels = photos
      .map((p, i) => `Image ${i + 1}: ${p.type} view`)
      .join(", ");

    const systemPrompt = `You are an expert hair health analyst. Analyze the provided hair photos and return a JSON object with numeric scores and specific recommendations.

${profileContext}

You must respond with ONLY valid JSON in exactly this format:
{
  "score": <integer 0-100, overall hair health score>,
  "scalpHealth": <integer 0-100, scalp condition score>,
  "hairStrength": <integer 0-100, hair strand strength score>,
  "moisture": <integer 0-100, moisture and hydration score>,
  "damage": <integer 0-100, hair damage score where 100 means no damage>,
  "consistency": <integer 0-100, evenness and texture consistency>,
  "summary": "<1-2 sentences describing the key findings>",
  "recommendations": ["<specific actionable recommendation>", ...]
}

Scoring guidelines:
- 80-100: Excellent condition
- 60-79: Good, minor improvements possible
- 40-59: Moderate issues, attention needed
- 0-39: Poor condition, significant care required

Provide 3-5 specific, actionable recommendations tailored to what you observe in the photos and the user's hair profile. Do not include generic advice — be specific to what you see.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 1024,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Please analyze these hair photos (${photoLabels}) and return your assessment as JSON.`,
            },
            ...imageMessages,
          ],
        },
      ],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    const analysis = JSON.parse(content);

    const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));
    const result = {
      score: clamp(analysis.score ?? 60),
      scalpHealth: clamp(analysis.scalpHealth ?? 60),
      hairStrength: clamp(analysis.hairStrength ?? 60),
      moisture: clamp(analysis.moisture ?? 60),
      damage: clamp(analysis.damage ?? 60),
      consistency: clamp(analysis.consistency ?? 60),
      summary: String(analysis.summary ?? "Analysis complete."),
      recommendations: Array.isArray(analysis.recommendations)
        ? analysis.recommendations.map(String).slice(0, 5)
        : [],
    };

    res.json(result);
  } catch (err) {
    console.error("Hair analysis error:", err);
    res.status(500).json({ error: "Failed to analyze hair photos" });
  }
});

export default router;
