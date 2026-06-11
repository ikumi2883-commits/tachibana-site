(function () {
  var params = new URLSearchParams(window.location.search);
  var type = params.get("type");
  var id = params.get("id");
  var allowed = { news: true, blog: true };

  var kickerEl = document.getElementById("article-kicker");
  var titleEl = document.getElementById("article-title");
  var dateEl = document.getElementById("article-date");
  var bodyEl = document.getElementById("article-body");
  var backEl = document.getElementById("article-back");

  function formatDate(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    var y = String(date.getFullYear());
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + "." + m + "." + d;
  }

  function pickPublishedAt(item) {
    return item.publishedAt || item.createdAt || item.updatedAt || "";
  }

  function pickBody(item) {
    if (item.body) return item.body;
    if (item.content) return item.content;
    if (item.summary) return "<p>" + item.summary + "</p>";
    return "<p>本文が設定されていません。</p>";
  }

  function showError(message) {
    titleEl.textContent = "記事を表示できません";
    bodyEl.innerHTML = "<p class=\"article-error\">" + message + "</p>";
  }

  if (!allowed[type] || !id) {
    showError("URLが正しくありません。トップページから再度お試しください。");
    return;
  }

  if (type === "news") {
    kickerEl.textContent = "NEWS";
    backEl.href = "index.html#news";
    backEl.textContent = "ニュース一覧へ戻る";
  } else {
    kickerEl.textContent = "BLOG";
    backEl.href = "index.html#blog";
    backEl.textContent = "現場ブログ一覧へ戻る";
  }

  fetch(
    "/.netlify/functions/content?type=" +
      encodeURIComponent(type) +
      "&id=" +
      encodeURIComponent(id),
    { headers: { Accept: "application/json" } }
  )
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (json) {
      var item = json && json.content;
      if (!item) {
        showError("記事が見つかりませんでした。");
        return;
      }

      var title = item.title || "タイトル未設定";
      var publishedAt = pickPublishedAt(item);

      titleEl.textContent = title;
      document.title = title + " | 有限会社橘工業";

      if (publishedAt) {
        dateEl.setAttribute("datetime", publishedAt.slice(0, 10));
        dateEl.textContent = formatDate(publishedAt);
      } else {
        dateEl.textContent = "";
      }

      bodyEl.innerHTML = pickBody(item);
    })
    .catch(function () {
      showError("記事の取得に失敗しました。時間をおいて再度お試しください。");
    });
})();
