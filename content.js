console.log("YouTube Customizer Loaded");

// --------------------
// 1. 내 재생목록 버튼 & 제목 리스트 표시
// --------------------
function injectPlaylistButton() {
  const header = document.querySelector("#masthead-container");
  if (!header || document.querySelector("#my-playlist-btn")) return;

  const btn = document.createElement("button");
  btn.id = "my-playlist-btn";
  btn.innerText = "내 재생목록 불러오기";
  btn.style.marginLeft = "20px";
  btn.style.zIndex = "100";
  btn.style.position = "fixed";
  btn.style.top = "10px";
  btn.style.left = "10px";

  btn.onclick = () => {
    chrome.runtime.sendMessage({ type: "FETCH_PLAYLIST" }, (response) => {
      console.log(response);
      if (response.error) {
        alert("재생목록을 가져오지 못했습니다.");
        return;
      }

      // 기존 컨테이너 제거
      document.querySelector("#my-playlist-container")?.remove();

      const container = document.createElement("div");
      container.id = "my-playlist-container";
      container.style.background = "#fff";
      container.style.padding = "10px";
      container.style.margin = "10px";
      container.innerHTML = `<h3>내 재생목록</h3>`;

      const ul = document.createElement("ul");
      response.playlists.forEach((pl) => {
        const li = document.createElement("li");
        li.innerHTML = `<a href="https://www.youtube.com/playlist?list=${pl.id}" target="_blank">${pl.snippet.title}</a>`;
        ul.appendChild(li);
      });

      container.appendChild(ul);
      document.body.prepend(container);
    });
  };

  header.appendChild(btn);
}

// --------------------
// 2. 홈 섹션 필터 + Row 개수 변경
// --------------------
function filterHomeSections() {
  const sections = document.querySelectorAll("ytd-rich-section-renderer");
  sections.forEach((sec) => {
    if (sec.innerText.includes("Shorts")) {
      sec.remove(); // 쇼츠 제거
    }
  });

  const grid = document.querySelector("ytd-rich-grid-renderer #contents");
  if (grid) {
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(6, 1fr)"; // 원하는 개수
    grid.style.gap = "12px";
  }
}

// --------------------
// DOM 변화 감지
// --------------------
const observer = new MutationObserver(() => {
  injectPlaylistButton();
  filterHomeSections();
});
observer.observe(document.body, { childList: true, subtree: true });

// 초기 실행
injectPlaylistButton();
filterHomeSections();
