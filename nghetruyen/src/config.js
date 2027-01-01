let BASE_URL = "https://nghetruyen.vn";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

let CATS = [
    { title: "Cổ tích Việt Nam", input: "cat:co-tich-viet-nam" },
    { title: "Cổ tích Thế giới", input: "cat:co-tich-the-gioi" },
    { title: "Truyện ngụ ngôn", input: "cat:ngu-ngon" },
    { title: "Văn học thiếu nhi", input: "cat:van-hoc-thieu-nhi" },
    { title: "Khu vườn âm nhạc", input: "cat:khu-vuon-am-nhac" }
];
function storyItems(list) {
    let items = [];
    for (let i = 0; i < list.length; i++) {
        let s = list[i];
        items.push({ name: s.t, link: BASE_URL + "/doc-truyen/" + s.slug,
            cover: s.thumb || s.img || "", description: s.summary || s.s || "",
            tag: s.cat || "" });
    }
    return items;
}
function slugOf(url) {
    let parts = String(url).split("#")[0].split("?")[0].replace(/\/+$/, "").split("/");
    return parts[parts.length - 1];
}
function storyDetail(url) {
    let data = fetchJson(BASE_URL + "/api/stories.php?slug=" + encodeURIComponent(slugOf(url)));
    return data && data.ok ? data.story : null;
}

function decodeEntities(s) {
    if (!s) return "";
    return String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ")
        .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(parseInt(n)); });
}
function stripTags(s) {
    return decodeEntities(String(s || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}
function absUrl(u) {
    if (!u) return "";
    u = decodeEntities(String(u).trim());
    if (u.indexOf("//") === 0) return "https:" + u;
    if (u.charAt(0) === "/") return BASE_URL + u;
    return u;
}
function cleanHtml(h) {
    return String(h || "").replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<iframe[\s\S]*?<\/iframe>/gi, "");
}
function fetchText(url) {
    let r = fetch(url);
    if (!r.ok) return null;
    return r.text();
}
function fetchJson(url) {
    let r = fetch(url);
    if (!r.ok) return null;
    try { return r.json(); } catch (e) { return null; }
}
