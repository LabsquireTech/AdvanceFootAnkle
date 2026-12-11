const bookingUrl = "https://17844.portal.athenahealth.com";
const siteHost = "www.afcdallas.com";
const featuredArticlePaths = [
  "/blogs/what-causes-foot-pain-at-night",
  "/blogs/treat-your-feet-to-diabetic-shoes-7",
  "/blogs/how-a-podiatrist-treats-toenail-fungus",
  "/blogs/understanding-hammertoe-and-its-symptoms",
  "/blogs/how-a-podiatrist-diagnoses-peripheral-artery-disease",
  "/blogs/common-causes-of-foot-pain-1"
];
const educationPaths = [
  "/ankle-sprains", "/gout-treatment", "/physical-therapy", "/foot-orthotics",
  "/rheumatoid-arthritis-treatment", "/athletes-foot", "/corns",
  "/stress-fractures", "/ankle-fractures", "/arthritis"
];
const resourcePaths = [
  "/about-us/your-first-visit", "/about-us/new-patient-forms",
  "/about-us/insurance-plans", "/about-us/testimonials",
  "/about-us/reviews", "/about-us/podiatrist-vs-orthopedist"
];
const routeAliases = new Map([
  ["/foot-pain/hallux-rigidus", "/foot-pain/hallux-rigidus-stiff-big-toe"]
]);
const categoryExtras = {
  foot: ["/athletes-foot", "/corns", "/stress-fractures", "/gout-treatment", "/rheumatoid-arthritis-treatment"],
  heel: ["/stress-fractures", "/physical-therapy", "/foot-orthotics"],
  ankle: ["/ankle-sprains", "/ankle-fractures", "/arthritis", "/gout-treatment"]
};

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const homeView = document.querySelector("#home-view");
const pageView = document.querySelector("#page-view");
const careResults = document.querySelector("#care-results");
const searchForm = document.querySelector("#site-search");
const searchInput = document.querySelector("#search-input");
const searchResults = document.querySelector("#search-results");
const resourceGrid = document.querySelector("#resource-grid");
const storyGrid = document.querySelector("#story-grid");
const archiveSelect = document.querySelector("#archive-select");

let pageIndex = new Map();
let pages = [];
let careDocuments = [];
let careDocumentError = false;
const pageContentCache = new Map();
let activeRender = 0;

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);

const canonicalPath = (value) => {
  try {
    const url = new URL(value, window.location.href);
    if (url.protocol === "tel:" || url.protocol === "mailto:") return null;
    if (url.hostname && url.hostname !== siteHost && url.hostname !== "afcdallas.com") return null;
    return url.pathname.replace(/\/+$/, "") || "/";
  } catch {
    return null;
  }
};

const pageHeading = (page) => {
  const heading = page.blocks?.find((block) => block.type === "h1" && block.text.trim());
  if (heading) return heading.text.trim();
  if (page.heading) return page.heading;
  if (page.path === "/wound-care/diabetic-wounds") return "Diabetic Foot Care & Wounds";
  return page.title
    .replace(/\s*\|\s*Podiatrist.*$/i, "")
    .replace(/\s*-\s*Podiatrist.*$/i, "")
    .trim() || "Foot & Ankle Care";
};

const resolveRoute = (path) => routeAliases.get(path) || path;

const pageArt = {
  "/about-us/new-patient-forms": "assets/stock/patient-forms.jpg",
  "/about-us/podiatrist-vs-orthopedist": "assets/stock/doctor-consultation.jpg",
  "/about-us/hipaa-notice": "assets/stock/medical-records.jpg",
  "/about-us/testimonials": "assets/stock/happy-patient.jpg",
  "/about-us/reviews": "assets/illustrations/reviews.svg",
  "/advanced-therapies/liposana": "assets/stock/foot-exam-gloves.jpg",
  "/advanced-therapies/avazzia-microcurrent-therapy": "assets/stock/microcurrent-therapy.jpg",
  "/website-privacy-policy": "assets/illustrations/privacy.svg",
  "/nondiscrimination-policy": "assets/illustrations/nondiscrimination.svg",
  "/sitemap": "assets/illustrations/sitemap.svg"
};

