let BASE_URL = "https://users.rust-lang.org";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function avatarUrl(tpl, size) {
    if (!tpl) return "";
    return absUrl(String(tpl).replace("{size}", String(size || 90)));
}
function topicItems(data) {
    let users = {};
    let us = data.users || [];
    for (let i = 0; i < us.length; i++) users[us[i].id] = us[i];
    let topics = (data.topic_list && data.topic_list.topics) || [];
    let items = [];
    for (let i = 0; i < topics.length; i++) {
        let t = topics[i];
        let poster = null;
        let posters = t.posters || [];
        if (posters.length) poster = users[posters[0].user_id];
        items.push({
            name: t.title,
            link: BASE_URL + "/t/" + t.slug + "/" + t.id,
            author: poster ? (poster.name || poster.username) : "",
            avatar: poster ? avatarUrl(poster.avatar_template) : "",
            cover: t.image_url ? absUrl(t.image_url) : "",
            description: stripTags(t.excerpt || ""),
            time: t.last_posted_at || t.created_at || "",
            replies: String(Math.max(0, (t.posts_count || 1) - 1)),
            views: String(t.views || 0),
            pinned: !!t.pinned, locked: !!t.closed
        });
    }
    return items;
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
