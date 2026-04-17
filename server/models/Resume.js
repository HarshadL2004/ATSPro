
import mongoose from "mongoose";

export default mongoose.model("Resume", new mongoose.Schema({
  userId: String,
  score: Number,
  grade: String,
  feedback: String,
  skills_found: {
    type: Object,
    default: {}
  },
  completeness: {
    type: Object,
    default: {}
  },
  keyword_density: {
    type: Object,
    default: {}
  },
  suggestions: {
    type: [String],
    default: []
  },
  metrics: {
    total_skills: { type: Number, default: 0 },
    completeness_percentage: { type: Number, default: 0 },
    content_quality: { type: Number, default: 0 },
    keyword_optimization: { type: Number, default: 0 }
  }
},{timestamps:true}));
