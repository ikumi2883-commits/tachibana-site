const MICROCMS_SERVICE_DOMAIN = process.env.MICROCMS_SERVICE_DOMAIN;
const MICROCMS_API_KEY = process.env.MICROCMS_API_KEY;
const ALLOWED_TYPES = new Set(["news", "blog"]);

exports.handler = async function handler(event) {
  try {
    if (!MICROCMS_SERVICE_DOMAIN || !MICROCMS_API_KEY) {
      return json(500, {
        error: "Missing env vars: MICROCMS_SERVICE_DOMAIN or MICROCMS_API_KEY",
      });
    }

    const params = event.queryStringParameters || {};
    const type = params.type;
    const id = params.id;

    if (!ALLOWED_TYPES.has(type)) {
      return json(400, { error: "Invalid type. Use 'news' or 'blog'." });
    }

    const baseUrl = `https://${MICROCMS_SERVICE_DOMAIN}.microcms.io/api/v1/${type}`;
    const url = id ? `${baseUrl}/${encodeURIComponent(id)}` : new URL(baseUrl);

    if (!id) {
      url.searchParams.set("limit", "10");
      url.searchParams.set("orders", "-publishedAt");
    }

    const res = await fetch(url.toString(), {
      headers: {
        "X-MICROCMS-API-KEY": MICROCMS_API_KEY,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      return json(502, { error: "microCMS request failed", detail: text.slice(0, 300) });
    }

    const data = await res.json();

    if (id) {
      return json(200, { content: data });
    }

    return json(200, {
      contents: Array.isArray(data.contents) ? data.contents : [],
    });
  } catch (error) {
    return json(500, { error: "Unexpected error", detail: String(error && error.message) });
  }
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(body),
  };
}
