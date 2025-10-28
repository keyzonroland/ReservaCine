# ReservaCine

Gestión de Reservas en un Cine — proyecto de ejemplo para gestionar reservas de asientos en una sala de cine usando JavaScript, HTML y CSS.

Contenido:

- `index.html` — página principal con la interfaz.
- `css/styles.css` — estilos de la aplicación.
- `js/app.js` — lógica de los objetos `Cine` y `Sala` y la UI.
- `assets/logo.svg` — logo simple.

Cómo usar

1. Abrir `index.html` en tu navegador (doble clic o "abrir con" desde tu editor).
2. Seleccionar una sala en el desplegable.
3. Hacer click sobre un asiento para reservarlo (cambia de color).
4. Hacer click sobre un asiento reservado para cancelar la reserva.
5. Usar "Simular reservas" para ejecutar una secuencia de prueba.

Descripción técnica

- El objeto `Sala` contiene `asientos`, `disponibles` y `reservados`, y métodos:
  - `reservarAsiento(asiento)` — mueve un asiento de `disponibles` a `reservados`.
  - `cancelarReserva(asiento)` — mueve un asiento de `reservados` a `disponibles`.
  - `mostrarDisponibles()` — devuelve una copia de los asientos disponibles.
- El objeto `Cine` mantiene una lista de `salas` y permite buscarlas por id.

Mejoras incluidas

- Heurística mejorada: la IA local elige asientos que minimizan la creación de "huecos aislados" (asientos sueltos entre reservados).
- Reservas de grupo: puedes especificar un tamaño de grupo y reservar el bloque contiguo óptimo disponible.
- Persistencia: el estado de reservas se guarda en `localStorage` (clave `reservaCine_state_v1`) para conservar reservas entre recargas.

Publicar en GitHub

Para subir a GitHub desde la carpeta del proyecto puedes ejecutar:

```bash
git init
git branch -M main
git remote add origin https://github.com/keyzonroland/ReservaCine.git
git add .
git commit -m "Initial commit: ReservaCine — heurística y persistencia"
git pull --rebase origin main
git push -u origin main
```

Si el `pull` falla por historiales no relacionados, usa `git pull --allow-unrelated-histories origin main` y resuelve conflictos.

Licencia

Este proyecto es un ejemplo educativo.
