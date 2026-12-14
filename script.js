// ========= ELEMENTOS DOM ========== //
const palette = document.querySelector('#palette');
const btnGenerate = document.querySelector('#btn-generate');
const toast = document.querySelector('#toast');

// Estado: array de 5 colores, y cada objeto tiene codigo HEX y boolean para bloquear
let colors = Array.from({ length:5 }, () => ({
    hex: generateRandomHex(),
    locked: false
}));

// ========== FUNCIONES AUXILIARES ========== //
// Genera un hex aleatorio
function generateRandomHex() {
    const chars = '0123456789abcdef';
    let hex = '#';

    for (let i = 0; i < 6; i++) {
        hex += chars[Math.floor(Math.random() * 16)];
        console.log(hex) // log
    }
    return hex;
}

// calcula si un color es claro u oscuro para el contraste del texto
function getContrastColor(hex) {
    // Convertimos HEX a RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    // formula de luminancia YIQ
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 128 ? '#000' : '#fff'
}

// Muestra el toast por 1.5s
let toastTimeout;
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show')
    }, 1500);
}

// ========== RENDERIZADO ========== //
function renderPalette() {
    palette.innerHTML = ''; //limpia

    colors.forEach((color, index) => {
        // contenedor de cada color
        const colorEl = document.createElement('div');
        colorEl.className = 'color';
        colorEl.style.backgroundColor = color.hex;

        // codigo HEX (presionar para copiar)
        const hexEl = document.createElement('span');
        hexEl.className = 'hex-code';
        hexEl.textContent = color.hex.toUpperCase();
        hexEl.style.color = getContrastColor(color.hex);

        // boton candado
        const lockBtn = document.createElement('button');
        lockBtn.className = 'lock-btn' + (color.locked ? 'locked' : '');
        lockBtn.textContent = color.locked ? '🔒' : '🔓';
        lockBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // evita que se dispare el "copiar"
            colors[index].locked = !colors[index].locked;
            renderPalette()
        });

        // Al hacer click en el color copia el hex
        colorEl.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(color.hex);
                showToast(`Copiado: ${color.hex.toUpperCase()}`)
            } catch (err) {
                showToast('no se pudo copiar')
            }
        });

        colorEl.appendChild(lockBtn);
        colorEl.appendChild(hexEl);
        palette.appendChild(colorEl);
    });
}

// ========== GENERAR ========== //
function generateNewPalette(params) {
    colors = colors.map((color) => {
        if (color.locked) return color; // Se respetan los bloqueados
        return { hex: generateRandomHex(), locked: false }
    });
    renderPalette();
}

// ========= EVENTOS E INICIALIZAR ========== //
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        generateNewPalette();
    }
});

// Primer inicializado
renderPalette()