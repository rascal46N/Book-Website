// 1. Data: one object per book. Add a book by adding an object here.
const text = (who) => `${who} is in impeccable condition. It has been well-maintained and shows no signs of wear or damage. The pages are good as new, and it is also protected by a transparent cover. Don’t miss the opportunity to own this well-preserved copy!`;

const books = [
  { id: 1, image: "12.jpg", price: 250, title: "Advanced Level Physics 7th Edition", author: "Nelson and Parker",
    description: "This second-hand physics book by Nelson And Parker is in impeccable condition. It has been well-maintained and shows no signs of wear or damage. The pages are good as new, and it is also protected by a transparent cover. Whether you're a student or a physics enthusiast, this book provides comprehensive coverage of Advanced Level Physics concepts." },
  { id: 2, image: "11.jpg", price: 200, title: "The Monk Who Sold His Ferrari", author: "Robin Sharma",
    description: text("This world famous book by Robin Sharma") },
  { id: 3, image: "13.jpg", price: 250, title: "Atomic Habits", author: "James Clear",
    description: text("This world famous book by James Clear") },
  { id: 4, image: "14.jpg", price: 200, title: "Five Survive", author: "Holly Jackson", description: text("This book by Holly Jackson") },
  { id: 5, image: "15.jpg", price: 200, title: "The Tenth Riddle", author: "Sapan Saxena", description: text("This book by Sapan Saxena") },
];

// 2. Views: each function returns the HTML for one "page".
const home = () => `<div class="grid">${books.map((b) => `
  <article class="card">
    <img src="${b.image}" alt="${b.title}">
    <h3>${b.title}</h3>
    <p class="author">by ${b.author}</p>
    <p>Cost: ₹ ${b.price}/-</p>
    <p>Condition: Excellent (Like New)</p>
    <a class="button" href="#book-${b.id}">Read More</a>
  </article>`).join("")}</div>`;

const bookPage = (b) => `<a class="back" href="#home">← All books</a>
<article class="book">
  <img class="cover" src="${b.image}" alt="${b.title}">
  <div class="details">
    <h2>${b.title}</h2>
    <p class="author">by ${b.author}</p>
    <p class="price">₹ ${b.price}/-</p>
    <p class="badge">Condition: Excellent (Like New)</p>
    <p>${b.description}</p>
  </div>
  <div class="buy">
    <img src="33.jpg" alt="WhatsApp QR code">
    <p><strong>Contact me</strong><br>Want to buy this book? Scan the code to message me.</p>
  </div>
</article>`;

const about = () => `<section class="panel">
  <h1>About</h1>
  <p>Hi, I'm Tirtharaj, a college student who loves web development, coding and technology.</p>
  <p>Get Affordable Books is where I list my pre-owned books at friendly prices. Each one has its photos, price and condition, so you know what you're getting.</p>
  <p>Found one you like? Message me on WhatsApp.</p>
</section>`;

// Reads the links from the footer, so you only edit your details in index.html
const contactList = () => [...document.querySelectorAll("footer a")].map((a) => {
  const label = a.getAttribute("href")
    .replace("https://wa.me/", "+")
    .replace("mailto:", "")
    .replace("https://instagram.com/", "@");
  return `<li><a href="${a.href}" target="_blank">${a.innerHTML}<span>${label}</span></a></li>`;
}).join("");

const contact = () => `<section class="panel">
  <h1>Contact</h1>
  <h2>Connect With Me!</h2>
  <ul class="contact-list">${contactList()}</ul>
</section>`;

// 3. Router: read the part after # and show the matching view.
function router() {
  const route = location.hash.slice(1) || "home";
  const book = books.find((b) => `book-${b.id}` === route);
  let view = home;
  if (route === "about") view = about;
  if (route === "contact") view = contact;

  document.getElementById("app").innerHTML = book ? bookPage(book) : view();
  document.title = `${book ? book.title : view.name} | Get Affordable Books`;

  document.querySelectorAll("nav a").forEach((link) => {
    if (link.hash === `#${book ? "home" : view.name}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", router); // runs when a link changes the #
router(); // runs once on first load
