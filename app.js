// ---------- Elementos de la interfaz ----------
const btnUbicar = document.getElementById('btn-ubicar');
const btnSeguir = document.getElementById('btn-seguir');
const btnVibrar = document.getElementById('btn-vibrar');
const elCoords  = document.getElementById('coordenadas');
const elEstado  = document.getElementById('estado');

// ---------- Mapa (se crea UNA sola vez) ----------
// Vista inicial: Xicotepec de Juárez, Puebla (se reemplaza al obtener la ubicación)
const map = L.map('mapa').setView([20.2767, -97.9567], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

let marcador = null;
let watchId = null;

// Opciones de precisión (Paso 6)
const opciones = {
  enableHighAccuracy: true, // usa GPS de alta precisión
  timeout: 10000,           // máximo 10 s para responder
  maximumAge: 0             // no usar posiciones en caché
};

// ---------- Utilidades ----------
function mostrarEstado(texto, esError = false) {
  elEstado.textContent = texto;
  elEstado.classList.toggle('error', esError);
}

function actualizarPosicion(pos, zoom = true) {
  const { latitude, longitude, accuracy } = pos.coords;
  elCoords.textContent = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

  if (!marcador) {
    marcador = L.marker([latitude, longitude]).addTo(map)
      .bindPopup('Ubicación actual').openPopup();
  } else {
    marcador.setLatLng([latitude, longitude]);
  }

  if (zoom) map.setView([latitude, longitude], 16);
  else map.panTo([latitude, longitude]);

  mostrarEstado(`Precisión aproximada: ±${Math.round(accuracy)} m`);
}

// Manejo de errores (Paso 6)
function manejarError(err) {
  const mensajes = {
    1: 'Permiso denegado: autoriza el acceso a la ubicación en el navegador.',
    2: 'Posición no disponible: revisa tu señal GPS o tu red.',
    3: 'Tiempo de espera agotado: intenta de nuevo.'
  };
  mostrarEstado(mensajes[err.code] || ('Error: ' + err.message), true);
}

function haySoporte() {
  if (!('geolocation' in navigator)) {
    mostrarEstado('Tu navegador no soporta geolocalización.', true);
    return false;
  }
  return true;
}

// ---------- Paso 5: obtener ubicación una vez ----------
btnUbicar.addEventListener('click', () => {
  if (!haySoporte()) return;
  mostrarEstado('Obteniendo ubicación...');
  navigator.geolocation.getCurrentPosition(
    (pos) => actualizarPosicion(pos, true),
    manejarError,
    opciones
  );
});

// ---------- Reto: watchPosition + vibración ----------
btnSeguir.addEventListener('click', () => {
  if (!haySoporte()) return;

  if (watchId === null) {
    watchId = navigator.geolocation.watchPosition(
      (pos) => actualizarPosicion(pos, false),
      manejarError,
      opciones
    );
    btnSeguir.textContent = 'Detener seguimiento';
    btnVibrar.disabled = false;
    mostrarEstado('Seguimiento activo...');
  } else {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
    btnSeguir.textContent = 'Iniciar seguimiento';
    btnVibrar.disabled = true;
    mostrarEstado('Seguimiento detenido.');
  }
});

// Botón de vibración "al llegar al destino"
btnVibrar.addEventListener('click', () => {
  if ('vibrate' in navigator) {
    navigator.vibrate([200, 100, 200, 100, 400]);
    mostrarEstado('¡Llegaste a tu destino!');
  } else {
    mostrarEstado('Tu dispositivo/navegador no soporta la Vibration API.', true);
  }
});

// ---------- Registro del Service Worker ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then((reg) => console.log('SW registrado:', reg.scope))
      .catch((err) => console.error('Error al registrar SW:', err));
  });
}
