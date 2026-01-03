const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// DB 파일
const DB_PATH = path.join(__dirname, "db.json");

// db.json 없으면 생성
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({}));
}

// 메인 페이지
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// URL 생성
app.post("/shorten", (req, res) => {
  const { url, code } = req.body;

  if (!url || !code) {
    return res.status(400).send("값이 부족합니다");
  }

  const db = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  db[code] = url;
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));

  res.send(`생성됨: http://localhost:${PORT}/${code}`);
});

// ⭐ 단축 URL 접속 처리 (이게 핵심)
app.get("/:code", (req, res) => {
  const { code } = req.params;
  const db = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));

  if (db[code]) {
    let target = db[code];
    if (!target.startsWith("http")) {
      target = "https://" + target;
    }
    return res.redirect(target);
  }

  res.status(404).send("❌ 없는 주소입니다");
});

app.listen(PORT, () => {
  console.log(`서버 실행 중 👉 http://localhost:${PORT}`);
});
