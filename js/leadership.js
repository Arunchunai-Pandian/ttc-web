/* ==========================================================================
   Leadership Page — Navigation Dropdowns + Accessible Bio Modal
   ========================================================================== */

const LEADERS = {
  jayan: {
    name: "Jayan Narayanan",
    role: "Chairman & Managing Director",
    img: "./assets/team/jayan.png",
    bg: "ld-bg-blue",
    bio: "Jayan Narayanan is a seasoned marketing and business leader with over two decades of experience in sales and marketing within the IT industry. A graduate of BITS Pilani, he has held leadership positions with organisations including CSS Corp, Computer Sciences Corporation (now DXC) and Accel ICIM. He is the Founder of Toss The Coin, a marketing consulting firm focused on B2B technology brands, and Co-founder of JokesApart, a leadership coaching venture. Jayan is also a distinguished Toastmaster and an experienced speaker, having conducted over 1,300 speaking engagements and workshops on leadership, design thinking, communication and creative thinking across India and internationally. He has also served on management school admission panels, as visiting faculty at the Tata Institute of Social Sciences, and on the advisory boards of several start-ups.",
  },
  reshma: {
    name: "Reshma Budhia",
    role: "CEO & CFO",
    img: "./assets/team/reshma.png",
    bg: "ld-bg-purple",
    bio: "Reshma Budhia is a marketing and business leader with extensive experience in B2B technology marketing and sustainable business strategy. She is the Co-founder and Director of Toss The Coin Ltd., where she has been involved in providing CMO services to B2B technology brands since 2013. Prior to this, she served as Division Head \u2013 Corporate Marketing at CSS Corp and held marketing roles with Koenigstein Softech GmbH and Lotus Polymers Industries. Reshma holds a Certificate in Sustainable Business Strategy from Harvard Business School Online and has undertaken programmes in innovation, design thinking and management through Emeritus and the Massachusetts Institute of Technology. Her areas of expertise include advertising, team management, data analysis, innovation and strategic business development.",
  },
  sudhanshu: {
    name: "Sudhanshu Budhia",
    role: "Non-Executive Director",
    img: "./assets/team/sudhanshu.png",
    bg: "ld-bg-gold",
    bio: "Sudhanshu Budhia is an entrepreneur and business leader with over two decades of experience in the liquid filtration and water treatment industry. He has served as Director of GSE Filter Pvt. Ltd. since 1999, a company engaged in supplying components for Reverse Osmosis systems and other liquid filtration technologies. With experience spanning entrepreneurship, sales and team management, Sudhanshu brings a strong understanding of business operations and the industrial components sector. He holds a Bachelor of Engineering degree in Production Engineering from Sathyabama University.",
  },
  manish: {
    name: "Manish Gupta",
    role: "Independent Director",
    img: "./assets/team/manish.png",
    bg: "ld-bg-green",
    bio: "Manish Gupta is an experienced business leader with over 34 years of experience in the paper and packaging industry. He currently serves as Chairman and Managing Director of B&B Triplewall Containers Limited, and has held senior leadership positions across the packaging sector, including Managing Director at M&M Triplewall Containers and General Manager at Singla Packaging. He has also served as Proprietor of Singla Paper Corporations and has held senior management responsibilities at B&B Triplewall Containers Limited. His professional strengths include entrepreneurship, team management and sales. Manish holds a Bachelor of Commerce qualification from Vijaya College and a postgraduate qualification in Digital Electronics and Computers from Madras Christian College.",
  },
  mohan: {
    name: "Mohan V Mathew",
    role: "Independent Director",
    img: "./assets/team/mohan.jpeg",
    bg: "ld-bg-orange",
    bio: "Mohan V. Mathew is a business leader, investor and advisor with over three decades of experience in transforming business models and building operations across multiple industry verticals. He has held leadership positions with organisations including Botree Software and CSS Corp before moving to Dubai, where he served as COO of Tasheel Holding Group and led its travel vertical for over a decade. During his tenure, he contributed to significant business growth and the strategic sale and merger of Al Etimad and Vega with VFS Global, following which he served as an advisor to the Executive Board of VFS Global. As Managing Director of Spinebiz Services, he led business optimisation and shared services operations across technology, infrastructure, finance, accounting and HR, serving customers across 142 global locations. He is currently a Co-founder of Mikro Grafeio, focused on integrated workforce and workspace solutions and supporting social-impact initiatives in India. He has recently taken up the role of COO of VAS Global, an Abu Dhabi based quasi government company mandated to set up UAE visa application centres in 109 countries across the globe.",
  },
};

// Shared dropdown navigation
const dropdownItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"));
function closeAllDropdowns(except = null) {
  dropdownItems.forEach((item) => {
    if (item === except) return;
    item.classList.remove("is-open");
    const btn = item.querySelector(".nav-dropdown-trigger");
    if (btn) btn.setAttribute("aria-expanded", "false");
  });
}
dropdownItems.forEach((item) => {
  const trigger = item.querySelector(".nav-dropdown-trigger");
  if (!trigger) return;
  trigger.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const willOpen = !item.classList.contains("is-open");
    closeAllDropdowns(item);
    item.classList.toggle("is-open", willOpen);
    trigger.setAttribute("aria-expanded", String(willOpen));
  });
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".nav-item.has-dropdown")) closeAllDropdowns();
});

// Profile Bio Modal
const modal = document.getElementById("ldModal");
const modalImg = document.getElementById("ldModalImg");
const modalCircle = document.getElementById("ldModalCircle");
const modalName = document.getElementById("ldModalName");
const modalRole = document.getElementById("ldModalRole");
const modalBio = document.getElementById("ldModalBio");
const closeBtn = modal?.querySelector(".ld-modal-close");
let lastFocused = null;

function openBio(id) {
  const data = LEADERS[id];
  if (!data || !modal) return;
  lastFocused = document.activeElement;
  modalImg.src = data.img;
  modalImg.alt = `${data.name} \u2014 ${data.role}`;
  modalCircle.className = `ld-circle ld-modal-circle ${data.bg}`;
  modalName.textContent = data.name;
  modalRole.textContent = data.role;
  modalBio.textContent = data.bio;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  closeBtn?.focus();
}

function closeBio() {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = "";
  lastFocused?.focus?.();
}

document.querySelectorAll(".ld-card[data-leader] .ld-card-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.closest(".ld-card")?.getAttribute("data-leader");
    if (id) openBio(id);
  });
});

modal?.querySelectorAll("[data-close-modal]").forEach((el) => {
  el.addEventListener("click", closeBio);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeAllDropdowns();
    closeBio();
  }
});
