document.addEventListener('DOMContentLoaded', () => {
  inicializarUsuariosPorDefecto();

  // --- registro ---
  const formRegistro = document.getElementById('formRegistro');
  if (formRegistro) {
    formRegistro.addEventListener('submit', (e) => {
      e.preventDefault();

      const nombreInput = document.getElementById('regNombre');
      const emailInput = document.getElementById('regEmail');
      const passwordInput = document.getElementById('regPassword');
      const rolInput = document.getElementById('regRol');
      const alerta = document.getElementById('alertaRegistro');

      if (!nombreInput || !emailInput || !passwordInput || !rolInput) return;

      const nombre = nombreInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;
      const rol = rolInput.value.trim().toLowerCase();

      const usuarios = obtenerUsuarios();

      if (usuarios.some(u => u.email.toLowerCase() === email)) {
        mostrarAlerta(alerta, 'Este correo electrónico ya está registrado.', 'error');
        return;
      }

      const nuevoUsuario = { nombre, email, password, rol };
      usuarios.push(nuevoUsuario);
      localStorage.setItem('msp_usuarios', JSON.stringify(usuarios));
      localStorage.setItem('msp_sesion', JSON.stringify(nuevoUsuario));

      mostrarAlerta(alerta, 'Registro exitoso', 'success');
      setTimeout(() => {
        redirigirPorRol(rol);
      }, 800);
    });
  }

  // --- Login ---
  const formLogin = document.getElementById('formLogin');
  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();

      const emailInput = document.getElementById('loginEmail');
      const passwordInput = document.getElementById('loginPassword');
      const alerta = document.getElementById('alertaLogin');

      if (!emailInput || !passwordInput) return;

      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;

      const usuarios = obtenerUsuarios();
      const usuarioValido = usuarios.find(
        u => u.email.toLowerCase() === email && u.password === password
      );

      if (!usuarioValido) {
        mostrarAlerta(alerta, 'Correo o contraseña incorrectos.', 'error');
        return;
      }

      const sesionNormalizada = {
        ...usuarioValido,
        email: usuarioValido.email.toLowerCase(),
        rol: (usuarioValido.rol || 'usuario').trim().toLowerCase()
      };

      localStorage.setItem('msp_sesion', JSON.stringify(sesionNormalizada));
      redirigirPorRol(sesionNormalizada.rol);
    });
  }

  // --- Dashboard ---
  const paginaRol = document.body.getAttribute('data-rol');
  if (paginaRol) {
    const rolEsperado = paginaRol.trim().toLowerCase();
    const sesion = obtenerSesion();

    if (!sesion || (sesion.rol || '').trim().toLowerCase() !== rolEsperado) {
      window.location.href = 'login.html';
      return;
    }

    const nombreUsuarioSpan = document.getElementById('nombreUsuarioActivo');
    if (nombreUsuarioSpan) {
      nombreUsuarioSpan.textContent = sesion.nombre || 'Usuario';
    }
  }

  // --- CERRAR SESIÓN ---
  const btnLogout = document.getElementById('btnLogout');
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      localStorage.removeItem('msp_sesion');
      window.location.href = 'index.html';
    });
  }
});

function inicializarUsuariosPorDefecto() {
  const usuarios = obtenerUsuarios();
  let modificado = false;

  const defaults = [
    {
      nombre: 'Administrador MSP',
      email: 'alejandro.vargas@taller-msp.com',
      password: 'Admin123*',
      rol: 'admin'
    },
    {
      nombre: 'Super Administrador MSP',
      email: 'SuperAdmin@taller-msp.com',
      password: 'SuperAdmin26',
      rol: 'superadmin'
    },
    {
      nombre: 'Diana Ortiz Recepcionista',
      email: 'diana.ortiz@taller-msp.com',
      password: 'Recep123*',
      rol: 'recepcionista'
    },
    {
      nombre: 'Jorge Salazar Tecnico 1',
      email: 'jorge.salazar@taller-msp.com',
      password: 'Tecnico123*',
      rol: 'tecnico'
    },
    {
      nombre: 'Luis Rodríguez Tecnico 2',
      email: 'luis.rodriguez@taller-msp.com',
      password: 'Tecnico123*',
      rol: 'tecnico'
    },
    {
      nombre: 'Carlos Andrés Mendoza Ruiz Cliente',
      email: 'CarlosMendoza@gmail.com',
      password: 'Cliente123*',
      rol: 'cliente'
    }
];

  defaults.forEach(def => {
    if (!usuarios.some(u => (u.email || '').toLowerCase() === def.email)) {
      usuarios.push(def);
      modificado = true;
    }
  });

  if (modificado) {
    localStorage.setItem('msp_usuarios', JSON.stringify(usuarios));
  }
}

function obtenerUsuarios() {
  try {
    const data = JSON.parse(localStorage.getItem('msp_usuarios'));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function obtenerSesion() {
  try {
    return JSON.parse(localStorage.getItem('msp_sesion'));
  } catch {
    return null;
  }
}

function redirigirPorRol(rol) {
  const rolLimpio = (rol || 'usuario').trim().toLowerCase();
  const rutas = {
    superadmin: 'dashboard-superadmin.html',
    admin: 'dashboard-admin.html',
    recepcionista: 'dashboard-recep.html',
    tecnico: 'dashboard-tecnico.html',
    usuario: 'dashboard-usuario.html'
  };
  window.location.href = rutas[rolLimpio] || 'dashboard-usuario.html';
}

function mostrarAlerta(elemento, mensaje, tipo) {
  if (!elemento) return;
  elemento.textContent = mensaje;
  elemento.className = `alert alert-${tipo}`;
  elemento.style.display = 'block';
}