const products = [
  {
    id: "choco-dream",
    name: "Choco Dream",
    description: "Silky chocolate, rainbow sprinkles & a little nostalgia.",
    price: 25000,
    category: "chocolate",
    label: "BESTSELLER",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=720&q=82",
    alt: "Rich, glossy chocolate dessert with a generous chocolate topping"
  },
  {
    id: "cheese-cloud",
    name: "Cheese Cloud",
    description: "Melted cheddar, a drizzle of condensed milk, pure joy.",
    price: 28000,
    category: "cheese",
    label: "EXTRA MELTY",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=720&q=82",
    alt: "Creamy, golden cheese with a deliciously melted texture"
  },
  {
    id: "choco-cheese",
    name: "Choco x Cheese",
    description: "Two best friends, one very happy piece of toast.",
    price: 30000,
    category: "special",
    label: "CROWD FAVORITE",
    rating: "5.0",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=720&q=82",
    alt: "A sweet chocolate treat layered with creamy filling"
  },
  {
    id: "peanut-crunch",
    name: "Peanut Butter Crunch",
    description: "Creamy peanut butter, banana & a honey-kissed crunch.",
    price: 27000,
    category: "special",
    label: "A LITTLE CRUNCH",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?auto=format&fit=crop&w=720&q=82",
    alt: "Fresh bananas ready for a sweet and crunchy toast topping"
  },
  {
    id: "double-choco",
    name: "Double Choco",
    description: "Chocolate spread, chocolate chunks. We understood the assignment.",
    price: 32000,
    category: "chocolate",
    label: "CHOCOLATE HEAVEN",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1575377427642-087cf684f29d?auto=format&fit=crop&w=720&q=82",
    alt: "A tempting chocolate dessert topped with chocolate pieces"
  },
  {
    id: "classic-butter",
    name: "The Butter Classic",
    description: "Golden toast, cool salted butter & absolutely no notes.",
    price: 18000,
    category: "cheese",
    label: "SIMPLE THINGS",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=720&q=82",
    alt: "Freshly baked golden bread with a crispy crust"
  }
];

const toastBasePrice = 15000;
const toastSpreads = {
  chocolate: { name: "Chocolate spread", price: 8000 },
  peanut: { name: "Peanut butter", price: 7000 },
  kaya: { name: "Kaya", price: 6000 }
};
const toastToppings = {
  cheese: { name: "Melty cheese", price: 6000 },
  banana: { name: "Banana", price: 4000 },
  sprinkles: { name: "Sprinkles", price: 2000 }
};
const customToastImage = "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=720&q=82";
const money = new Intl.NumberFormat("id-ID");
const cartKey = "melt-and-munch-cart";
let cart = loadCart();
let activeFilter = "all";

