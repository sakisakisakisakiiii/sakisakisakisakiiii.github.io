// =========================================================
// 作品データ（ここを追加・編集するだけでギャラリーに反映されます）
// =========================================================
const WORKS = [
  {
    id: "work-01",
    title: "森の小さな観察者たち",
    category: "Illustration",
    year: "2026",
    spec: "デジタル・水彩テクスチャ / A3",
    comment: "落ち葉の下や朽ち木に暮らす小さな生きものたちの視点を描いたイラストレーション。",
    images: [
      createPlaceholderArt("#e8ece6", "#4b5d4e", "Illustration 01 - Main"),
      createPlaceholderArt("#dfe5dc", "#3a4a3d", "Illustration 01 - Detail")
    ]
  },
  {
    id: "work-02",
    title: "竹と和紙の標本オブジェ",
    category: "Object",
    year: "2026",
    spec: "真竹・手漉き和紙 / W180 × D120 × H240 mm",
    comment: "里山の竹林整備で切り出した竹を割り、繊維の透け感を活かして構成した立体作品。",
    images: [
      createPlaceholderArt("#eee9df", "#6c5d48", "Object 01 - Front"),
      createPlaceholderArt("#e5dfd3", "#584b39", "Object 01 - Side"),
      createPlaceholderArt("#dcd5c7", "#473c2d", "Object 01 - Texture")
    ]
  },
  {
    id: "work-03",
    title: "書籍『生きものの時間』装画",
    category: "Illustration",
    year: "2025",
    spec: "アクリルガッシュ・色鉛筆 / B5判",
    comment: "季節の移ろいとともに姿を変える昆虫と植物の循環をテーマにしたカバーイラスト。",
    images: [
      createPlaceholderArt("#e9e6ec", "#564e66", "Illustration 02 - Cover")
    ]
  },
  {
    id: "work-04",
    title: "枝と蔓の巣箱構造",
    category: "Object",
    year: "2025",
    spec: "剪定枝・アケビ蔓・蜜蝋 / W220 × D200 × H310 mm",
    comment: "鳥や蜂が自然界で編む巣の構造から着想を得た、自立式の立体造形。",
    images: [
      createPlaceholderArt("#ebe5dc", "#695642", "Object 02 - View 1"),
      createPlaceholderArt("#e0d8cc", "#524333", "Object 02 - View 2")
    ]
  },
  {
    id: "work-05",
    title: "土の中のネットワーク図鑑",
    category: "Illustration",
    year: "2025",
    spec: "ペン・デジタル彩色 / A2",
    comment: "菌糸やミミズ、植物の根が織りなす地中のつながりを俯瞰図として表現した作品。",
    images: [
      createPlaceholderArt("#e4eae8", "#3f5954", "Illustration 03 - Full"),
      createPlaceholderArt("#d8e1de", "#314743", "Illustration 03 - Zoom")
    ]
  },
  {
    id: "work-06",
    title: "風の輪郭（モビール）",
    category: "Object",
    year: "2024",
    spec: "ヒノキ薄板・真鍮線 / W450 × H520 mm",
    comment: "わずかな空気の流れを受けて静かに揺れ動く、軽やかなモビール作品。",
    images: [
      createPlaceholderArt("#ecebe6", "#59574f", "Object 03 - Hanging")
    ]
  }
];

// ダミー表示用の軽量SVG生成（実画像に差し替えたら不要です）
function createPlaceholderArt(bgColor, accentColor, label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="${bgColor}" />
      <circle cx="400" cy="275" r="110" fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.45" />
      <line x1="250" y1="275" x2="550" y2="275" stroke="${accentColor}" stroke-width="1" opacity="0.3" />
      <text x="400" y="455" text-anchor="middle" fill="${accentColor}" font-family="sans-serif" font-size="18" letter-spacing="2">
        ${label}
      </text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// =========================================================
// DOM要素と状態管理
// =========================================================
const galleryGrid = document.getElementById("gallery-grid");
const filterButtons = document.querySelectorAll(".filter-btn");

const modal = document.getElementById("work-modal");
const modalImage = document.getElementById("modal-image");
const modalThumbs = document.getElementById("modal-thumbs");
const modalCategory = document.getElementById("modal-category");
const modalTitle = document.getElementById("modal-title");
const modalYear = document.getElementById("modal-year");
const modalSpec = document.getElementById("modal-spec");
const modalComment = document.getElementById("modal-comment");

let currentFilter = "all";
let isTransitioning = false;

// =========================================================
// ギャラリー描画
// =========================================================
function renderGallery(filter = "all") {
  const filteredWorks =
    filter === "all"
      ? WORKS
      : WORKS.filter((work) => work.category === filter);

  galleryGrid.innerHTML = "";

  filteredWorks.forEach((work) => {
    const card = document.createElement("article");
    card.className = "work-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${work.title} の詳細を見る`);

    card.innerHTML = `
      <div class="work-thumb">
        <img src="${work.images[0]}" alt="${work.title}" loading="lazy" />
      </div>
      <div class="work-caption">
        <h2 class="work-title">${work.title}</h2>
        <span class="work-tag">${work.category}</span>
      </div>
    `;

    const handleSelect = () => triggerCardAndOpenModal(card, work);

    card.addEventListener("click", handleSelect);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleSelect();
      }
    });

    galleryGrid.appendChild(card);
  });
}

// マイクロインタラクションを実行してからモーダルを開く
function triggerCardAndOpenModal(card, work) {
  if (isTransitioning) return;
  isTransitioning = true;

  // モバイル対応端末では軽い触覚フィードバックも付与
  if (navigator.vibrate) {
    navigator.vibrate(12);
  }

  card.classList.remove("is-triggered");
  void card.offsetWidth;
  card.classList.add("is-triggered");

  window.setTimeout(() => {
    openModal(work);
    card.classList.remove("is-triggered");
    isTransitioning = false;
  }, 240);
}

// =========================================================
// モーダル制御
// =========================================================
function openModal(work) {
  modalCategory.textContent = work.category;
  modalTitle.textContent = work.title;
  modalYear.textContent = work.year;
  modalSpec.textContent = work.spec;
  modalComment.textContent = work.comment;

  setModalImage(work.images[0], work.title);
  renderModalThumbs(work);

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function setModalImage(src, altText) {
  modalImage.src = src;
  modalImage.alt = altText;
}

function renderModalThumbs(work) {
  modalThumbs.innerHTML = "";

  if (!work.images || work.images.length <= 1) {
    modalThumbs.style.display = "none";
    return;
  }

  modalThumbs.style.display = "flex";

  work.images.forEach((imgSrc, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "modal-thumb-btn" + (index === 0 ? " is-active" : "");
    btn.setAttribute("aria-label", `画像 ${index + 1} を表示`);
    btn.innerHTML = `<img src="${imgSrc}" alt="" />`;

    btn.addEventListener("click", () => {
      setModalImage(imgSrc, `${work.title} (${index + 1})`);
      modalThumbs.querySelectorAll(".modal-thumb-btn").forEach((el) => {
        el.classList.remove("is-active");
      });
      btn.classList.add("is-active");
    });

    modalThumbs.appendChild(btn);
  });
}

// =========================================================
// イベント登録
// =========================================================
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const selected = btn.dataset.filter;
    if (selected === currentFilter) return;

    currentFilter = selected;
    filterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    renderGallery(currentFilter);
  });
});

modal.querySelectorAll("[data-close-modal]").forEach((el) => {
  el.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("is-open")) {
    closeModal();
  }
});

// 初期描画
renderGallery("all");