const topicImageRules = [
  [/ganglion/, "img:assets/stock/doctor-examining-foot.jpg"],
  [/navicular/, "img:assets/stock/foot-anatomy-drawing.jpg"],
  [/metatarsal|lisfranc/, "img:assets/stock/foot-xray.jpg"],
  [/\bfalls\b|elderly|geriatric|senior/, "img:assets/site/images/life-style-4.jpg"],
  [/limb salvage/, "/wound-care/diabetic-wounds"],
  [/biomechanic|cuboid/, "img:assets/site/images/orthotics-fitting.jpg"],
  [/sesamoid|toe pain/, "/foot-pain/hallux-rigidus-stiff-big-toe"],
  [/fibroma/, "/heel-pain/plantar-fasciitis"],
  [/flip ?flop|sandal/, "/foot-pain/athletic-shoe-guidelines"],
  [/hyperhidrosis|sweat|odor/, "/athletes-foot"],
  [/work day|working on your feet|every ?day foot care|everyday/, "img:assets/site/images/life-style-3.jpg"],
  [/child|kid|congenital|pregnan|obesity|swell/, "img:assets/site/images/serv-2.jpg"],
  [/achilles/, "/heel-pain/achilles-tendon"],
  [/plantar fasci/, "/heel-pain/plantar-fasciitis"],
  [/heel spur|bone spur/, "/heel-pain/heel-spurs"],
  [/sever|heel/, "/heel-pain"],
  [/tailor|bunion/, "/foot-pain/bunions"],
  [/hammertoe|hammer toe|claw toe|mallet toe/, "/foot-pain/hammertoe"],
  [/hallux|big toe|turf toe/, "/foot-pain/hallux-rigidus-stiff-big-toe"],
  [/ingrown/, "/foot-pain/ingrown-toenails"],
  [/laser/, "/advanced-therapies/remy-laser-for-toenail-fungus"],
  [/fung|toenail|nail/, "/foot-pain/toenail-fungus"],
  [/wart/, "/foot-pain/plantar-warts"],
  [/neuroma/, "/foot-pain/morton-s-neuroma"],
  [/charcot|neuropath|nerve|numb|tingl/, "/foot-pain/neuropathy"],
  [/tarsal tunnel/, "/ankle-pain/tarsal-tunnel-syndrome"],
  [/flat ?f|fallen arch|flatfoot|pttd|posterior tibial|high arch|cavus|arch/, "/foot-pain/flat-feet"],
  [/diabet|wound|ulcer/, "/wound-care/diabetic-wounds"],
  [/artery|arterial|circulation|vascular|pad\b/, "/wound-care/arterial-ulcers"],
  [/gout|uric/, "/gout-treatment"],
  [/rheumatoid/, "/rheumatoid-arthritis-treatment"],
  [/arthrit/, "/arthritis"],
  [/athlete.?s foot|tinea/, "/athletes-foot"],
  [/corn|callus|crack|dry skin|blister/, "/corns"],
  [/fractur|broken|lisfranc|metatarsal/, "/stress-fractures"],
  [/sprain|ankle instabil/, "/ankle-sprains"],
  [/ankle/, "/ankle-pain"],
  [/orthotic|insert|insole/, "/foot-orthotics"],
  [/shoe|sneaker|footwear|running|runner|sport|athlet|exercis|stretch/, "/foot-pain/athletic-shoe-guidelines"],
  [/physical therap|rehab/, "/physical-therapy"],
  [/surgery|surgical/, "/foot-pain/foot-surgery"],
  [/new patient|first visit|form/, "/about-us/your-first-visit"],
  [/podiatrist|orthopedist/, "/podiatrist-in-dallas"],
  [/foot pain|feet|foot/, "/foot-pain"]
];

const ownImages = (page) => (page?.images || []).filter((image) =>
  image.local && !image.local.includes("scroll-top") && !image.local.toLowerCase().endsWith(".mp4")
);

const generalFootImages = ["assets/site/images/foot-pain-treatment.jpg", "assets/site/images/serv-2.jpg", "assets/site/images/serv-3.jpg"];

const topicImage = (text, seed = "") => {
  const value = String(text || "").toLowerCase();
  const rule = topicImageRules.find(([pattern]) => pattern.test(value));
  if (!rule) return null;
  if (rule[1].startsWith("img:")) return { local: rule[1].slice(4), alt: "" };
  if (rule[1] === "/foot-pain") {
    const hash = [...String(seed || value)].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
    return { local: generalFootImages[hash % generalFootImages.length], alt: "" };
  }
  const source = pageIndex.get(rule[1]);
  const image = source && ownImages(source)[0];
  return image ? { local: image.local, alt: "" } : null;
};

