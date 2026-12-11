// --- LÓGICA RECUPERAR CONTRASEÑA ---
const formRecuperar = document.getElementById('formRecuperar');
const formNuevaPassword = document.getElementById('formNuevaPassword');
let correoEnRecuperacion = '';

if (formRecuperar) {
  formRecuperar.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('recEmail').value.trim().toLowerCase();
    const alerta = document.getElementById('alertaRecuperar');
    const usuarios = obtenerUsuarios();

    const existe = usuarios.some(u => (u.email || '').toLowerCase() === email);
    if (!existe) {
      mostrarAlerta(alerta, 'No existe una cuenta registrada con ese correo.', 'error');
      return;
    }

    correoEnRecuperacion = email;
    formRecuperar.style.display = 'none';
    if (formNuevaPassword) {
      formNuevaPassword.style.display = 'block';
    }
    mostrarAlerta(alerta, 'Correo verificado. Define tu nueva contraseña.', 'success');
  });
}

if (formNuevaPassword) {
  formNuevaPassword.addEventListener('submit', (e) => {
    e.preventDefault();
    const nueva = document.getElementById('recNuevaPassword').value;
    const confirmar = document.getElementById('recConfirmarPassword').value;
    const alerta = document.getElementById('alertaRecuperar');

    if (nueva !== confirmar) {
      mostrarAlerta(alerta, 'Las contraseñas no coinciden.', 'error');
      return;
    }

    const usuarios = obtenerUsuarios().map(u => {
      if ((u.email || '').toLowerCase() === correoEnRecuperacion) {
        return { ...u, password: nueva };
      }
      return u;
    });

    localStorage.setItem('msp_usuarios', JSON.stringify(usuarios));
    formNuevaPassword.style.display = 'none';
    mostrarAlerta(alerta, 'Contraseña actualizada. Ya puedes iniciar sesión.', 'success');
  });
}
