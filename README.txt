BD FOOD POINT website - static site (no build step).
Open index.html in a browser, or upload the whole folder to Vercel / Netlify / any host.

Photos: each item loads images/<item-name>.jpg first (e.g. images/shami-burger.jpg,
images/zinger-shawarma.jpg, cat-burgers.jpg for category cards), then falls back to a
stock photo, then to a branded placeholder. Drop your own food photos into /images to override.
QR codes: save them as images/qr-1.jpg and images/qr-2.jpg (hidden until present).
Order phone/WhatsApp number and prices are at the top of app.js.
