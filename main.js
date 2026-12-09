let personajes = [];

const container = document.getElementById('personajesContainer');
const agregarPersonajeForm = document.getElementById('agregarPersonajeForm');
const filtroEspecie = document.getElementById('filtroEspecie');
const filtroPlaneta = document.getElementById('filtroPlaneta');
const busqueda = document.getElementById('busqueda');

// Traemos los datos de la API pública de Futurama y los adaptamos a nuestra estructura
async function cargarPersonajes() {
  try {
    const respuesta = await fetch('https://api.sampleapis.com/futurama/characters');
    const datos = await respuesta.json();

    personajes = datos.map(item => ({
      nombre: `${item.name.first} ${item.name.middle || ''} ${item.name.last}`.replace(/\s+/g, ' ').trim(),
      especie: item.species || 'Desconocida',
      planeta: item.homePlanet || 'Desconocido',
      imagen: item.images?.main || 'https://via.placeholder.com/200x200?text=Sin+Imagen',
      frases: (item.sayings || []).slice(0, 3) // Mostramos hasta 3 frases para que la carta quede prolija
    }));

    actualizarFiltros();
    mostrarPersonajes(personajes);
  } catch (error) {
    console.error('Error al traer los personajes:', error);
    container.innerHTML = '<p>Hubo un error al cargar los personajes de la API.</p>';
  }
}

function mostrarPersonajes(listaPersonajes) {
  container.innerHTML = '';

  listaPersonajes.forEach(personaje => {
    const listaFrases = (personaje.frases || [])
      .map(frase => `<li>"${frase.trim()}"</li>`)
      .join('');

    container.innerHTML += `
      <div class="tarjeta">
        <img src="${personaje.imagen}" alt="${personaje.nombre}" class="foto-personaje">
        <h2>${personaje.nombre}</h2>
        <p class="planeta">Planeta: ${personaje.planeta}</p>
        <span class="especie">${personaje.especie}</span>
        <ul>
          ${listaFrases}
        </ul>
      </div>
    `;
  });
}

function actualizarFiltros() {
  const especiesUnicas = [...new Set(personajes.map(p => p.especie))].sort();
  const planetasUnicos = [...new Set(personajes.map(p => p.planeta))].sort();

  filtroEspecie.innerHTML = '<option value="">Todas las especies</option>';
  especiesUnicas.forEach(especie => {
    filtroEspecie.innerHTML += `<option value="${especie}">${especie}</option>`;
  });

  filtroPlaneta.innerHTML = '<option value="">Todos los planetas</option>';
  planetasUnicos.forEach(planeta => {
    filtroPlaneta.innerHTML += `<option value="${planeta}">${planeta}</option>`;
  });
}

function filtrar() {
  let personajesFiltrados = personajes.filter(personaje => {
    return personaje.especie.includes(filtroEspecie.value) &&
           personaje.planeta.includes(filtroPlaneta.value);
  });

  mostrarPersonajes(personajesFiltrados);
}

function buscar() {
  let personajesFiltrados = personajes.filter(personaje => {
    return personaje.nombre.toLowerCase().includes(busqueda.value.toLowerCase()) ||
           personaje.planeta.toLowerCase().includes(busqueda.value.toLowerCase()) ||
           personaje.especie.toLowerCase().includes(busqueda.value.toLowerCase());
  });

  mostrarPersonajes(personajesFiltrados);
}

filtroEspecie.addEventListener("change", filtrar);
filtroPlaneta.addEventListener("change", filtrar);
busqueda.addEventListener("input", buscar);

agregarPersonajeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nombre = document.getElementById('nombrePersonaje').value.trim();
  const especie = document.getElementById('especiePersonaje').value.trim();
  const planeta = document.getElementById('planetaPersonaje').value.trim();
  const imagen = document.getElementById('imagenPersonaje').value.trim() || 'https://via.placeholder.com/200x200?text=Nuevo+Personaje';
  const frasesInput = document.getElementById('frasesPersonaje').value;

  const frasesArray = frasesInput
    .split(',')
    .map(item => item.trim())
    .filter(item => item !== '');

  const nuevoPersonaje = {
    nombre: nombre,
    especie: especie,
    planeta: planeta,
    imagen: imagen,
    frases: frasesArray
  };

  personajes.push(nuevoPersonaje);

  mostrarPersonajes(personajes);
  actualizarFiltros();

  agregarPersonajeForm.reset();
});

cargarPersonajes();