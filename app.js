(() => {
  const WHATSAPP = "923398848074", FREE_AT = 750;
  const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=700&q=75`;
  /* Image lookup order: images/<slug>.jpg (your own photo) -> Unsplash photo -> branded placeholder.
     To use your own photo, save it as images/<slug>.jpg (slug shown below) and it takes priority. */
  const PHOTOS = {
    burger: ["1568901346375-23c9450c58cd", "1550547660-d9450f859349", "1571091718767-18b5b1457add", "1586190848861-99aa4a171e90"],
    shawarma: ["1529006557810-274b9b2fc783", "1561651823-34feb02250e4", "1599974579688-8dbdd335c77f", "1626700051175-6818013e1d4f"],
    zinger: ["1562967914-608f82629710", "1606755962773-d324e0a13086", "1626645738196-c2a7c87a8f58", "1626700051175-6818013e1d4f"],
    drink: ["1554866585-cd94860890b7", "1622483767028-3f66f32aef97", "1629203851122-3726ecdf080e", "1581636625402-29b2a704ef13"]
  };
  const CATS = [
    { id: "burgers", name: "Burgers", tag: "Shami and chicken burgers, stacked high.", p: "burger", items: [["Shami Burger", 150], ["Double Shami Burger", 200], ["Chicken Shami Burger", 250], ["Chicken Double Anda Shami Burger", 300]] },
    { id: "shawarma", name: "Shawarma", tag: "Wrapped fresh, from small to platter.", p: "shawarma", items: [["Small Shawarma", 150], ["Large Shawarma", 200], ["Platter Shawarma", 480], ["Zinger Shawarma", 330]] },
    { id: "rolls", name: "Zinger & Paratha Rolls", tag: "Crispy zinger burgers and paratha rolls.", p: "zinger", items: [["Zinger Burger Medium", 350], ["Zinger Burger Jumbo", 450], ["Zinger Paratha Roll", 450], ["Chicken Paratha Roll", 330], ["Extra Mayo Dip", 70]] },
    { id: "drinks", name: "Cold Drinks", tag: "Ice-cold, in every size.", p: "drink", items: [["1.5 Litre Pepsi + Dew", 200], ["Jumbo 2 Litre", 250], ["1 Litre Pepsi + Dew", 160], ["Half Litre Pepsi + Dew", 120], ["1.5 Litre Coke", 220], ["Half Litre Sting", 140], ["1 Litre Coke", 170], ["Regular NR", 90]] }
  ];
  const BEST = ["Shami Burger", "Chicken Shami Burger", "Large Shawarma", "Zinger Shawarma", "Zinger Paratha Roll"];
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const $ = s => document.querySelector(s), money = n => "Rs." + n.toLocaleString("en-PK");
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const products = [];
  CATS.forEach(c => c.items.forEach(([name, price], i) => products.push({ name, price, cat: c, id: slug(name), src: [`images/${slug(name)}.jpg`, U(PHOTOS[c.p][i % 4])] })));
  const byName = n => products.find(p => p.name === n);

  const fallback = e => {
    const im = e.target, list = (im.dataset.src || "").split("|"), n = +im.dataset.i + 1;
    if (n < list.length) { im.dataset.i = n; im.src = list[n]; }
    else { im.onerror = null; im.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#1f1a15"/><text x="2" y="1.7" font-size=".5" text-anchor="middle" fill="#ff5a1f" font-family="Arial" font-weight="700">BD</text></svg>'); }
  };
  const img = (src, alt, eager) => `<img src="${src[0]}" data-src="${src.join("|")}" data-i="0" alt="${esc(alt)}" ${eager ? "" : 'loading="lazy"'} decoding="async">`;
  document.addEventListener("error", e => { if (e.target.tagName === "IMG" && e.target.dataset.src) fallback(e); }, true);

  const card = p => `<article class="card"><div class="ph">${img(p.src, p.name)}</div><div class="in"><h3>${esc(p.name)}</h3><div class="row"><b>${money(p.price)}</b><button class="add" data-add="${p.id}">Add</button></div></div></article>`;

  /* Render static sections */
  $("#collage").innerHTML = [0, 1, 2, 3].map(i => `<figure>${img([U(PHOTOS[["burger", "zinger", "shawarma", "drink"][i]][0])], "", true)}</figure>`).join("");
  $("#marquee").innerHTML = Array(8).fill('<span>FREE HOME DELIVERY ON ORDERS ABOVE RS.750  ★</span>').join("");
  $("#cats").innerHTML = CATS.map(c => `<a class="cat" href="#cat-${c.id}">${img([`images/cat-${c.id}.jpg`, U(PHOTOS[c.p][0])], c.name)}<div><h3>${c.name}</h3><p>${c.tag}</p><small>${c.items.length} items</small></div></a>`).join("");
  $("#best").innerHTML = BEST.map(n => card(byName(n))).join("");
  $("#tabs").innerHTML = CATS.map(c => `<a href="#cat-${c.id}">${c.name}</a>`).join("");
  $("#menuBody").innerHTML = CATS.map(c => `<div class="group" id="cat-${c.id}"><h3>${c.name}</h3><div class="grid items">${products.filter(p => p.cat === c).map(card).join("")}</div></div>`).join("");

  /* Cart */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem("bd-cart") || "{}"); } catch (e) {}
  const save = () => { try { localStorage.setItem("bd-cart", JSON.stringify(cart)); } catch (e) {} };
  const lines = () => Object.entries(cart).map(([id, q]) => ({ p: products.find(x => x.id === id), q })).filter(l => l.p && l.q > 0);
  const subtotal = () => lines().reduce((s, l) => s + l.p.price * l.q, 0);
  const mode = () => document.querySelector("[name=mode]:checked").value;

  function render() {
    const L = lines(), count = L.reduce((s, l) => s + l.q, 0), sub = subtotal();
    $("#cartCount").textContent = count;
    $("#cartFoot").hidden = !L.length;
    $("#cartBody").innerHTML = L.length ? L.map(({ p, q }) => `<div class="line">${img(p.src, p.name, true)}<div><h4>${esc(p.name)}</h4><small>${money(p.price * q)}</small></div><div class="qty"><button data-dec="${p.id}" aria-label="Remove one ${esc(p.name)}">−</button><span>${q}</span><button data-add="${p.id}" aria-label="Add one ${esc(p.name)}">+</button></div></div>`).join("") : '<div class="empty"><p>Your cart is empty.</p><button class="btn primary" data-close>Browse menu</button></div>';
    $("#total").textContent = money(sub);
    $("#shipBar").style.width = Math.min(100, sub / FREE_AT * 100) + "%";
    $("#shipTxt").textContent = sub >= FREE_AT ? "Free home delivery unlocked." : `Add ${money(FREE_AT - sub)} more for free home delivery.`;
  }
  const setOpen = o => { $("#drawer").classList.toggle("open", o); $("#drawer").setAttribute("aria-hidden", !o); $("#scrim").hidden = !o; document.body.style.overflow = o ? "hidden" : ""; };

  document.addEventListener("click", e => {
    const a = e.target.closest("[data-add]"), d = e.target.closest("[data-dec]");
    if (a) { cart[a.dataset.add] = (cart[a.dataset.add] || 0) + 1; save(); render(); const b = $("#openCart"); b.animate([{ transform: "scale(1.12)" }, { transform: "none" }], 200); }
    if (d) { cart[d.dataset.dec] = Math.max(0, (cart[d.dataset.dec] || 0) - 1); if (!cart[d.dataset.dec]) delete cart[d.dataset.dec]; save(); render(); }
    if (e.target.closest("[data-close]")) { setOpen(false); location.hash = "#menu"; }
  });
  $("#openCart").onclick = () => setOpen(true);
  $("#closeCart").onclick = $("#scrim").onclick = () => setOpen(false);
  document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
  document.querySelectorAll("[name=mode]").forEach(r => r.onchange = () => { $("#fAddr").hidden = mode() !== "Delivery"; });

  $("#send").onclick = () => {
    const name = $("#fName").value.trim(), phone = $("#fPhone").value.trim(), addr = $("#fAddr").value.trim(), err = $("#err");
    if (!name) return err.textContent = "Enter your name.";
    if (!/^[0-9+\-\s]{10,15}$/.test(phone)) return err.textContent = "Enter a valid phone number.";
    if (mode() === "Delivery" && !addr) return err.textContent = "Enter your delivery address.";
    err.textContent = "";
    const sub = subtotal();
    const msg = ["Hello BD FOOD POINT, I would like to place an order.", "",
      ...lines().map(({ p, q }) => `• ${q} x ${p.name} - ${money(p.price * q)}`), "",
      `Total: ${money(sub)}`, `Order type: ${mode()}`,
      ...(mode() === "Delivery" ? [`Delivery: ${sub >= FREE_AT ? "Free" : "Charges to be confirmed"}`, `Address: ${addr}`] : []),
      `Name: ${name}`, `Phone: ${phone}`].join("\n");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };
  render();
})();