const pageImage = (page, index = 0) => {
  const images = ownImages(page);
  const own = images[index] || images[0];
  if (own) {
    return { local: own.local, alt: !own.alt || own.alt.toLowerCase() === "sevices" ? pageHeading(page) : own.alt };
  }
  if (pageArt[page.path]) return { local: pageArt[page.path], alt: "" };
  return topicImage(`${pageHeading(page)} ${page.path}`, page.path) || { brand: true, label: pageHeading(page) };
};

const imageMarkup = (image, lazy = true, decorative = false) => image.brand
  ? `<div class="brand-art" aria-hidden="true"><img src="fa_logo.png" alt=""><span>${escapeHtml(image.label || "")}</span></div>`
  : `<img src="${escapeHtml(image.local)}" alt="${decorative ? "" : escapeHtml(image.alt || "")}"${lazy ? ' loading="lazy"' : ""}>`;

const routeLink = (path, label, className = "") =>
  `<a class="${className}" href="#page=${encodeURIComponent(path).replace(/%2F/gi, "/")}">${escapeHtml(label)}</a>`;

const pathForCategory = (page, category) => {
  const path = page.path;
  if (path === "/" || path === "/sitemap" || path.startsWith("/blogs/archive/")) return false;
  if (path.startsWith("/blogs/")) return false;
  if (categoryExtras[category]?.includes(path)) return true;
  if (category === "foot") return path === "/foot-pain" || path.startsWith("/foot-pain/");
  if (category === "heel") return path === "/heel-pain" || path.startsWith("/heel-pain/");
  if (category === "ankle") return path === "/ankle-pain" || path.startsWith("/ankle-pain/");
  if (category === "wound") return path === "/wound-care" || path.startsWith("/wound-care/");
  if (category === "advanced") return path.startsWith("/advanced-therapies/");
  if (category === "education") return educationPaths.includes(path);
  if (category === "areas") return path.startsWith("/podiatrist-in-");
  if (category === "practice") return path.startsWith("/about-us/") || ["/about-us", "/contact-us", "/sitemap", "/website-privacy-policy", "/nondiscrimination-policy"].includes(path);
  return false;
};

const categoryMeta = {
  foot: { title: "Foot & toe conditions", text: "From bunions and hammertoes to nail problems and nerve pain, find what may be causing your discomfort and how we treat it.", overview: "/foot-pain" },
  heel: { title: "Heel pain", text: "Heel pain is often very treatable. Learn about plantar fasciitis, heel spurs, Achilles problems and your treatment options.", overview: "/heel-pain" },
  ankle: { title: "Ankle pain & injuries", text: "Sprains, fractures, arthritis and tarsal tunnel syndrome, with conservative and surgical options explained.", overview: "/ankle-pain" },
  wound: { title: "Wound & diabetic foot care", text: "Non-healing wounds and ulcers need prompt, expert care. See how we protect and heal at-risk feet.", overview: "/wound-care" },
  advanced: { title: "Advanced therapies", text: "Modern, minimally invasive treatments including laser therapy, SWIFT wart treatment and custom orthotics.", overview: null },
  education: { title: "Patient education", text: "Clear, practical explanations of common conditions so you can make confident decisions about your care.", overview: null },
  areas: { title: "Areas we serve", text: "Our Dallas office welcomes patients from neighborhoods across the city.", overview: "/podiatrist-in-dallas" },
  practice: { title: "Practice & policies", text: "Everything you need before your visit: first-visit tips, forms, insurance and our patient policies.", overview: "/about-us" }
};
const INITIAL_CARD_COUNT = 6;
let expandedCategory = null;

const routeHref = (path) => `#page=${encodeURIComponent(path).replace(/%2F/gi, "/")}`;

