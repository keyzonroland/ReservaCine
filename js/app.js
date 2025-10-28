// Objetos Cine y Sala
class Sala {
  constructor(id, rows = 5, cols = 8) {
    this.id = id;
    this.rows = rows;
    this.cols = cols;
    this.asientos = [];
    this.disponibles = [];
    this.reservados = [];
    this._initAsientos();
  }

  _initAsientos() {
    for (let r = 0; r < this.rows; r++) {
      const letter = String.fromCharCode(65 + r);
      for (let c = 1; c <= this.cols; c++) {
        const id = `${letter}${c}`;
        this.asientos.push(id);
        this.disponibles.push(id);
      }
    }
  }

  reservarAsiento(asiento) {
    const idx = this.disponibles.indexOf(asiento);
    if (idx === -1) return false; // no disponible
    this.disponibles.splice(idx, 1);
    this.reservados.push(asiento);
    return true;
  }

  cancelarReserva(asiento) {
    const idx = this.reservados.indexOf(asiento);
    if (idx === -1) return false; // no está reservado
    this.reservados.splice(idx, 1);
    this.disponibles.push(asiento);
    this.disponibles.sort((a,b)=>{
      const ra = a.charCodeAt(0), rb = b.charCodeAt(0);
      const ca = parseInt(a.slice(1)), cb = parseInt(b.slice(1));
      if (ra!==rb) return ra-rb; return ca-cb;
    });
    return true;
  }

  mostrarDisponibles() {
    return [...this.disponibles];
  }
}

class Cine {
  constructor(nombre, capacidadPorSala = 40) {
    this.nombre = nombre;
    this.salas = [];
    this.capacidadPorSala = capacidadPorSala;
  }

  addSala(sala) {
    this.salas.push(sala);
  }

  findSala(id) {
    return this.salas.find(s => s.id === id);
  }
}

