let globalStoreProducts = [];
let cart = JSON.parse(localStorage.getItem("techshop_cart")) || [];

const productsGrid = document.getElementById("products-grid");
const loader = document.getElementById("loader");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const cartItemsContainer = document.getElementById("cart-items");
const cartModal = document.getElementById("cart-modal");

async function fetchProducts() {
  try {
 
    const response = await fetch("https://fakestoreapi.com/products?limit=8");


    if (!response.ok) {
      throw new Error(`HTTP помилка: ${response.status}`);
    }

    const realProducts = await response.json();

    return realProducts;
  } catch (error) {
    console.error("Помилка завантаження товарів:", error.message);
 
    throw error;
  }
}

async function initShop() {
  try {
    loader.style.display = "block";
    productsGrid.innerHTML = "";

    const data = await fetchProducts();

    globalStoreProducts = data;

    const htmlString = data
      .map(
        (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.title}" class="product-image" />
          <span class="product-category">${product.category}</span>
          <h3 class="product-title">${product.title}</h3>
          <div class="product-footer">
            <span class="product-price">$${product.price.toFixed(2)}</span>
            <button class="btn-buy" data-id="${product.id}">Купити</button>
          </div>
        </article>
      `
      )
      .join("");

    productsGrid.innerHTML = htmlString;
  } catch (error) {
    productsGrid.innerHTML = `
      <div class="error-message">
        <strong>Помилка мережі:</strong> Не вдалося завантажити товари з сервера (${error.message}).
      </div>
    `;
  } finally {
    loader.style.display = "none";
  }
}
productsGrid.addEventListener("click", (event) => {
  if (event.target.classList.contains("btn-buy")) {
    const productId = Number(event.target.dataset.id);
    const product = globalStoreProducts.find((item) => item.id === productId);

    if (product) {
      addToCart(product);
    }
  }
});
function addToCart(product) {
  const existingItem = cart.find((item) => item.id === product.id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      quantity: 1,
    });
  }
  saveAndRenderCart();
}
function saveAndRenderCart() {
  localStorage.setItem("techshop_cart", JSON.stringify(cart));

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalSum = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartCount.textContent = totalCount;
  cartTotal.textContent = totalSum.toFixed(2);

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Кошик порожній</p>";
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <span class="cart-item-title">${item.title} (x${item.quantity})</span>
        <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
      </div>
    `
    )
    .join("");
}
document.getElementById("cart-toggle-btn").addEventListener("click", () => {
  cartModal.classList.remove("hidden");
});

document.getElementById("close-cart-btn").addEventListener("click", () => {
  cartModal.classList.add("hidden");
});

document.getElementById("clear-cart-btn").addEventListener("click", () => {
  cart = [];
  saveAndRenderCart();
});

// Запуск при завантаженні сторінки
document.addEventListener("DOMContentLoaded", () => {
  saveAndRenderCart();
  initShop();
});