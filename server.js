const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const SCORES_FILE = path.join(__dirname, "data", "scores.json");

app.use(express.json());
app.use(express.static(__dirname));

async function readScores() {
  try {
    const data = await fs.readFile(SCORES_FILE, "utf8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeScores(scores) {
  await fs.mkdir(path.dirname(SCORES_FILE), { recursive: true });
  await fs.writeFile(SCORES_FILE, JSON.stringify(scores, null, 2));
}

function topScores(scores, limit = 10) {
  return [...scores].sort((a, b) => b.level - a.level).slice(0, limit);
}

app.get("/api/scores", async (req, res) => {
  const scores = await readScores();
  res.json(topScores(scores));
});

app.post("/api/scores", async (req, res) => {
  const { name, level } = req.body;

  if (!name || typeof level !== "number" || level < 1) {
    return res.status(400).json({ error: "Name and level (>= 1) are required." });
  }

  const scores = await readScores();
  scores.push({
    name: String(name).trim().slice(0, 20),
    level,
    date: new Date().toISOString(),
  });
  await writeScores(scores);
  res.json(topScores(scores));
});

app.listen(PORT, () => {
  console.log(`Simon server running at http://localhost:${PORT}`);
});