// --- UI y simulación ---
document.addEventListener('DOMContentLoaded', ()=>{
  const cine = new Cine('Cine Local');
  const sala1 = new Sala('Sala 1',5,8);
  const sala2 = new Sala('Sala 2',4,7);
  cine.addSala(sala1);
  cine.addSala(sala2);

  // Elementos
  const salaSelect = document.getElementById('sala-select');
  const seatsContainer = document.getElementById('seats');
  const disponiblesList = document.getElementById('disponibles-list');
  const reservadosList = document.getElementById('reservados-list');
  const simularBtn = document.getElementById('simular-btn');
  const cineName = document.getElementById('cine-name');

  cineName.textContent = cine.nombre;

  // poblar select
  cine.salas.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.id + ` (${s.asientos.length} asientos)`;
    salaSelect.appendChild(opt);
  });

  function renderSala(sala){
    // render seats
    seatsContainer.innerHTML = '';
    // Set grid columns based on sala.cols
    seatsContainer.style.gridTemplateColumns = `repeat(${sala.cols},48px)`;
    sala.asientos.forEach(id => {
      const btn = document.createElement('button');
      btn.className = 'seat';
      btn.textContent = id;
      btn.dataset.asiento = id;
      btn.dataset.sala = sala.id;
      if (sala.reservados.includes(id)) btn.classList.add('reserved');
      seatsContainer.appendChild(btn);
    });
    updateLists(sala);
    // update counts
    const info = document.querySelector('.info');
    if (info){
      const counts = info.querySelector('#counts');
      if (counts) counts.textContent = `${sala.disponibles.length} disponibles • ${sala.reservados.length} reservados`;
    }
  }

  function updateLists(sala){
    disponiblesList.innerHTML = '';
    reservadosList.innerHTML = '';
    sala.mostrarDisponibles().forEach(a => {
      const li = document.createElement('li'); li.textContent = a; disponiblesList.appendChild(li);
    });
    sala.reservados.slice().sort().forEach(a => {
      const li = document.createElement('li'); li.textContent = a; reservadosList.appendChild(li);
    });
  }

  // click seat
  seatsContainer.addEventListener('click', e => {
    if (!e.target.matches('.seat')) return;
    const asiento = e.target.dataset.asiento;
    const salaId = salaSelect.value;
    const sala = cine.findSala(salaId);
    if (!sala) return;
    if (sala.disponibles.includes(asiento)){
      const ok = sala.reservarAsiento(asiento);
      if (ok){
        e.target.classList.add('reserved');
      }
    } else if (sala.reservados.includes(asiento)){
      const ok = sala.cancelarReserva(asiento);
      if (ok){
        e.target.classList.remove('reserved');
      }
    }
    updateLists(sala);
  });

  // cambiar sala
  salaSelect.addEventListener('change', ()=>{
    const sala = cine.findSala(salaSelect.value);
    if (sala) renderSala(sala);
  });

  // simulación: reservar algunos asientos, cancelar uno
  simularBtn.addEventListener('click', ()=>{
    const sala = cine.findSala(salaSelect.value);
    if (!sala) return;
    // datos de prueba
    const prueba = [ 'A1','A2','B3','C4','D1' ];
    prueba.forEach(a => sala.reservarAsiento(a));
    // cancelar uno
    sala.cancelarReserva('B3');
    renderSala(sala);
    alert('Simulación completa: se reservaron A1, A2, C4, D1 y se canceló B3.');
  });

  // --- Simulación continua aleatoria pero con sentido ---
  const startSimBtn = document.getElementById('start-sim-btn');
  const stopSimBtn = document.getElementById('stop-sim-btn');
  const simSpeed = document.getElementById('sim-speed');
  const simSpeedLabel = document.getElementById('sim-speed-label');
  let simInterval = null;

  simSpeed.addEventListener('input', ()=>{
    simSpeedLabel.textContent = simSpeed.value + ' ms';
    if (simInterval) {
      clearInterval(simInterval);
      simInterval = setInterval(simulationStep, parseInt(simSpeed.value));
    }
  });

  startSimBtn.addEventListener('click', ()=>{
    if (simInterval) return;
    startSimBtn.disabled = true; stopSimBtn.disabled = false;
    simInterval = setInterval(simulationStep, parseInt(simSpeed.value));
  });

  stopSimBtn.addEventListener('click', ()=>{
    if (!simInterval) return;
    clearInterval(simInterval); simInterval = null;
    startSimBtn.disabled = false; stopSimBtn.disabled = true;
  });

  // Mejor heurística: elegir asiento que minimice "huecos aislados" (runs de longitud 1)
  function pickSeatWithHeuristic(sala){
    const rows = {};
    sala.asientos.forEach(id => {
      const row = id.charAt(0);
      if (!rows[row]) rows[row] = new Array(sala.cols).fill(false);
    });
    sala.asientos.forEach(id => {
      const row = id.charAt(0);
      const col = parseInt(id.slice(1),10)-1;
      rows[row][col] = sala.disponibles.includes(id);
    });

    function countIsolatedIfReserve(candidate){
      const r = candidate.charAt(0);
      const c = parseInt(candidate.slice(1),10)-1;
      let isolated = 0;
      for (const row in rows){
        const arr = rows[row].slice();
        if (row === r) arr[c] = false; // simular reserva
        let run = 0;
        for (let i=0;i<arr.length;i++){
          if (arr[i]) run++; else { if (run===1) isolated++; run=0; }
        }
        if (run===1) isolated++;
      }
      return isolated;
    }

    let best = null;
    let bestScore = null;
    const center = (sala.cols-1)/2;
    for (const candidate of sala.disponibles){
      const isolated = countIsolatedIfReserve(candidate);
      const col = parseInt(candidate.slice(1),10)-1;
      const dist = Math.abs(col - center);
      const score = [isolated, dist];
      if (best === null || score[0] < bestScore[0] || (score[0]===bestScore[0] && score[1]<bestScore[1])){
        best = candidate; bestScore = score;
      }
    }
    return best;
  }

  function simulationStep(){
    const sala = cine.findSala(salaSelect.value);
    if (!sala) return;
    const doReserve = Math.random() < 0.7;
    if (doReserve && sala.disponibles.length>0){
      const asiento = pickSeatWithHeuristic(sala);
      if (asiento) sala.reservarAsiento(asiento);
    } else if (sala.reservados.length>0){
      const a = sala.reservados[Math.floor(Math.random()*sala.reservados.length)];
      sala.cancelarReserva(a);
    }
    renderSala(sala);
  }

  // --- Persistencia en localStorage ---
  const STORAGE_KEY = 'reservaCine_state_v1';
  function saveState(){
    const payload = {};
    cine.salas.forEach(s => { payload[s.id] = { reservados: s.reservados.slice() }; });
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); }catch(e){ }
  }

  function loadState(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const payload = JSON.parse(raw);
      cine.salas.forEach(s => {
        if (payload[s.id] && Array.isArray(payload[s.id].reservados)){
          s.reservados = [];
          s.disponibles = s.asientos.slice();
          payload[s.id].reservados.forEach(a => {
            if (s.disponibles.includes(a)){
              s.reservados.push(a);
              const idx = s.disponibles.indexOf(a);
              if (idx!==-1) s.disponibles.splice(idx,1);
            }
          });
        }
      });
    }catch(e){ }
  }

  // hook save after operations
  const originalReservar = Sala.prototype.reservarAsiento;
  Sala.prototype.reservarAsiento = function(asiento){
    const ok = originalReservar.call(this, asiento);
    if (ok) saveState();
    return ok;
  };
  const originalCancelar = Sala.prototype.cancelarReserva;
  Sala.prototype.cancelarReserva = function(asiento){
    const ok = originalCancelar.call(this, asiento);
    if (ok) saveState();
    return ok;
  };

  // aplicar estado guardado (si existe)
  loadState();

  // iniciar con la primera sala
  if (cine.salas.length) {
    salaSelect.value = cine.salas[0].id;
    renderSala(cine.salas[0]);
  }

  // --- Reservar grupo (busca bloque contiguo óptimo) ---
  const reserveGroupBtn = document.getElementById('reserve-group-btn');
  const groupSizeInput = document.getElementById('group-size');
  reserveGroupBtn.addEventListener('click', ()=>{
    const sala = cine.findSala(salaSelect.value);
    if (!sala) return;
    const size = Math.max(1, Math.min(parseInt(groupSizeInput.value,10)||1, sala.cols));
    function findBlock(){
      const rows = {};
      sala.asientos.forEach(id=>{
        const row = id.charAt(0);
        if (!rows[row]) rows[row] = new Array(sala.cols).fill(false);
        const col = parseInt(id.slice(1),10)-1;
        rows[row][col] = sala.disponibles.includes(id);
      });
      const candidates = [];
      for (const r in rows){
        const arr = rows[r];
        for (let i=0;i+size<=arr.length;i++){
          let ok=true; for (let k=0;k<size;k++){ if (!arr[i+k]){ ok=false; break; } }
          if (ok){
            const copy = arr.slice(); for (let k=0;k<size;k++) copy[i+k]=false;
            let isolated=0, run=0;
            for (let j=0;j<copy.length;j++){ if (copy[j]) run++; else { if (run===1) isolated++; run=0; } }
            if (run===1) isolated++;
            candidates.push({row:r,start:i,isolated});
          }
        }
      }
      if (candidates.length===0) return null;
      candidates.sort((a,b)=>a.isolated-b.isolated);
      const pick = candidates[0];
      const out = [];
      for (let k=0;k<size;k++) out.push(`${pick.row}${pick.start+1+k}`);
      return out;
    }
    const block = findBlock();
    if (!block){ alert('No hay un bloque contiguo libre de ese tamaño.'); return; }
    block.forEach(a=> sala.reservarAsiento(a));
    renderSala(sala);
  });
});
