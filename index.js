import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

let quiz = [];
let currentQuestion = {};
let totalCorrect = 0;

// database
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "python_quiz",
  password: "L1kh1th@2005",
  port: 5432,
});

db.connect();

db.query("SELECT * FROM questions_answers", (err, res) => {
  if (err) {
    console.error("Error executing query", err.stack);
  } else {
    quiz = res.rows;
    console.log("Quiz loaded:", quiz.length);
  }
});

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// view engine
app.set("view engine", "ejs");

// GET route
app.get("/", (req, res) => {
  totalCorrect = 0;
  nextQuestion();
  res.render("index.ejs", { question: currentQuestion });
});

// POST route
app.post("/submit", (req, res) => {
  const answer = req.body.answer.trim();
  let isCorrect = false;

  if (
    currentQuestion.answer.toLowerCase().trim() ===
    answer.toLowerCase()
  ) {
    totalCorrect++;
    isCorrect = true;
  }

  nextQuestion();

  res.render("index.ejs", {
    question: currentQuestion,
    wasCorrect: isCorrect,
    totalScore: totalCorrect,
  });
});

// helper
function nextQuestion() {
  if (quiz.length === 0) return;

  const randomIndex = Math.floor(Math.random()*quiz.length);
  currentQuestion = quiz[randomIndex];
}

// server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
