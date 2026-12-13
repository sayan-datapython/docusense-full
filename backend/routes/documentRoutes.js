import express from 'express'
import multer from 'multer'
import { GoogleGenAI, Type } from '@google/genai';
import  {
  uploadDocument,
  getDocuments,
  searchDocuments,
  deleteDocument
} from "../controllers/documentController.js"

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const isPdf = file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return callback(new Error("Only PDF files are allowed."));
    }
    callback(null, true);
  }
});

router.post("/upload", upload.single("document"), uploadDocument);
router.get("/search", searchDocuments);
router.get("/", getDocuments);
router.delete("/:id", deleteDocument);
router.post('/api/search', async (req, res) => {
  const { query, documents } = req.body;
  // Expected `documents` format: 
  // [{ name: "Professional_REST_API_MERN_Handbook.pdf", pages: [{ pageNumber: 1, text: "..." }, ...] }]

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Search the following PDF documents for content relevant to the user's input: "${query}".
        Find both exact keyword matches and conceptually related sections.
        
        Documents:
        ${JSON.stringify(documents)}
      `,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          description: 'List of matching passages found in the documents.',
          items: {
            type: Type.OBJECT,
            properties: {
              documentName: { type: Type.STRING },
              pageNumber: { type: Type.INTEGER },
              matchedSnippet: {
                type: Type.STRING,
                description: 'The relevant excerpt from the page.',
              },
              relevanceReason: {
                type: Type.STRING,
                description: 'Brief note on why this matches the user query.',
              },
            },
            required: ['documentName', 'pageNumber', 'matchedSnippet', 'relevanceReason'],
          },
        },
      },
    });

    const matches = JSON.parse(response.text);
    res.json({ matches });
  } catch (error) {
    console.error('Gemini search error:', error);
    res.status(500).json({ error: 'Failed to search documents with AI.' });
  }
});

export default router;