const renderTopicCards = (category) => {
  const matches = pages.filter((page) => pathForCategory(page, category));
  if (!matches.length) {
    careResults.innerHTML = `<p class="loading-note">We couldn’t load this section. Please call <a href="tel:+12143664600">(214) 366-4600</a> for help.</p>`;
    return;
  }
  const meta = categoryMeta[category] || { title: "", text: "" };
  const expanded = expandedCategory === category;
  const visible = expanded ? matches : matches.slice(0, INITIAL_CARD_COUNT);
  const cards = visible.map((page) => `<a class="topic-card" href="${routeHref(page.path)}">
      <div class="topic-card-image">${imageMarkup(pageImage(page), true, true)}</div>
      <div class="topic-card-copy"><h3>${escapeHtml(pageHeading(page))}</h3><p>${escapeHtml(firstParagraph(page))}</p><span class="topic-card-more">Learn more <span aria-hidden="true">→</span></span></div>
    </a>`).join("");
  const more = matches.length > INITIAL_CARD_COUNT
    ? `<button class="show-more" type="button" data-category="${category}" aria-expanded="${expanded}">${expanded ? "Show fewer topics" : `Show all ${matches.length} topics`}</button>` : "";
  const guides = category === "foot" && careDocuments.length ? `<div class="guide-list">
      <div class="guide-list-head"><h4>Downloadable patient guides</h4><span>${careDocuments.length} PDFs from our practice</span></div>
      <div class="guide-grid">${careDocuments.map((document) => `<a class="guide-item" href="${escapeHtml(document.local)}" target="_blank" rel="noopener"><span class="guide-icon" aria-hidden="true">PDF</span><span>${escapeHtml(document.text)}</span><span class="guide-arrow" aria-hidden="true">↓</span></a>`).join("")}</div>
    </div>` : "";
  const documentNotice = category === "foot" && careDocumentError
    ? `<p class="loading-note">Some patient guides are unavailable. Please call <a href="tel:+12143664600">(214) 366-4600</a> for help.</p>` : "";
  careResults.innerHTML = `<div class="panel-head">
      <div><h3>${escapeHtml(meta.title)}</h3><p>${escapeHtml(meta.text)}</p></div>
      ${meta.overview && pageIndex.has(meta.overview) ? `<a class="button button-outline" href="${routeHref(meta.overview)}">Overview <span aria-hidden="true">→</span></a>` : ""}
    </div>
    <div class="topic-card-grid">${cards}</div>${more}${guides}${documentNotice}`;
  careResults.classList.remove("is-animating");
  void careResults.offsetWidth;
  careResults.classList.add("is-animating");
};

const renderCategoryCounts = () => {
  document.querySelectorAll("[data-count]").forEach((badge) => {
    badge.textContent = String(pages.filter((page) => pathForCategory(page, badge.dataset.count)).length);
  });
};

const renderResources = () => {
  const iconByPath = {
    "/about-us/your-first-visit": "01",
    "/about-us/new-patient-forms": "↧",
    "/about-us/insurance-plans": "＋",
    "/about-us/testimonials": "♡",
    "/about-us/reviews": "★",
    "/about-us/podiatrist-vs-orthopedist": "↔"
  };
  const descriptionByPath = {
    "/about-us/your-first-visit": "Know what to expect and how to prepare.",
    "/about-us/new-patient-forms": "Find forms and information for new patients.",
    "/about-us/insurance-plans": "Review insurance information and coverage questions.",
    "/about-us/testimonials": "Read about patient experiences at our practice.",
    "/about-us/reviews": "See reviews and share feedback about your visit.",
    "/about-us/podiatrist-vs-orthopedist": "Learn how podiatric and orthopedic care differ."
  };
  const cards = resourcePaths.map((path) => pageIndex.get(path)).filter(Boolean);
  resourceGrid.innerHTML = cards.map((page) => `<a class="resource-card" href="#page=${encodeURIComponent(page.path).replace(/%2F/gi, "/")}">
    <span class="resource-icon" aria-hidden="true">${escapeHtml(iconByPath[page.path] || "↗")}</span>
    <h3>${escapeHtml(pageHeading(page))}</h3>
    <p>${escapeHtml(descriptionByPath[page.path] || page.description || "")}</p>
  </a>`).join("");
};

const firstParagraph = (page) => page.excerpt || page.blocks?.find((block) => block.type === "p" && block.text.trim())?.text || page.description || "";

const renderStories = () => {
  const articles = featuredArticlePaths.map((path) => pageIndex.get(path)).filter(Boolean);
  if (!articles.length) {
    storyGrid.innerHTML = `<p class="loading-note">Recent articles aren’t available right now. Browse the <a href="#page=/blogs">health library</a> or call us.</p>`;
    return;
  }
  storyGrid.innerHTML = articles.slice(0, 5).map((page) => {
    const image = pageImage(page);
    return `<a class="story-card" href="#page=${encodeURIComponent(page.path).replace(/%2F/gi, "/")}">
      <div class="story-image">${imageMarkup(image, true, true)}</div>
      <div class="story-copy"><small>Patient education</small><h3>${escapeHtml(pageHeading(page))}</h3><p>${escapeHtml(firstParagraph(page))}</p><span>Read article ↗</span></div>
    </a>`;
  }).join("");
};

