const form = document.getElementById("book-form");
const tableBody = document.querySelector("#books-table tbody");
const historyBody = document.querySelector("#history-table tbody");
const searchInput = document.getElementById("search");
const alertContainer = document.getElementById("alert-container");
const goTopBtn = document.getElementById("goTop");
const currentTimeElem = document.getElementById("current-time");

const availableCountElem = document.getElementById("available-count");
const occupiedCountElem = document.getElementById("occupied-count");

let books = JSON.parse(localStorage.getItem("books")) || [];
let history = JSON.parse(localStorage.getItem("history")) || [];

// Mostrar hora actual
function updateTime() {
  const now = new Date();
  currentTimeElem.textContent = now.toLocaleString();
}
setInterval(updateTime, 1000);

// Mostrar alertas
function showAlert(message, type = "overdue") {
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert ${type}`;
  alertDiv.innerHTML = `${message} <button class="close-btn">&times;</button>`;
  alertContainer.appendChild(alertDiv);
  alertDiv.querySelector(".close-btn").addEventListener("click", () => {
    alertDiv.remove();
  });
  setTimeout(() => alertDiv.remove(), 8000);
}

// Guardar historial
function addHistory(action, book) {
  const now = new Date().toLocaleString();
  history.push({
    date: now,
    action,
    codigo: book.codigo,
    title: book.title,
    author: book.author,
    cantidad: book.cantidad
  });
  localStorage.setItem("history", JSON.stringify(history));
  renderHistory();
}

// Renderizar historial
function renderHistory() {
  historyBody.innerHTML = "";
  history.forEach((h, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${h.date}</td>
                    <td>${h.action}</td>
                    <td>${h.codigo}</td>
                    <td>${h.title}</td>
                    <td>${h.author}</td>
                    <td>${h.cantidad}</td>
                    <td>
                      <button class="btn-small btn-delete-history">Eliminar</button>
                    </td>`;
    historyBody.appendChild(tr);

    // Eliminar historial individual
    tr.querySelector(".btn-delete-history").addEventListener("click", () => {
      history.splice(index, 1);
      localStorage.setItem("history", JSON.stringify(history));
      renderHistory();
    });
  });
}

// Guardar libro
form.addEventListener("submit", e => {
  e.preventDefault();
  const book = {
    codigo: form.codigo.value,
    title: form.title.value,
    author: form.author.value,
    cantidad: parseInt(form.cantidad.value),
    ingreso: form.ingreso.value,
    salida: form.salida.value,
    regreso: form.regreso.value,
    estado: "disponible"
  };
  books.push(book);
  localStorage.setItem("books", JSON.stringify(books));
  addHistory("Agregado", book);
  renderBooks();
  form.reset();
});

// Renderizar libros y contadores
function renderBooks() {
  tableBody.innerHTML = "";
  books.forEach((book, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${book.codigo}</td>
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.cantidad}</td>
      <td>${book.ingreso}</td>
      <td>${book.salida}</td>
      <td>${book.regreso}</td>
      <td><span class="estado ${book.estado}">${book.estado}</span></td>
      <td>
        <button class="btn-small btn-ocupar">${book.estado === "disponible" ? "Ocupar" : "Liberar"}</button>
        <button class="btn-small btn-delete">Eliminar</button>
      </td>`;
    tableBody.appendChild(tr);

    // Ocupar/Liberar
    tr.querySelector(".btn-ocupar").addEventListener("click", () => {
      if (book.estado === "disponible") {
        book.estado = "ocupado";
        showAlert(`El material ${book.title} debe regresar a las ${book.regreso}`);
        addHistory("Ocupado", book);
      } else {
        book.estado = "disponible";
        addHistory("Liberado", book);
      }
      localStorage.setItem("books", JSON.stringify(books));
      renderBooks();
    });

    // Eliminar libro
    tr.querySelector(".btn-delete").addEventListener("click", () => {
      addHistory("Eliminado", book);
      books.splice(index, 1);
      localStorage.setItem("books", JSON.stringify(books));
      renderBooks();
    });
  });

  updateCounters();
}

// Actualizar contadores
function updateCounters() {
  const available = books.filter(b => b.estado === "disponible").length;
  const occupied = books.filter(b => b.estado === "ocupado").length;
  availableCountElem.textContent = `Disponibles: ${available}`;
  occupiedCountElem.textContent = `Ocupados: ${occupied}`;
}

renderBooks();
renderHistory();

// Buscar
searchInput.addEventListener("input", () => {
  const filter = searchInput.value.toLowerCase();
  Array.from(tableBody.children).forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(filter) ? "" : "none";
  });
});

// Scroll arriba
window.addEventListener("scroll", () => {
  goTopBtn.style.display = window.scrollY > 300 ? "block" : "none";
});

goTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Revisar alertas automáticas por regreso
setInterval(() => {
  const now = new Date();
  books.forEach(book => {
    if (book.estado === "ocupado" && book.regreso) {
      const regresoTime = new Date(book.regreso);
      if (
        now.getFullYear() === regresoTime.getFullYear() &&
        now.getMonth() === regresoTime.getMonth() &&
        now.getDate() === regresoTime.getDate() &&
        now.getHours() === regresoTime.getHours() &&
        now.getMinutes() === regresoTime.getMinutes()
      ) {
        showAlert(`¡El material ${book.title} debe regresar ahora!`);
      }
    }
  });
}, 60000);
