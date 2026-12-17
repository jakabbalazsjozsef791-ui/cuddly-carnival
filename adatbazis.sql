CREATE DATABASE IF NOT EXISTS pixelgaleria CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pixelgaleria;
CREATE TABLE felhasznalok (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nev VARCHAR(100) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE,
 jelszo VARCHAR(255) NOT NULL,
 admin BOOLEAN NOT NULL DEFAULT FALSE,
 tiltott BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE sessionok (
 token CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 felhasznalo_id INT NOT NULL,
 lejarat DATETIME NOT NULL,
 FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalok(id) ON DELETE CASCADE
);
CREATE TABLE kepek (
 id INT AUTO_INCREMENT PRIMARY KEY,
 cim VARCHAR(120) NOT NULL,
 leiras VARCHAR(500) NOT NULL,
 fajl VARCHAR(255) NOT NULL,
 felhasznalo_id INT NULL,
 FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalok(id) ON DELETE SET NULL
);
INSERT INTO kepek (cim, leiras, fajl) VALUES
('Hegyek között','Egy csendes reggel a természetben.','hegy.svg'),
('Naplemente','Meleg színek a horizonton.','nap.svg'),
('Erdei ösvény','Egy kis kikapcsolódás.','erdo.svg');

INSERT INTO felhasznalok (nev,email,jelszo,admin,tiltott) VALUES
('Admin','admin@pixel.hu','$2b$10$1fKE1ysCW9SIw0nTKcoGlOvIAImXHeJmurIZk5ujcBoiRl1jES2/a',1,0),
('Kiss Anna','anna@pixel.hu','$2b$10$AsHG4GiApQFQUuaLQYocG.klKnyfYUqxIGD61q6FpRtXJL8a28RdK',0,0),
('Nagy Péter','peter@pixel.hu','$2b$10$x6wGPVNMdJBzAB82vzYLeudN4C2fC0EV6JyiwTTTeC3sqQCVV62HC',0,0),
('Szabó Gábor','gabor@pixel.hu','$2b$10$..w6ZqRLpV0LQCM6WBqqp.6aKqFQ8c23q294c1a9W6KF4ha0MoysK',0,1);
UPDATE kepek SET felhasznalo_id = 2 WHERE id = 1;
UPDATE kepek SET felhasznalo_id = 3 WHERE id = 2;
