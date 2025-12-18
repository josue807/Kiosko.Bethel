const formulario = document.getElementById("formulario");
const totalSpan = document.getElementById("total");

// Precios
const precios = {
    pulled_pork: 3,
    pepiada: 3,
    normal: 3,
    picadillo: 3,
    tortilla: 3,
    cocacola: 1.5,
    fanta_limon: 1.5,
    fanta_naranja: 1.5,
    kinder_bueno: 1,
    kitkat: 1
};

// Stock disponible global (compartido entre usuarios)
let stock = {
    pulled_pork: 10,
    pepiada: 8,
    normal: 7,
    picadillo: 13,
    tortilla: 9,
    cocacola: 15,
    fanta_limon: 10,
    fanta_naranja: 5,
    kinder_bueno: 8,
    kitkat: 8
};

// URL de tu Apps Script
const url = "https://script.google.com/macros/s/AKfycbyqsqV79tIUi3RpTglFG3bAjbNWll03hH9uELnjUUAeWglIOblxXmHPhYqLMmF3Vk83/exec";

// Cargar stock del localStorage (para compartir entre usuarios)
function cargarStock() {
    const stockGuardado = localStorage.getItem("stock");
    if(stockGuardado) {
        stock = JSON.parse(stockGuardado);
        actualizarVistaStock();
    }
}

// Guardar stock en localStorage
function guardarStock() {
    localStorage.setItem("stock", JSON.stringify(stock));
}

// Actualizar la vista del stock
function actualizarVistaStock() {
    const inputs = ["pulled_pork","pepiada","normal","picadillo","tortilla","cocacola","fanta_limon","fanta_naranja","kinder_bueno","kitkat"];
    inputs.forEach(id => {
        document.getElementById(`stock-${id}`).textContent = stock[id];
        validarStock(id);
    });
}

// Cargar stock al iniciar
window.addEventListener("load", cargarStock);

// Actualizar total cada vez que cambie un input
const inputs = ["pulled_pork","pepiada","normal","picadillo","tortilla","cocacola","fanta_limon","fanta_naranja","kinder_bueno","kitkat"];
inputs.forEach(id => {
    document.getElementById(id).addEventListener("input", function() {
        validarStock(id);
        calcularTotal();
    });
});

function calcularTotal() {
    let total = 0;
    inputs.forEach(id => {
        const cantidad = parseInt(document.getElementById(id).value) || 0;
        total += cantidad * precios[id];
    });
    totalSpan.textContent = total;
}

// Función para validar y actualizar el stock
function validarStock(id) {
    const input = document.getElementById(id);
    const cantidad = parseInt(input.value) || 0;
    const estadoElement = document.getElementById(`estado-${id}`);
    
    if(cantidad > stock[id]) {
        input.value = stock[id];
        alert(`No hay suficiente stock de ${id}. Disponible: ${stock[id]}`);
    }
    
    // Mostrar estado del stock
    if(stock[id] <= 0) {
        estadoElement.textContent = "❌ Agotado";
        estadoElement.style.color = "red";
    } else if(stock[id] <= 3) {
        estadoElement.textContent = "⚠️ Muy poco";
        estadoElement.style.color = "red";
    } else if(stock[id] <= 5) {
        estadoElement.textContent = "⚠️ Poco";
        estadoElement.style.color = "orange";
    } else {
        estadoElement.textContent = "✓";
        estadoElement.style.color = "green";
    }
}

formulario.addEventListener("submit", function(e){
    e.preventDefault();

    const nombre = document.getElementById("nombre").value;

    // Crear resumen del pedido
    let pedido = "";
    inputs.forEach(id => {
        const cantidad = parseInt(document.getElementById(id).value) || 0;
        if(cantidad > 0){
            pedido += `${id}: ${cantidad}, `;
        }
    });

    const total = totalSpan.textContent;
    const fecha = new Date();

    // Restar el stock vendido del stock global
    inputs.forEach(id => {
        const cantidad = parseInt(document.getElementById(id).value) || 0;
        if(cantidad > 0) {
            stock[id] -= cantidad;
        }
    });

    // Guardar el stock actualizado
    guardarStock();

    // Crear objeto FormData para enviar
    const data = new FormData();
    data.append("nombre", nombre);
    data.append("pedido", pedido);
    data.append("total", total);
    data.append("fecha", fecha);

    fetch(url, {
        method: "POST",
        body: data
    })
    .then(response => response.text())
    .then(result => {
        alert("Pedido enviado correctamente!");
        formulario.reset();
        totalSpan.textContent = 0;
        actualizarVistaStock();
    })
    .catch(error => {
        alert("Error al enviar el pedido");
        console.error(error);
    });
});