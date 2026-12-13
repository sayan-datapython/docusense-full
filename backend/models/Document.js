
import mongoose from "mongoose";

const pageSchema = new mongoose.Schema(
  {
    pageNumber: { type: Number, required: true },
    text: { type: String, default: "" }
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    pages: { type: [pageSchema], default: [] },
    totalPages: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Document = mongoose.model("Document", documentSchema);

export default Document;