function getCartProduct(id) {
  const product = products.find((entry) => entry.id === id);
  if (product) return product;
  if (typeof id !== "string") return null;

  const [prefix, spreadId, toppingIds, ...extraParts] = id.split(":");
  const spread = toastSpreads[spreadId];
  const selectedToppings = toppingIds ? toppingIds.split(",") : [];
  if (
    prefix !== "custom" ||
    !spread ||
    extraParts.length > 0 ||
    selectedToppings.some((toppingId) => !toastToppings[toppingId]) ||
    new Set(selectedToppings).size !== selectedToppings.length
  ) return null;

  const names = selectedToppings.map((toppingId) => toastToppings[toppingId].name);
  return {
    id,
    name: "Your custom toast",
    description: [spread.name, ...names].join(" + "),
    price: toastBasePrice + spread.price + selectedToppings.reduce((total, toppingId) => total + toastToppings[toppingId].price, 0),
    image: customToastImage,
    alt: "Freshly baked bread for your custom toast"
  };
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) =>
      item && getCartProduct(item.id) &&
      Number.isInteger(item.quantity) && item.quantity > 0
    );
  } catch (error) {
    console.warn("Could not read the saved basket.", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch (error) {
    console.warn("Could not save the basket in this browser.", error);
    showToast("Your basket couldn’t be saved on this device.");
  }
}

function formatPrice(price) {
  return `Rp${money.format(price)}`;
}

function renderProducts(filter = activeFilter) {
  const grid = document.querySelector("#product-grid");
  const visibleProducts = filter === "all" ? products : products.filter((product) => product.category === filter);
  grid.innerHTML = visibleProducts.map((product, index) => `
    <article class="product-card" style="animation-delay:${index * 45}ms">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.alt}" loading="lazy">
        <span class="product-tag ${product.label === "BESTSELLER" ? "bestseller" : ""}">${product.label}</span>
        <button class="product-heart" type="button" aria-label="Save ${product.name} to your favorites" aria-pressed="false">♡</button>
      </div>
      <div class="product-body">
        <div class="product-title-row"><h3>${product.name}</h3><span class="product-price">${formatPrice(product.price)}</span></div>
        <p class="product-description">${product.description}</p>
        <div class="product-bottom">
          <span class="product-rating"><span aria-hidden="true">★</span> ${product.rating} <span class="rating-count">(loved!)</span></span>
          <button class="add-button" type="button" data-add="${product.id}">Add to basket <span aria-hidden="true">+</span></button>
        </div>
      </div>
    </article>
  `).join("");
  document.querySelector(".menu-count").textContent = `${String(visibleProducts.length).padStart(2, "0")} fresh favorite${visibleProducts.length === 1 ? "" : "s"}`;
}

function renderCart() {
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => {
    const product = getCartProduct(item.id);
    return total + product.price * item.quantity;
  }, 0);
  document.querySelector(".cart-count").textContent = totalItems;
  document.querySelector(".drawer-count").textContent = `(${totalItems})`;
  document.querySelector(".cart-subtotal strong").textContent = formatPrice(totalPrice);

  const itemsContainer = document.querySelector(".cart-items");
  itemsContainer.innerHTML = cart.map((item) => {
    const product = getCartProduct(item.id);
    return `
      <div class="cart-line">
        <img src="${product.image}" alt="" loading="lazy">
        <div>
          <h3>${product.name}</h3>
          ${product.id.startsWith("custom:") ? `<span class="cart-custom-description">${product.description}</span>` : ""}
          <span class="cart-line-price">${formatPrice(product.price)} each</span>
          <div class="quantity-control" aria-label="Quantity of ${product.name}">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Add one ${product.name}">+</button>
          </div>
        </div>
        <button class="remove-item" type="button" data-remove="${product.id}" aria-label="Remove ${product.name} from basket">×</button>
      </div>
    `;
  }).join("");

  document.querySelector(".cart-empty").classList.toggle("visible", cart.length === 0);
  document.querySelector(".cart-footer").hidden = cart.length === 0;
}

function addToCart(id) {
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  const count = document.querySelector(".cart-count");
  count.classList.remove("cart-bump");
  requestAnimationFrame(() => count.classList.add("cart-bump"));
  const product = getCartProduct(id);
  showToast(`${product.name} added to your basket!`);
}

function updateQuantity(id, amount) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== id);
  saveCart();
  renderCart();
}

