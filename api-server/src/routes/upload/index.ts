import { Router } from "express";
import { v2 as cloudinary } from "cloudinary";

const router = Router();

const isConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

router.post("/", async (req, res) => {
  if (!isConfigured) {
    res.status(503).json({ error: "Cloudinary not configured" });
    return;
  }

  try {
    const { base64, mimeType = "image/jpeg" } = req.body as {
      base64?: string;
      mimeType?: string;
    };

    if (!base64) {
      res.status(400).json({ error: "base64 image data is required" });
      return;
    }

    const dataUri = `data:${mimeType};base64,${base64}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: "hairiq/scans",
      resource_type: "image",
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    });

    res.json({
      secureUrl: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
    });
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    res.status(500).json({ error: "Image upload failed" });
  }
});

export default router;
