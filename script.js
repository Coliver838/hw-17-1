const demo = [
  ["photo-1470252649378-9c29740c9fa8", "Золотий світанок", "природа, світанок"],
  ["photo-1500530855697-b586d89ba3ee", "Дорога крізь гори", "подорожі, гори"],
  ["photo-1470770841072-f978cf4d019e", "Тиша озера", "вода, пейзаж"],
  ["photo-1501785888041-af3ef285b470", "Гірське повітря", "гори, природа"],
  ["photo-1472214103451-9374bd1c798e", "Зелений спокій", "ліс, природа"],
  ["photo-1441974231531-c6227db76b6e", "Лісова стежка", "ліс, дерева"],
  ["photo-1490750967868-88aa4486c946", "Пелюстки весни", "квіти, весна"],
  ["photo-1507525428034-b723cf961d3e", "Берег мрій", "море, відпочинок"],
  ["photo-1500534623283-312a0f2597c9", "Далекі вершини", "гори, небо"],
  ["photo-1518837695005-2083093ee35b", "Ритм океану", "хвилі, море"],
  ["photo-1448375240586-882707db888b", "Крізь крони", "ліс, природа"],
  ["photo-1464822759023-fed622ff2c3b", "На висоті", "гори, подорожі"],
];
const heights = [270, 210, 320, 230, 290, 220, 260, 200, 310, 235, 275, 215];
let apiKey = localStorage.getItem("pixabayKey") || "",
  page = 1,
  total = 0,
  items = [],
  loading = false;
const gallery = document.querySelector("#gallery"),
  notice = document.querySelector("#notice"),
  loader = document.querySelector("#loader"),
  loadBtn = document.querySelector("#load");
document.querySelector("#apiKey").value = apiKey;
function card(item, i) {
  const photo =
    item.webformatURL ||
    `https://images.unsplash.com/${item.id}?auto=format&fit=crop&w=900&q=85`;
  const title = item.tags
    ? item.tags.split(",").slice(0, 2).join(" · ")
    : item.title;
  const user = item.user || "Pixabay";
  const likes = item.likes ?? "Editor’s choice";
  const img = document.createElement("img");
  img.src = photo;
  img.alt = title;
  img.loading = "lazy";
  img.style.height = (heights[i % heights.length] || 240) + "px";
  const el = document.createElement("article");
  el.className = "card";
  el.innerHTML = `<div class="photo"><button class="save" aria-label="Зберегти зображення"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg></button></div><div class="info"><p class="title" title="${title}">${title}</p><div class="meta"><span>© ${user}</span><span>${typeof likes === "number" ? "♥ " + likes : likes}</span></div></div>`;
  el.querySelector(".photo").prepend(img);
  el.querySelector(".save").onclick = (e) =>
    e.currentTarget.classList.toggle("active");
  return el;
}
function render() {
  let q = document.querySelector("#filter").value.toLowerCase();
  let list = items.filter((x) =>
    (x.tags || x.title || "").toLowerCase().includes(q),
  );
  if (document.querySelector("#sort").value === "new")
    list = [...list].reverse();
  gallery.replaceChildren(...list.map(card));
  document.querySelector("#shown").textContent = list.length;
  document.querySelector("#empty").hidden = !!list.length || !items.length;
}
function setNotice(msg, show = true) {
  notice.innerHTML = msg;
  notice.classList.toggle("show", show);
}
async function fetchPage() {
  if (loading) return;
  loading = true;
  loader.classList.add("show");
  loadBtn.disabled = true;
  try {
    if (apiKey) {
      const url = new URL("https://pixabay.com/api/");
      url.search = new URLSearchParams({
        key: apiKey,
        editors_choice: "true",
        image_type: "photo",
        safesearch: "true",
        per_page: "12",
        page: String(page),
      }).toString();
      const res = await fetch(url);
      if (!res.ok)
        throw new Error(
          res.status === 403
            ? "Перевірте API-ключ і ліміти Pixabay."
            : "Не вдалося отримати дані Pixabay.",
        );
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const got = data.hits || [];
      total = data.totalHits || 0;
      if (!got.length && page === 1)
        throw new Error("Pixabay не повернув зображень.");
      items.push(...got);
      page++;
      setNotice("", false);
      document.querySelector("#config").style.display = "none";
    } else {
      const start = items.length;
      items.push(
        ...demo.slice(start, start + 6).map((d, i) => ({
          id: d[0],
          title: d[1],
          tags: d[2],
          user: "Pixabay community",
          likes: Math.floor(120 + Math.random() * 900),
        })),
      );
      total = demo.length;
      page++;
      setNotice(
        'Переглядаєте демо-добірку. Щоб завантажувати актуальні зображення Pixabay, додайте свій API-ключ вище. <a href="https://pixabay.com/api/docs/" target="_blank" rel="noreferrer">Як отримати ключ ↗</a>',
      );
    }
    render();
    loadBtn.style.display = items.length >= total ? "none" : "flex";
  } catch (err) {
    setNotice(err.message);
    if (!items.length) {
      items = demo.slice(0, 6).map((d) => ({
        id: d[0],
        title: d[1],
        tags: d[2],
        user: "Pixabay community",
      }));
      total = demo.length;
      render();
    }
    loadBtn.textContent = "Спробувати ще раз ↻";
  } finally {
    loading = false;
    loader.classList.remove("show");
    loadBtn.disabled = false;
  }
}
document.querySelector("#connect").onclick = () => {
  apiKey = document.querySelector("#apiKey").value.trim();
  if (!apiKey) {
    setNotice("Введіть API-ключ Pixabay, щоб підключитися.");
    return;
  }
  localStorage.setItem("pixabayKey", apiKey);
  items = [];
  page = 1;
  gallery.replaceChildren();
  fetchPage();
};
loadBtn.onclick = fetchPage;
document.querySelector("#filter").oninput = render;
document.querySelector("#sort").onchange = render;
fetchPage();
