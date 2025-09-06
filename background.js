// OAuth 인증 처리
async function getAuthToken(interactive = true) {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive }, (token) => {
      if (chrome.runtime.lastError || !token) {
        console.error("getAuthToken Error Details:", chrome.runtime.lastError);
        console.error("Token:", token);
        reject(chrome.runtime.lastError);
      } else {
        resolve(token);
      }
    });
  });
}

// 메시지 처리
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "FETCH_PLAYLIST") {
    getAuthToken()
      .then(async (token) => {
        const resp = await fetch(
          "https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=10",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await resp.json();
        sendResponse({ playlists: data.items || [] });
      })
      .catch((err) => {
        const errorMsg = err && err.message ? err.message : JSON.stringify(err);
        console.error("Auth Error:", errorMsg);
        sendResponse({ error: errorMsg });
      });

    return true; // async response
  }
});
