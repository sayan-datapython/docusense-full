import pdf from "pdf-parse/lib/pdf-parse.js";
import Document from "../models/Document.js";
import { GoogleGenAI, Type } from "@google/genai";


// Upload a PDF and save the text from each page in MongoDB.
async function uploadDocument(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please choose a PDF file." });
    }

    const pages = [];

    // pdf-parse calls this function once for each PDF page.
    await pdf(req.file.buffer, {
      pagerender: async (pageData) => {
        const content = await pageData.getTextContent();
        const pageText = content.items
          .map((item) => (typeof item.str === "string" ? item.str : ""))
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        pages.push({
          pageNumber: pageData.pageIndex + 1,
          text: pageText
        });

        return pageText;
      }
    });

    // A PDF may contain pages with no extractable text.
    pages.sort((a, b) => a.pageNumber - b.pageNumber);

    const savedDocument = await Document.create({
      originalName: req.file.originalname,
      pages,
      totalPages: pages.length
    });

    return res.status(201).json({
      message: "PDF uploaded and processed successfully.",
      document: {
        _id: savedDocument._id,
        originalName: savedDocument.originalName,
        totalPages: savedDocument.totalPages,
        createdAt: savedDocument.createdAt
      }
    });
  } catch (error) {
    console.error("PDF upload error:", error);
    return res.status(500).json({
      message: "Could not read this PDF. It may be damaged, password-protected, or scanned."
    });
  }
}

// Return the user's uploaded document list.
async function getDocuments(req, res) {
  try {
    const documents = await Document.find()
      .select("originalName totalPages createdAt")
      .sort({ createdAt: -1 });

    return res.json({ documents });
  } catch (error) {
    console.error("Get documents error:", error);
    return res.status(500).json({ message: "Could not load documents." });
  }
}

// Find matching paragraphs and return the source document and page number.
async function searchDocuments(req, res) {
  try {

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: "GEMINI_API_KEY is missing in backend .env" });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const { query, documentId } = req.query;

    if (!query || !query.trim()) {
      return res.status(400).json({ message: "Search query is required." });
    }

    // 1. Fetch either the selected document or all documents from MongoDB
    const filter = documentId ? { _id: documentId } : {};
    const docs = await Document.find(filter).lean();

    if (!docs.length) {
      return res.json({ results: [] });
    }

    // 2. Prepare a clean payload of documents & pages for Gemini
    // (Adjust `doc.pages` / `doc.originalName` if your Mongoose schema uses different field names)
   const docsPayload = docs.map((doc) => ({
      documentId: doc._id.toString(),
      documentName: doc.originalName,
      pages: doc.pages,
    }));

    // 3. Ask Gemini to find exact AND semantic matches
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
        You are a document search engine. Search the provided PDF documents for the user's query: "${query.trim()}".
        Find both exact keyword/phrase matches and conceptually related sections that answer or relate to the user's input.
        Return the exact text snippet from the page where the match occurs.

        Documents:
        ${JSON.stringify(docsPayload)}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "Matching passages found across the documents.",
          items: {
            type: Type.OBJECT,
            properties: {
              documentId: { type: Type.STRING },
              documentName: { type: Type.STRING },
              pageNumber: { type: Type.INTEGER },
              text: {
                type: Type.STRING,
                description: "Relevant excerpt from that page containing the match.",
              },
            },
            required: ["documentId", "documentName", "pageNumber", "text"],
          },
        },
      },
    });

    const rawResults = JSON.parse(response.text);

    const results = rawResults.map((item) => ({
      ...item,
      snippet: item.text,
      paragraph: item.text,
      matchedText: item.text,
      excerpt: item.text,
      content: item.text,
    }));

    // 4. Return `{ results }` to match `setResults(response.data.results || [])` in App.jsx
    return res.json({ results });
  } catch (error) {
    console.error("AI Search error:", error);
    return res.status(500).json({ message: "AI search failed. Please try again." });
  }
}

async function deleteDocument(req, res) {
  try {
    const deleted = await Document.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Document was not found." });
    }

    return res.json({ message: "Document deleted successfully." });
  } catch (error) {
    return res.status(400).json({ message: "Could not delete this document." });
  }
}

export {
  uploadDocument,
  getDocuments,
  searchDocuments,
  deleteDocument
};