function showToast(message) {
  const region = document.querySelector(".toast-region");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  region.append(toast);
  window.setTimeout(() => {
    toast.classList.add("leaving");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, 2400);
}

function setCartOpen(open) {
  document.body.classList.toggle("cart-open", open);
  document.body.classList.toggle("no-scroll", open);
  document.querySelector(".cart-drawer").setAttribute("aria-hidden", String(!open));
  document.querySelector(".cart-overlay").setAttribute("aria-hidden", String(!open));
  if (open) document.querySelector(".cart-close").focus();
  else document.querySelector(".cart-button").focus();
}

document.querySelector("#year").textContent = new Date().getFullYear();
renderProducts();
renderCart();

function updateBuilderSummary() {
  const spreadId = document.querySelector('input[name="toast-spread"]:checked').value;
  const selectedToppings = [...document.querySelectorAll('input[name="toast-topping"]:checked')].map((input) => input.value);
  const spread = toastSpreads[spreadId];
  const names = [spread.name, ...selectedToppings.map((id) => toastToppings[id].name)];
  const total = toastBasePrice + spread.price + selectedToppings.reduce((sum, id) => sum + toastToppings[id].price, 0);
  document.querySelector("#builder-selection").textContent = names.join(" + ");
  document.querySelector("#builder-total").textContent = formatPrice(total);
  const preview = document.querySelector(".toast-preview");
  preview.dataset.spread = spreadId;
  preview.setAttribute("aria-label", `Toast preview with ${names.join(" and ")}`);
  preview.querySelectorAll(".toast-layer[data-topping]").forEach((layer) => {
    layer.classList.toggle("is-visible", selectedToppings.includes(layer.dataset.topping));
  });
}

document.querySelector(".builder-choices").addEventListener("change", updateBuilderSummary);
document.querySelector("#add-custom-toast").addEventListener("click", () => {
  const spreadId = document.querySelector('input[name="toast-spread"]:checked').value;
  const toppingIds = [...document.querySelectorAll('input[name="toast-topping"]:checked')]
    .map((input) => input.value)
    .sort();
  addToCart(`custom:${spreadId}:${toppingIds.join(",")}`);
});
updateBuilderSummary();

document.querySelector(".filter-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-button").forEach((filterButton) => {
    const selected = filterButton === button;
    filterButton.classList.toggle("active", selected);
    filterButton.setAttribute("aria-pressed", String(selected));
  });
  renderProducts();
});

document.querySelector("#product-grid").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    addToCart(addButton.dataset.add);
    return;
  }
  const favoriteButton = event.target.closest(".product-heart");
  if (favoriteButton) {
    const liked = favoriteButton.getAttribute("aria-pressed") !== "true";
    favoriteButton.setAttribute("aria-pressed", String(liked));
    favoriteButton.classList.toggle("liked", liked);
    favoriteButton.textContent = liked ? "♥" : "♡";
    const name = favoriteButton.closest(".product-card").querySelector("h3").textContent;
    showToast(liked ? `${name} is one of your favorites!` : `${name} removed from your favorites.`);
  }
});

document.querySelector(".cart-items").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
  if (removeButton) {
    cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
    saveCart();
    renderCart();
  }
});

document.querySelector(".cart-button").addEventListener("click", () => setCartOpen(true));
document.querySelector(".cart-close").addEventListener("click", () => setCartOpen(false));
document.querySelector(".cart-overlay").addEventListener("click", () => setCartOpen(false));
document.querySelector(".browse-menu").addEventListener("click", () => {
  setCartOpen(false);
  document.querySelector("#products").scrollIntoView({ behavior: "smooth" });
});
document.querySelector(".checkout-button").addEventListener("click", () => {
  showToast("Thanks for the love! Online ordering is coming soon.");
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("cart-open")) setCartOpen(false);
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("open", !expanded);
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }
});

document.querySelector(".contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const name = new FormData(event.currentTarget).get("name").trim();
  showToast(`Thanks, ${name}! Your note made our day.`);
  event.currentTarget.reset();
});

let scrollTicking = false;
function updateScrollEffects() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  document.querySelector(".scroll-progress").style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  scrollTicking = false;
}
window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(updateScrollEffects);
}, { passive: true });

if ("IntersectionObserver" in window) {
  document.body.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".section-heading, .promo-art, .promo-copy, .about-heading, .about-content, .contact-copy, .contact-form").forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });

  const sectionObserver = new IntersectionObserver((entries) => {
    const visibleSection = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visibleSection) return;
    const target = visibleSection.target.id;
    document.querySelectorAll(".nav-link").forEach((link) => {
      const active = link.getAttribute("href") === `#${target}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, .1, .3] });
  document.querySelectorAll("main > section[id]").forEach((section) => sectionObserver.observe(section));
}