const renderArchiveOptions = () => {
  const archives = pages.filter((page) => page.path.startsWith("/blogs/archive/"));
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const archiveDate = (page) => {
    const match = page.path.split("/").pop().match(/^(\d{1,2})(\d{4})$/);
    return match ? Number(match[2]) * 12 + Number(match[1]) : 0;
  };
  archives.sort((a, b) => archiveDate(b) - archiveDate(a));
  archiveSelect.innerHTML = `<option value="">Choose a month</option>` + archives.map((page) => {
    const key = page.path.split("/").pop();
    const match = key.match(/^(\d{1,2})(\d{4})$/);
    const label = match ? `${monthNames[Number(match[1]) - 1] || ""} ${match[2]}` : pageHeading(page);
    return `<option value="${escapeHtml(page.path)}">${escapeHtml(label)}</option>`;
  }).join("");
};

const getLinkTarget = (link) => {
  if (link.local) return link.local;
  const path = resolveRoute(canonicalPath(link.href));
  if (path === "/") return "#home";
  if (path && pageIndex.has(path)) return `#page=${encodeURIComponent(path).replace(/%2F/gi, "/")}`;
  if (path && (link.href.startsWith("http://") || link.href.startsWith("https://"))) return `https://www.afcdallas.com${path}`;
  return link.href;
};

const linkifyBlock = (block) => {
  const text = block.text || "";
  const candidates = (block.links || [])
    .filter((link) => link.text && link.href && text.toLowerCase().includes(link.text.toLowerCase()))
    .sort((a, b) => b.text.length - a.text.length);
  const tokens = [];
  let cursor = 0;
  while (cursor < text.length) {
    let best = null;
    for (const link of candidates) {
      const position = text.toLowerCase().indexOf(link.text.toLowerCase(), cursor);
      if (position >= 0 && (!best || position < best.position || (position === best.position && link.text.length > best.link.text.length))) {
        best = { position, link };
      }
    }
    if (!best) {
      tokens.push(escapeHtml(text.slice(cursor)));
      break;
    }
    if (best.position > cursor) tokens.push(escapeHtml(text.slice(cursor, best.position)));
    const end = best.position + best.link.text.length;
    const href = getLinkTarget(best.link);
    const isExternal = /^https?:/.test(href) && !href.startsWith("#");
    tokens.push(`<a href="${escapeHtml(href)}"${isExternal ? ' target="_blank" rel="noreferrer"' : ""}>${escapeHtml(text.slice(best.position, end))}</a>`);
    cursor = end;
  }
  return tokens.join("");
};

const renderEmbed = (block) => {
  let url;
  try { url = new URL(block.src); } catch { return ""; }
  const host = url.hostname.replace(/^www\./, "");
  if (!["youtube.com", "youtube-nocookie.com"].includes(host) || !url.pathname.startsWith("/embed/")) return "";
  url.searchParams.delete("controls");
  return `<div class="video-embed"><iframe src="${escapeHtml(url.href)}" title="${escapeHtml(block.title || "Video")}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
};

const renderContentBlocks = (blocks) => {
  let html = "";
  let listOpen = false;
  for (const block of blocks || []) {
    if (block.type === "embed") {
      if (listOpen) { html += "</ul>"; listOpen = false; }
      html += renderEmbed(block);
      continue;
    }
    if (block.type === "table") {
      if (listOpen) { html += "</ul>"; listOpen = false; }
      html += `<div class="table-wrap"><table><tbody>${(block.rows || []).map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      continue;
    }
    if (!block.text?.trim() || block.type === "h1") continue;
    if (block.type === "li") {
      if (!listOpen) { html += "<ul>"; listOpen = true; }
      html += `<li>${linkifyBlock(block)}</li>`;
      continue;
    }
    if (listOpen) { html += "</ul>"; listOpen = false; }
    if (block.type === "h2" || block.type === "h3" || block.type === "h4") {
      html += `<${block.type}>${escapeHtml(block.text)}</${block.type}>`;
    } else if (block.type === "blockquote") {
      html += `<blockquote>${linkifyBlock(block)}</blockquote>`;
    } else if (block.type === "dt") {
      html += `<h3>${linkifyBlock(block)}</h3>`;
    } else {
      html += `<p>${linkifyBlock(block)}</p>`;
    }
  }
  if (listOpen) html += "</ul>";
  return html;
};

