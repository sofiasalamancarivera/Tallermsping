
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
 
const rutaDB = path.join(__dirname, "db.json");
 
const db = JSON.parse(
    fs.readFileSync(rutaDB, "utf8")
);
 
const correoSuperAdmin = "SuperAdmin@taller-msp.com";
 
const existeAdmin = db.users.some(
    user => user.email === correoSuperAdmin
);
 
if (!existeAdmin) {
 
    const passwordHash = bcrypt.hashSync(
        "SuperAdmin26",
        12
    );
 
    db.users.push({
        id: 1,
        username: "SuperAdmin Taller MSP",
        email: correoSuperAdmin,
        password: passwordHash,
        ID_Rol: 1,
        activo: true
    });
 
    fs.writeFileSync(
        rutaDB,
        JSON.stringify(db, null, 2)
    );
 
    console.log("SuperAdmin inicial creado.");
 
} else {
 
    console.log("El SuperAdmin ya existe.");
 
}