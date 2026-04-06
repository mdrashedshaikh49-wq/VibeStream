import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for video storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    console.log("Uploading file:", file.originalname, "Mimetype:", file.mimetype);
    // Allow all files for now to debug upload issues
    cb(null, true);
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- Anti-Fraud Middleware ---
  const ipRequests: Record<string, { count: number; lastReset: number }> = {};
  const blockedIPs = new Set<string>();

  app.use((req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] as string || 'unknown';
    
    if (blockedIPs.has(ip)) {
      return res.status(403).json({ error: "Access denied: Suspicious activity detected." });
    }

    const now = Date.now();
    const windowMs = 60000; // 1 minute
    const maxRequests = 100; // Max 100 requests per minute

    if (!ipRequests[ip]) {
      ipRequests[ip] = { count: 1, lastReset: now };
    } else {
      if (now - ipRequests[ip].lastReset > windowMs) {
        ipRequests[ip] = { count: 1, lastReset: now };
      } else {
        ipRequests[ip].count++;
      }
    }

    if (ipRequests[ip].count > maxRequests) {
      console.warn(`IP ${ip} exceeded rate limit. Blocking...`);
      blockedIPs.add(ip);
      return res.status(429).json({ error: "Rate limit exceeded. Suspicious activity detected." });
    }

    next();
  });

  // --- API Routes ---
  app.post("/api/fraud/check", (req, res) => {
    const { type, behavior, viewerUid } = req.body;
    
    // Simple bot detection logic
    // 1. Check if click was too fast (e.g., < 100ms after impression)
    // 2. Check for lack of mouse movement (simulated)
    // 3. Check for repetitive patterns
    
    const isBot = behavior?.isBot || false;
    const clickSpeed = behavior?.clickSpeed || 0;
    
    if (isBot || (type === 'click' && clickSpeed < 200)) {
      console.warn(`Fraud detected for user ${viewerUid}: Bot-like behavior.`);
      return res.json({ status: 'fraud', reason: 'Bot behavior detected' });
    }

    res.json({ status: 'ok' });
  });

  // --- Video Hosting Routes ---
  app.post("/api/upload", (req, res, next) => {
    upload.single("video")(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        // A Multer error occurred when uploading.
        return res.status(400).json({ error: err.message });
      } else if (err) {
        // An unknown error occurred when uploading.
        return res.status(400).json({ error: err.message });
      }
      // Everything went fine.
      next();
    });
  }, (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No video file uploaded." });
    }

    const videoUrl = `/uploads/${req.file.filename}`;
    res.json({ 
      status: "success", 
      videoUrl,
      filename: req.file.filename,
      size: req.file.size
    });
  });

  // Serve uploaded videos statically
  app.use("/uploads", express.static(uploadsDir));

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