const relatedPagesFor = (page) => {
  const related = [];
  for (const block of page.blocks || []) {
    for (const link of block.links || []) {
      const path = resolveRoute(canonicalPath(link.href));
      const target = path && pageIndex.get(path);
      if (target && path !== page.path && !related.some((item) => item.path === path)) related.push({ path, title: pageHeading(target) });
      if (related.length >= 5) return related;
    }
  }
  return related;
};

const loadPageContent = async (record) => {
  if (pageContentCache.has(record.path)) return pageContentCache.get(record.path);
  const response = await fetch(record.contentUrl, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Page content request failed (${response.status}).`);
  const page = await response.json();
  pageContentCache.set(record.path, page);
  return page;
};

const renderPage = async (requestedPath) => {
  const requestId = ++activeRender;
  const path = resolveRoute(requestedPath);
  const record = pageIndex.get(path);
  if (!record) {
    homeView.hidden = true;
    pageView.hidden = false;
    pageView.innerHTML = `<div class="not-found"><p class="eyebrow"><span></span> Page not found</p><h1>Let’s find your next step.</h1><p>We couldn’t find that page in this site’s content library.</p><a class="button button-dark" href="#care">Browse care topics</a></div>`;
    document.title = "Page not found | Advanced Foot & Ankle Care Specialists";
    return;
  }
  homeView.hidden = true;
  pageView.hidden = false;
  pageView.innerHTML = `<p class="loading-note">Loading ${escapeHtml(pageHeading(record))}…</p>`;
  document.title = `${pageHeading(record)} | Advanced Foot & Ankle Care Specialists`;
  let page;
  try {
    page = await loadPageContent(record);
  } catch (error) {
    console.error(`Could not load content for ${path}.`, error);
    if (requestId !== activeRender) return;
    pageView.innerHTML = `<div class="not-found"><p class="eyebrow"><span></span> Content temporarily unavailable</p><h1>${escapeHtml(pageHeading(record))}</h1><p>We couldn’t load this page. Please call <a href="tel:+12143664600">(214) 366-4600</a> and our team will help.</p></div>`;
    return;
  }
  if (requestId !== activeRender) return;
  const title = pageHeading(page);
  const image = pageImage(page);
  const allImages = (page.images || []).filter((item) => item.local && !item.local.includes("scroll-top") && !item.local.toLowerCase().endsWith(".mp4"));
  const introIndex = page.blocks?.findIndex((block) => block.type === "p" && block.text.trim()) ?? -1;
  const intro = path === "/contact-us"
    ? "We’re here to help with general questions and scheduling."
    : introIndex >= 0 ? linkifyBlock(page.blocks[introIndex]) : escapeHtml(page.description || "");
  const bodyBlocks = (page.blocks || []).filter((_, index) => index !== introIndex);
  const parents = [];
  const segments = path.split("/").filter(Boolean);
  for (let i = 1; i < segments.length; i++) {
    const parentPath = `/${segments.slice(0, i).join("/")}`;
    if (pageIndex.has(parentPath) && parentPath !== path) parents.push(pageIndex.get(parentPath));
  }
  const related = relatedPagesFor(page);
  const sourceNotice = path === "/contact-us" ? `
    <div class="source-action"><h2>Send a general question</h2><p>Please do not submit protected health information through the contact form.</p><a class="button button-dark" href="https://www.afcdallas.com/contact-us" target="_blank" rel="noopener noreferrer">Open the practice’s contact form <span aria-hidden="true">↗</span></a><p>Or call <a href="tel:+12143664600">(214) 366-4600</a>.</p></div>`
    : path === "/about-us/testimonials" || path === "/about-us/reviews" ? `
    <div class="source-action"><h2>${path.endsWith("testimonials") ? "Patient testimonials" : "Patient reviews"}</h2><p>View this content on the practice’s original website.</p><a class="button button-dark" href="https://www.afcdallas.com${path}" target="_blank" rel="noopener noreferrer">Visit the original page <span aria-hidden="true">↗</span></a></div>` : "";
  const crumbs = [`<a href="#home">Home</a>`, ...parents.map((item) => routeLink(item.path, pageHeading(item))), `<span aria-current="page">${escapeHtml(title)}</span>`].join("<span aria-hidden=\"true\">/</span>");
  const gallery = path !== "/contact-us" && allImages.length > 1 ? `<div class="detail-gallery">${allImages.slice(1).map((item) => `<figure><img src="${escapeHtml(item.local)}" alt="${escapeHtml(item.alt || title)}" loading="lazy">${item.alt ? `<figcaption>${escapeHtml(item.alt)}</figcaption>` : ""}</figure>`).join("")}</div>` : "";
  pageView.innerHTML = `
    <nav class="page-breadcrumbs" aria-label="Breadcrumb">${crumbs}</nav>
    <div class="detail-hero">
      <div class="detail-hero-copy"><p class="eyebrow"><span></span> ${page.created ? `Health library · ${escapeHtml(page.created)}` : "Advanced Foot &amp; Ankle Care Specialists"}</p><h1>${escapeHtml(title)}</h1><p>${intro}</p></div>
      <div class="detail-hero-image">${imageMarkup(image, false)}</div>
    </div>
    <div class="detail-body">
      <article class="detail-content"><div class="detail-block">${renderContentBlocks(bodyBlocks)}</div>${sourceNotice}${gallery}
        <div class="detail-cta"><div><h2>Have questions about your care?</h2><p>Our Dallas team is ready to help you find the right next step.</p></div><a class="button button-lime" href="tel:+12143664600">Call (214) 366-4600 <span aria-hidden="true">↗</span></a></div>
      </article>
      <aside class="detail-sidebar"><h2>Helpful next steps</h2><div class="related-list">${related.length ? related.map((item) => `<a href="#page=${encodeURIComponent(item.path).replace(/%2F/gi, "/")}">${escapeHtml(item.title)}<span aria-hidden="true">↗</span></a>`).join("") : routeLink("/about-us/your-first-visit", "Plan your first visit")}</div><div class="sidebar-book"><p>Request a visit online or call our office.</p><a class="button button-dark" href="${bookingUrl}" target="_blank" rel="noreferrer">Book online <span aria-hidden="true">↗</span></a></div></aside>
    </div>`;
  document.title = `${title} | Advanced Foot & Ankle Care Specialists`;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const showHome = () => {
  activeRender += 1;
  homeView.hidden = false;
  pageView.hidden = true;
  document.title = "Advanced Foot & Ankle Care Specialists | Dallas, TX";
};

const openCurrentRoute = () => {
  const match = window.location.hash.match(/^#page=(.*)$/);
  if (!match) {
    showHome();
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && window.location.hash !== "#home") requestAnimationFrame(() => target.scrollIntoView());
    return;
  }
  let path;
  try { path = decodeURIComponent(match[1]); } catch { path = match[1]; }
  renderPage(path);
  if (navigation) navigation.classList.remove("is-open");
  if (menuButton) menuButton.setAttribute("aria-expanded", "false");
};

const searchablePages = () => pages.filter((page) => page.path !== "/" && page.path !== "/sitemap" && !page.path.startsWith("/blogs/archive/"));

const searchSite = (query) => {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    searchResults.classList.remove("is-visible");
    searchResults.innerHTML = "";
    return;
  }
  const foundPages = searchablePages().map((page) => {
    const heading = pageHeading(page);
    const text = `${heading} ${page.description || ""} ${page.searchText || ""}`.toLowerCase();
    const index = text.indexOf(needle);
    return index >= 0 ? {
      heading,
      href: `#page=${encodeURIComponent(page.path).replace(/%2F/gi, "/")}`,
      label: page.path.startsWith("/blogs/") ? "Health library" : "Care & patient information",
      score: (heading.toLowerCase().includes(needle) ? 2 : 0) + (page.path.startsWith("/blogs/") ? 0 : 1)
    } : null;
  }).filter(Boolean);
  const foundDocuments = careDocuments.filter((document) => document.text.toLowerCase().includes(needle)).map((document) => ({
    heading: document.text, href: document.local, label: "Patient guide (PDF)", score: 3
  }));
  const found = [...foundPages, ...foundDocuments].sort((a, b) => b.score - a.score).slice(0, 9);
  searchResults.classList.add("is-visible");
  const documentNotice = careDocumentError ? `<p class="search-empty">Some patient guides could not be searched. Please call <a href="tel:+12143664600">(214) 366-4600</a> for help.</p>` : "";
  searchResults.innerHTML = (found.length ? found.map(({ heading, href, label }) => `<a class="search-result" href="${escapeHtml(href)}"><strong>${escapeHtml(heading)}</strong><small>${escapeHtml(label)}</small></a>`).join("") : `<p class="search-empty">No matches found. Try another term or call <a href="tel:+12143664600">(214) 366-4600</a>.</p>`) + documentNotice;
};

