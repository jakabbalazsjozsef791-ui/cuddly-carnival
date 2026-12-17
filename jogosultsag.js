import { db } from "./db.js";

export async function belepve(req, res, next) {
  // TODO: Bearer token, session JOIN, lejárat, tiltás, req.felhasznalo, req.token, next().
  try {
    const feljlec = req.headers.authorization;
    // console.log(feljlec);

    const token = feljlec.startsWith("Bearer") ? feljlec.slice(7) : "";
    // console.log(token);

    const sql = `SELECT felhasznalok.id, felhasznalok.nev, felhasznalok.email, felhasznalok.admin, felhasznalok.tiltott  FROM felhasznalok JOIN sessionok ON felhasznalok.id = sessionok.felhasznalo_id WHERE token = ? AND lejarat > NOW()`;
    const [sorok] = await db.query(sql, [token]);
    // console.log(sorok);

    if (sorok.length === 0 || sorok[0].tiltott) {
      return res
        .status(401)
        .json({ error: "Rohadék vagy!", error2: "A session érvénytelen!" });
    }

    req.felhasznalo = sorok[0];
    req.token = token;

    next();
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Szerveroldali hiba!", error2: error.message });
  }
}

export function csakAdmin(req, res, next) {
  // TODO: admin ellenőrzése, 403 vagy next().
  res.status(403).json({ hiba: "Az admin ellenőrzés még nincs megvalósítva." });
}
