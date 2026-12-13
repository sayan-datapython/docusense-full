# DocuSense – MERN PDF Search

A beginner-friendly MERN application. Upload a PDF, extract text page by page, search for words or phrases, and view matching passages with their page numbers.

## Requirements
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## 1. Start the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set `MONGO_URI`.

```bash
npm run dev
```

Backend: http://localhost:5000

## 2. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173).

## API routes
- `POST /api/documents/upload` – upload one PDF; form field name: `document`
- `GET /api/documents` – list uploaded documents
- `GET /api/documents/search?query=remote` – search all documents
- `GET /api/documents/search?query=remote&documentId=...` – search one document
- `DELETE /api/documents/:id` – delete a document

## Notes
- This starter extracts text from text-based PDFs. Scanned PDFs need OCR, which is not included yet.
- PDF page extraction is done with `pdf-parse`'s page renderer and each page is stored separately.
- This is a local development starter. Add authentication, per-user document permissions, rate limits, stronger file validation, and cloud file storage before production use.
- Search currently uses case-insensitive keyword/phrase matching. Semantic search and AI summaries can be added next.
