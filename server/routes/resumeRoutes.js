
import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import { protect } from "../middleware/auth.js";
import Resume from "../models/Resume.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/upload", protect, upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: "No file uploaded" });
    }

    const form = new FormData();
    form.append("resume", fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const headers = {
      ...form.getHeaders(),
    };

    const aiRes = await axios.post("http://127.0.0.1:8001/analyze", form, {
      headers,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    const saved = await Resume.create({
      userId: req.user.id,
      score: aiRes.data.score,
      grade: aiRes.data.grade,
      feedback: aiRes.data.feedback,
      skills_found: aiRes.data.skills_found,
      completeness: aiRes.data.completeness,
      keyword_density: aiRes.data.keyword_density,
      suggestions: aiRes.data.suggestions,
      metrics: aiRes.data.metrics,
    });

    res.json({
      ...saved.toObject(),
      skills_found: aiRes.data.skills_found,
      completeness: aiRes.data.completeness,
      keyword_density: aiRes.data.keyword_density,
      suggestions: aiRes.data.suggestions,
      metrics: aiRes.data.metrics,
    });
  } catch (error) {
    console.error("Upload error:", error.message);
    if (error.response) {
      console.error("AI service response status:", error.response.status);
      console.error("AI service response data:", error.response.data);
    }
    res.status(500).json({
      msg: error.response?.data?.detail || error.response?.data?.msg || error.message || "Upload failed",
    });
  } finally {
    if (req.file?.path) {
      fs.unlink(req.file.path, (unlinkError) => {
        if (unlinkError) {
          console.warn("Could not delete temporary upload file:", unlinkError.message);
        }
      });
    }
  }
});

router.get("/history", protect, async (req,res)=>{
  const data=await Resume.find({userId:req.user.id}).sort({createdAt: -1});
  res.json(data);
});

export default router;
