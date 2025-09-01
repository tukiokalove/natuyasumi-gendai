/* ===============================
   基本ユーティリティ
=============================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* 年の自動更新 */
$("#year").textContent = new Date().getFullYear();

/* スムーズスクロール + アクティブ制御 */
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.innerWidth < 960) closeMenu();
  });
});

/* モバイルメニュー */
const nav = $("#site-nav");
const navBtn = $(".nav-toggle");
function openMenu(){ nav.classList.add('open'); navBtn.setAttribute('aria-expanded','true'); }
function closeMenu(){ nav.classList.remove('open'); navBtn.setAttribute('aria-expanded','false'); }
navBtn.addEventListener('click', () => {
  const expanded = navBtn.getAttribute('aria-expanded') === 'true';
  expanded ? closeMenu() : openMenu();
});

/* トップへ戻る */
const toTop = $("#toTop");
window.addEventListener('scroll', () => {
  if (window.scrollY > 320) toTop.classList.add('show');
  else toTop.classList.remove('show');
});
toTop.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));

/* ニュース（ダミーデータ → ここをCMS/JSON等に差し替え可能） */
const newsData = [
  { date:"2025-08-01", cat:"event",    title:"学校説明会のご案内（9/7 本校）", url:"#"},
  { date:"2025-07-24", cat:"notice",   title:"夏季休業期間中の事務取扱いについて", url:"#"},
  { date:"2025-07-10", cat:"media",    title:"地域連携プロジェクトが新聞掲載されました", url:"#"},
  { date:"2025-06-28", cat:"admission",title:"令和7年度 入試説明資料（暫定版）公開", url:"#"},
  { date:"2025-06-18", cat:"event",    title:"産業祭へ出展します", url:"#"}
];
const newsList = $("#newsList");
const newsFilter = $("#newsFilter");

function renderNews(filter = "all"){
  newsList.innerHTML = "";
  newsData
    .filter(n => filter === "all" ? true : n.cat === filter)
    .sort((a,b)=> b.date.localeCompare(a.date))
    .forEach(n => {
      const li = document.createElement('li');
      li.className = 'news-item';
      li.innerHTML = `
        <time class="news-date" datetime="${n.date}">${formatJP(n.date)}</time>
        <span class="news-title"><a href="${n.url}">${escapeHTML(n.title)}</a></span>
        <span class="news-cat">${labelOf(n.cat)}</span>
      `;
      newsList.appendChild(li);
    });
}
function labelOf(cat){
  return {event:"行事", notice:"連絡", admission:"入試", media:"メディア"}[cat] ?? cat;
}
function formatJP(iso){
  const d = new Date(iso);
  const y = d.getFullYear(), m = d.getMonth()+1, day = d.getDate();
  return `${y}/${String(m).padStart(2,"0")}/${String(day).padStart(2,"0")}`;
}
function escapeHTML(s){ return s.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])) }
newsFilter.addEventListener('change', e => renderNews(e.target.value));
renderNews();

/* 西農日記（ダミー生成） */
const diaryGrid = $("#diaryGrid");
const diarySeed = [
  {title:"トマトの収穫が最盛期", img:"https://images.unsplash.com/photo-1546470427-0fddeb53817e?w=1200&auto=format&fit=crop"},
  {title:"施設園芸で環境制御の実験", img:"https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=1200&auto=format&fit=crop"},
  {title:"地域イベントに出展しました", img:"https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&auto=format&fit=crop"},
  {title:"加工実習で新商品試作", img:"https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=1200&auto=format&fit=crop"},
  {title:"ドローンで圃場を点検", img:"https://images.unsplash.com/photo-1529078155058-5d716f45d604?w=1200&auto=format&fit=crop"},
  {title:"探究活動の中間発表", img:"https://images.unsplash.com/photo-1520975935225-54f4a6c6b26b?w=1200&auto=format&fit=crop"},
];
function renderDiary(){
  diaryGrid.innerHTML = "";
  diarySeed.forEach(item => {
    const card = document.createElement('article');
    card.className = 'diary-card';
    card.innerHTML = `
      <figure class="ratio-4x3">
        <img class="img-cover" src="${item.img}" alt="">
      </figure>
      <div class="body">
        <h3>${escapeHTML(item.title)}</h3>
        <p class="muted">#西農日記</p>
      </div>
    `;
    diaryGrid.appendChild(card);
  });
}
renderDiary();

/* 学科タブ */
const tabButtons = $$('.tab');
const tabPanels  = $$('.tab-panel');
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    tabButtons.forEach(b => b.classList.remove('active'));
    tabPanels.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = $('#' + btn.getAttribute('aria-controls'));
    panel.classList.add('active');
    tabButtons.forEach(b => {
      b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
    });
  });
});

/* 問い合わせ（ダミー送信・簡易バリデーション） */
const form = $("#contactForm");
const formMsg = $("#formMsg");
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const values = Object.fromEntries(fd.entries());
  if(!values.name || !values.email || !values.subject || !values.message){
    showMsg("未入力の項目があります。", false);
    return;
  }
  // 実運用では fetch で送信
  form.reset();
  showMsg("送信を受け付けました。担当からご連絡します。", true);
});
function showMsg(text, ok){
  formMsg.textContent = text;
  formMsg.style.color = ok ? "#74ffa5" : "#ffa9a9";
}

/* 初回フォーカス用: スキップリンク到達時の視認性 */
const skip = document.querySelector('.skip-link');
skip.addEventListener('focus', () => skip.classList.add('focus'));