const showCatalogError = (error) => {
  console.error("Could not load the local site content catalog.", error);
  const message = `<p class="loading-note">We couldn’t load the care library right now. Please call <a href="tel:+12143664600">(214) 366-4600</a> and our team will help.</p>`;
  careResults.innerHTML = message;
  resourceGrid.innerHTML = message;
  storyGrid.innerHTML = message;
};

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("is-open", !expanded);
  });
  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
      const dropdown = event.target.closest("details");
      if (dropdown) dropdown.open = false;
    }
  });
}

const tabs = [...document.querySelectorAll(".topic-tab")];
const activateTab = (tab, focus = false) => {
  tabs.forEach((item) => {
    const active = item === tab;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
  });
  careResults.setAttribute("aria-labelledby", tab.id);
  expandedCategory = null;
  renderTopicCards(tab.dataset.category);
  if (focus) tab.focus({ preventScroll: true });
  const rail = tab.parentElement;
  if (rail.scrollWidth > rail.clientWidth) {
    rail.scrollTo({ left: tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }
};
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (step) {
      event.preventDefault();
      activateTab(tabs[(index + step + tabs.length) % tabs.length], true);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      activateTab(tabs[event.key === "Home" ? 0 : tabs.length - 1], true);
    }
  });
});
careResults?.addEventListener("click", (event) => {
  const button = event.target.closest(".show-more");
  if (!button) return;
  const category = button.dataset.category;
  expandedCategory = expandedCategory === category ? null : category;
  renderTopicCards(category);
  careResults.querySelector(".show-more")?.focus();
});

