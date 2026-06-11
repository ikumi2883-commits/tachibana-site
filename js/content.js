(function () {
  var LIST_LIMIT = 5;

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

  function resolveUrl(item, kind) {
    if (item.externalUrl) return item.externalUrl;
    if (item.url) return item.url;
    if (item.id) {
      return (
        "article.html?type=" +
        encodeURIComponent(kind) +
        "&id=" +
        encodeURIComponent(item.id)
      );
    }
    return null;
  }

  function createItem(item, kind) {
    var publishedAt = pickPublishedAt(item);
    var title = item.title || "タイトル未設定";
    var href = resolveUrl(item, kind);

    var li = document.createElement("li");
    var time = document.createElement("time");
    if (publishedAt) {
      time.setAttribute("datetime", publishedAt.slice(0, 10));
      time.textContent = formatDate(publishedAt);
    } else {
      time.textContent = "--.--.--";
    }

    var span = document.createElement("span");
    if (href) {
      var link = document.createElement("a");
      link.href = href;
      link.textContent = title;
      span.appendChild(link);
    } else {
      span.textContent = title;
    }

    li.appendChild(time);
    li.appendChild(span);
    return li;
  }

  function renderList(kind, items) {
    var list = document.querySelector('[data-content-list="' + kind + '"]');
    if (!list) return;
    list.innerHTML = "";

    if (!Array.isArray(items) || items.length === 0) {
      var empty = document.createElement("li");
      empty.className = "news-empty";
      empty.textContent = "現在、表示できる記事はありません。";
      list.appendChild(empty);
      return;
    }

    items.slice(0, LIST_LIMIT).forEach(function (item) {
      list.appendChild(createItem(item, kind));
    });
  }

  function renderError(kind) {
    var list = document.querySelector('[data-content-list="' + kind + '"]');
    if (!list) return;
    list.innerHTML = "";
    var item = document.createElement("li");
    item.className = "news-error";
    item.textContent = "取得に失敗しました。時間をおいて再読み込みしてください。";
    list.appendChild(item);
  }

  function fetchContent(kind) {
    return fetch("/.netlify/functions/content?type=" + encodeURIComponent(kind), {
      headers: { Accept: "application/json" },
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (json) {
        var items = json && Array.isArray(json.contents) ? json.contents : [];
        renderList(kind, items);
      })
      .catch(function () {
        renderError(kind);
      });
  }

  fetchContent("news");
  fetchContent("blog");
})();
