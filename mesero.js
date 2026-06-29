import {
  db,
  collection,
  addDoc,
  onSnapshot,
  query,
  where
} from "./firebase.js";

// ================= VARIABLES =================
let cart = [];

const productsDiv = document.getElementById("products");
const cartDiv = document.getElementById("cart");
const ordersDiv = document.getElementById("orders");

// ================= PRODUCTOS =================
function loadProducts() {
  onSnapshot(collection(db, "productos"), (snap) => {
    let html = "";

    snap.forEach((doc) => {
      const p = doc.data();

      html += `
        <button onclick="addToCart('${p.name}', ${p.price})">
          ${p.name} - $${p.price}
        </button>
      `;
    });

    productsDiv.innerHTML = html;
  });
}

// ================= CARRITO =================
window.addToCart = (name, price) => {
  cart.push({ name, price, cantidad: 1 });
  renderCart();
};

function renderCart() {
  cartDiv.innerHTML = cart.length
    ? cart.map(p => `${p.name} - $${p.price}`).join("<br>")
    : "Carrito vacío";
}

// ================= ENVIAR PEDIDO =================
window.send = async () => {
  if (cart.length === 0) {
    alert("Carrito vacío");
    return;
  }

  const mesa = document.getElementById("mesa").value;
  const tipo = document.getElementById("tipo").value;
  const doc = document.getElementById("doc").value;

  const total = cart.reduce((a, b) => a + b.price, 0);

  await addDoc(collection(db, "pedidos"), {
    mesa,
    tipo,
    documento: doc,
    items: cart,
    total,
    mesero: "mesero",
    status: "pendiente",
    createdAt: Date.now()
  });

  cart = [];
  renderCart();

  alert("Pedido enviado");
};

// ================= PEDIDOS (ARREGLADO 100%) =================
function cargarPedidos() {
  const q = query(
    collection(db, "pedidos"),
    where("mesero", "==", "mesero")
  );

  onSnapshot(q, (snapshot) => {
    let html = "";

    snapshot.forEach((doc) => {
      const p = doc.data();

      const items = Array.isArray(p.items)
        ? p.items.map(i => `${i.name} x${i.cantidad}`).join("<br>")
        : "Sin items";

      let estado = "⏳ PENDIENTE";

      if (p.status === "en_cocina") estado = "🕒 EN COCINA";
      if (p.status === "listo") estado = "✅ LISTO";

      html += `
        <div class="card">
          <b>Mesa ${p.mesa || "?"}</b><br><br>

          ${items}
          <br><br>

          Total: $${p.total || 0}
          <br><br>

          Estado: <b>${estado}</b>
        </div>
      `;
    });

    ordersDiv.innerHTML = html || "Sin pedidos";
  });
}

// ================= INICIO =================
loadProducts();
renderCart();
cargarPedidos();