const siteHeader = document.querySelector(".site-header");
const updateHeader = () => siteHeader?.classList.toggle("is-scrolled", window.scrollY > 12);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const revealTargets = () => document.querySelectorAll(".section-intro, .experience-card, .doctor-photo-wrap, .doctor-copy, .resource-card, .story-card, .location-panel, .cta-inner, .care-browser, .search-panel");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  const observeNew = () => revealTargets().forEach((element, index) => {
    if (element.classList.contains("reveal")) return;
    element.classList.add("reveal");
    element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    observer.observe(element);
  });
  observeNew();
  window.addEventListener("load", observeNew);
  document.addEventListener("site:rendered", observeNew);
}

searchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  searchSite(searchInput.value);
});
searchInput?.addEventListener("input", () => searchSite(searchInput.value));
archiveSelect?.addEventListener("change", () => {
  if (archiveSelect.value) window.location.hash = `#page=${encodeURIComponent(archiveSelect.value).replace(/%2F/gi, "/")}`;
});

document.body.addEventListener("click", (event) => {
  const link = event.target.closest("a[href^='#page=']");
  if (link) {
    let route;
    try { route = decodeURIComponent(link.getAttribute("href").slice("#page=".length)); } catch { route = ""; }
    route = resolveRoute(route);
    if (pageIndex.has(route)) {
      event.preventDefault();
      window.location.hash = `#page=${encodeURIComponent(route).replace(/%2F/gi, "/")}`;
    }
    return;
  }
  const homeLink = event.target.closest("a[href='#home']");
  if (homeLink && window.location.hash.startsWith("#page=")) {
    event.preventDefault();
    window.location.hash = "#home";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

window.addEventListener("hashchange", openCurrentRoute);
document.querySelector("#year").textContent = String(new Date().getFullYear());

fetch("site-index.json", { cache: "reload" })
  .then((response) => {
    if (!response.ok) throw new Error(`Content request failed (${response.status}).`);
    return response.json();
  })
  .then((data) => {
    pages = Array.isArray(data.pages) ? data.pages : [];
    pageIndex = new Map(pages.map((page) => [page.path, page]));
    renderTopicCards("foot");
    renderCategoryCounts();
    renderResources();
    renderStories();
    renderArchiveOptions();
    document.dispatchEvent(new Event("site:rendered"));
    openCurrentRoute();
    const footPage = pageIndex.get("/foot-pain");
    const loadDocuments = footPage ? loadPageContent(footPage) : Promise.reject(new Error("Foot care page is missing from the catalog."));
    loadDocuments.then((footContent) => {
      careDocuments = (footContent.blocks || []).flatMap((block) => block.links || [])
        .filter((link) => link.local && /\.pdf$/i.test(link.local));
    }).catch((error) => {
      console.error("Could not load foot care patient guides.", error);
      careDocumentError = true;
    }).finally(() => {
      const activeTab = document.querySelector(".topic-tab.is-active");
      if (activeTab?.dataset.category === "foot") renderTopicCards("foot");
      if (searchInput?.value.trim()) searchSite(searchInput.value);
    });
  })
  .catch(showCatalogError);
