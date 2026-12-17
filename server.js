import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import multer from "multer";
import { randomBytes } from "node:crypto";
import { unlink } from "node:fs/promises";
import { kepEllenorzes } from "./kepkezeles.js";
import { db } from "./db.js";
import { belepve, csakAdmin } from "./jogosultsag.js";
import { log } from "node:console";

const app = express();
app.use(cors());
app.use(express.json());
app.use(
  "/uploads",
  express.static("uploads", {
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
  }),
);

const feltoltes = multer({
  dest: "uploads/",
  limits: { fileSize: 5 * 1024 * 1024 },
});

app.get("/kepek", async (req, res) => {
  // TODO: Képek és szerzők lekérdezése
  try {
    const sql =
      "SELECT kepek.*, felhasznalok.nev AS 'szerzo' FROM kepek LEFT JOIN felhasznalok ON kepek.felhasznalo_id = felhasznalok.id;";
    const [kepek] = await db.query(sql);
    // console.log(kepek);

    if (kepek.length === 0) {
      return res.status(404).json({ err: "Nincs!" });
    }

    return res.status(200).json(kepek);
  } catch (err) {
    console.log(err);
    res.status(501).json({ hiba: "Még nincs megvalósítva." });
  }
});

app.post("/regisztracio", async (req, res) => {
  // TODO: Validálás, bcrypt.hash, INSERT
  try {
    const { nev, email, jelszo } = req.body;
    // console.log(nev, email, jelszo);

    if (
      typeof nev !== "string" ||
      typeof email !== "string" ||
      typeof jelszo !== "string" ||
      !nev.trim() ||
      nev.length > 100 ||
      email.length > 190 ||
      jelszo.length < 8 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      Buffer.byteLength(jelszo) > 72
    ) {
      return res.status(400).json({ error: "Rossz a megadott formátum!" });
    }

    const hash = await bcrypt.hash(jelszo, 10);

    // console.log(jelszo, hash);

    const sql =
      'INSERT INTO felhasznalok (id, nev, email, jelszo, admin, tiltott) VALUES (NULL, ?, ?, ?, "0", "0");';
    // console.log(sql);

    const [results] = await db.query(sql, [nev, email, hash]);
    // console.log(results);

    return res.status(201).json({ message: "Sikeres regisztráció!" });
  } catch (error) {
    console.log(error);
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Ez az email már foglalt." });
    }
    res.status(501).json({ hiba: "Még nincs megvalósítva." });
  }
});

app.post("/bejelentkezes", async (req, res) => {
  // TODO: bcrypt.compare, tiltás, randomBytes, session INSERT
  try {
    const { email, jelszo } = req.body;
    // console.log(email, jelszo);

    if (
      typeof email !== "string" ||
      typeof jelszo !== "string" ||
      Buffer.byteLength(jelszo) > 72
    ) {
      return res.status(400).json({ error: "Hibás adatok!" });
    }

    const sql = "SELECT * FROM felhasznalok WHERE email = ?";

    const [result] = await db.query(sql, [email.toLowerCase()]);
    // console.log(result);
    const felhasznalo = result[0];
    // console.log(felhasznalo);

    if (!felhasznalo || !(await bcrypt.compare(jelszo, felhasznalo.jelszo))) {
      return res.status(401).json({ error: "Hibás adatok!" });
    }

    if (felhasznalo.tiltott === 1) {
      return res.status(403).json({ error: "Le vagy tiltva te getha!" });
    }

    const token = randomBytes(32).toString("hex");
    // console.log(token);

    const sql2 =
      "INSERT INTO `sessionok` (`token`, `felhasznalo_id`, `lejarat`) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 DAY))";

    const [session] = await db.query(sql2, [token, felhasznalo.id]);
    console.log(session);

    return res
      .status(201)
      .json({ message: "Sikeres bejelentkezés!", token: token });
  } catch (error) {
    console.log(error);
    res.status(501).json({ hiba: "Még nincs megvalósítva." });
  }
});

app.get("/session", belepve, async (req, res) => {
  // TODO: Aktuális felhasználó
  try {
    return res
      .status(200)
      .json({
        user: req.felhasznalo,
        response: "A session érvényes, és nem vagy rohadék!",
      });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.delete("/kijelentkezes", belepve, async (req, res) => {
  // TODO: Session törlése
  try {
    const sql = 'DELETE FROM sessionok WHERE `sessionok`.`token` = ?'
    const [sorok] = await db.query(sql, [req.token]);

    return res.status(200).json({ response: "Sikeres kijelentkezés!"})
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Hiba!" })
  }
});

app.post("/kepek", belepve, feltoltes.single("kep"), async (req, res) => {
  // TODO: Kép mentése, kepEllenorzes, INSERT
  if (req.file) await unlink(req.file.path);
  res.status(501).json({ hiba: "Még nincs megvalósítva." });
});

app.get("/admin/felhasznalok", belepve, csakAdmin, async (req, res) => {
  // TODO: Lista jelszó nélkül
  res.status(501).json({ hiba: "Még nincs megvalósítva." });
});

app.patch("/admin/felhasznalok/:id", belepve, csakAdmin, async (req, res) => {
  // TODO: Tiltás vagy feloldás, session törlése
  res.status(501).json({ hiba: "Még nincs megvalósítva." });
});

app.delete("/admin/felhasznalok/:id", belepve, csakAdmin, async (req, res) => {
  // TODO: Felhasználó törlése
  res.status(501).json({ hiba: "Még nincs megvalósítva." });
});

app.use((hiba, req, res, next) => {
  if (hiba instanceof multer.MulterError)
    return res
      .status(400)
      .json({ hiba: "A feltöltés hibás, maximum 5 MB engedélyezett." });
  console.error(hiba);
  res.status(500).json({ hiba: "Szerverhiba." });
});
app.listen(9000, () => console.log("Backend: http://localhost:9000"));
