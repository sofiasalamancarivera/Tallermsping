const { readFile, writeFile } = require("node:fs/promises");
const bcrypt = require("bcryptjs");
const path = require("node:path");
 
const DB_PATH = path.join(__dirname, "db.json");
 
const cuentasIniciales = [
  {
    id: 2,
    username: "Alejandro Vargas Castillo",
    email: "alejandro.vargas@taller-msp.com",
    password: "Admin123*",
    ID_Rol: 2,
    activo: true
  },
  {
    id: 3,
    username: "Diana Carolina Ortiz Morales",
    email: "diana.ortiz@taller-msp.com",
    password: "Recep123*",
    ID_Rol: 3,
    activo: true
  },
  {
    id: 4,
    username: "Jorge Enrique Salazar Pinzón",
    email: "jorge.salazar@taller-msp.com",
    password: "Tecnico123*",
    ID_Rol: 4,
    activo: true
  },
  {
    id: 5,
    username: "Luis Alberto Rodríguez Castro",
    email: "luis.rodriguez@taller-msp.com",
    password: "Tecnico123*",
    ID_Rol: 4,
    activo: true
  },
  {
    id: 6,
    username: "Carlos Andrés Mendoza Ruiz",
    email: "CarlosMendoza@gmail.com",
    password: "Cliente123*",
    ID_Rol: 5,
    activo: true
  }
];
 
async function crearCuentasIniciales() {
  try {
    const contenido = await readFile(DB_PATH, "utf8");
    const db = JSON.parse(contenido);
 
    if (!Array.isArray(db.users)) {
      throw new Error('No existe la colección "users" en db.json');
    }
 
    for (const cuenta of cuentasIniciales) {
      const existeCorreo = db.users.some(
        usuario =>
          usuario.email.toLowerCase() === cuenta.email.toLowerCase()
      );
 
      if (existeCorreo) {
        console.log(`La cuenta ${cuenta.email} ya existe.`);
        continue;
      }
 
      const existeId = db.users.some(
        usuario => Number(usuario.id) === cuenta.id
      );
 
      if (existeId) {
        throw new Error(
          `El ID ${cuenta.id} ya está ocupado. Revisa la colección users.`
        );
      }
 
      const passwordHash = await bcrypt.hash(cuenta.password, 10);
 
      db.users.push({
        id: cuenta.id,
        username: cuenta.username,
        email: cuenta.email,
        password: passwordHash,
        ID_Rol: cuenta.ID_Rol,
        activo: cuenta.activo
      });
 
      console.log(`Cuenta creada: ${cuenta.email}`);
    }
 
    await writeFile(
      DB_PATH,
      JSON.stringify(db, null, 2),
      "utf8"
    );
 
    console.log("Cuentas iniciales procesadas correctamente.");
 
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  }
}
 
crearCuentasIniciales();