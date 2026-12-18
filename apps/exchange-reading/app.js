const API = "https://notion-calendar-api-new.codud9028.workers.dev/api/exchange-books";
const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl = (value) => { try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) ? url.href : ""; } catch { return ""; } };
const dateLabel = (date) => date.slice(0, 10).replaceAll("-", ". ");
let books = [];
function cover(book, cls = "") { const src = safeUrl(book.cover); return `<div class="cover ${cls}">${src ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(book.title)} 표지" loading="lazy" onerror="this.remove()">` : ""}<span>${escapeHtml(book.title)}</span></div>`; }
function render() {
  const q = $("#search").value.trim().toLowerCase(), genre = $("#genre").value;
  const filtered = books.filter(b => (!genre || b.genre === genre) && `${b.title} ${b.author || ""}`.toLowerCase().includes(q));
  $("#books").innerHTML = filtered.map((b, i) => `<button class="book-card" data-id="${escapeHtml(b.id)}" style="--index:${i}"><div class="cover-wrap">${cover(b)}<span class="cover-arrow">↗</span></div><span class="book-date">${dateLabel(b.date)} <i>·</i> ${escapeHtml(b.genre || "책")}</span><strong>${escapeHtml(b.title)}</strong><span class="author">${escapeHtml(b.author || "작가 미상")}</span></button>`).join("");
  $("#empty").hidden = filtered.length > 0;
}
function showBook(id) {
  const b = books.find(book => book.id === id); if (!b) return;
  const url = safeUrl(b.url);
  $("#detail-content").innerHTML = `<div class="detail-top">${cover(b, "detail-cover")}<div><p class="eyebrow">OUR SHARED BOOK · ${dateLabel(b.date)}</p><h2 id="detail-title">${escapeHtml(b.title)}</h2><p class="detail-author">${escapeHtml(b.author || "작가 미상")} <span>·</span> ${escapeHtml(b.genre || "분야 미입력")}</p><div class="detail-rule"></div><h3>이 책에 대하여</h3><p class="summary">${escapeHtml(b.summary || "아직 소개가 적혀 있지 않아요.")}</p>${b.keywords ? `<p class="keywords">${escapeHtml(b.keywords.split(",").slice(0, 5).map(x => `#${x.trim()}`).join("  "))}</p>` : ""}${url ? `<a class="notion-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Notion에서 책 보기 ↗</a>` : ""}</div></div><div class="reviews"><div class="review-head"><p class="eyebrow">TWO READERS, TWO STORIES</p><h3>같은 책, 두 개의 마음 <span>✳</span></h3><p>한 권의 책을 읽고 각자의 언어로 남긴 이야기.</p></div><div class="review-grid"><article><span>01 / 나의 감상</span><p>${escapeHtml(b.review1 || "이 책을 읽은 나의 이야기를 기다리고 있어요.")}</p></article><article><span>02 / 친구의 감상</span><p>${escapeHtml(b.review2 || "이 책을 읽은 친구의 이야기를 기다리고 있어요.")}</p></article></div></div>`;
  $("#detail").showModal();
}
async function init() {
  let response;
  try { response = await fetch(API, { signal: AbortSignal.timeout(5000) }); if (!response.ok) throw Error(); const data = await response.json(); if (!Array.isArray(data)) throw Error(); books = data; }
  catch { $("#load-note").textContent = "책을 불러오지 못했어요. 잠시 후 다시 시도해 주세요."; return; }
  books = books.filter(b => b.date && b.title).sort((a,b) => b.date.localeCompare(a.date));
  $("#load-note").textContent = "노션에 기록된 교환독서 책을 보여드려요.";
  $("#count").innerHTML = `${books.length}<small> 권</small>`;
  $("#first").textContent = books.length ? dateLabel(books.at(-1).date) : "—";
  [...new Set(books.map(b => b.genre).filter(Boolean))].sort().forEach(g => $("#genre").add(new Option(g,g)));
  $("#timeline-list").innerHTML = books.map(b => `<button class="timeline-item" data-id="${escapeHtml(b.id)}"><span class="timeline-date">${dateLabel(b.date)}</span><span class="timeline-dot"></span>${cover(b, "timeline-cover")}<span class="timeline-text"><strong>${escapeHtml(b.title)}</strong><small>${escapeHtml(b.author || "작가 미상")} · ${escapeHtml(b.genre || "책")}</small></span><span class="timeline-arrow">↗</span></button>`).join("") || '<p class="empty">아직 기록된 책이 없어요.</p>';
  render();
}
document.addEventListener("click", e => { const item = e.target.closest("[data-id]"); if (item) showBook(item.dataset.id); });
$("#search").addEventListener("input", render); $("#genre").addEventListener("change", render); $("#close").addEventListener("click", () => $("#detail").close());
$("#detail").addEventListener("click", e => { if (e.target === $("#detail")) $("#detail").close(); });
init();
