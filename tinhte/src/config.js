let BASE_URL = "https://tinhte.vn";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function nextJobs(html) {
    let m = String(html || "").match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return null;
    try {
        let d = JSON.parse(m[1]);
        return d.props.pageProps.apiData.jobs;
    } catch (e) { return null; }
}
function threadItems(jobs) {
    let seen = {};
    let items = [];
    for (let k in jobs) {
        let job = jobs[k];
        let list = job.threads || job.facts || [];
        for (let i = 0; i < list.length; i++) {
            let t = list[i];
            if (!t.thread_id || !t.thread_title || seen[t.thread_id]) continue;
            seen[t.thread_id] = 1;
            let link = (t.links && t.links.permalink) || (BASE_URL + "/thread/" + t.thread_id + "/");
            items.push({
                name: t.thread_title, link: link,
                author: t.creator_username || "",
                cover: t.thread_cover || t.cover || t.image || "",
                time: t.thread_create_date ? String(t.thread_create_date * 1000) : "",
                replies: String(t.thread_post_count || 0),
                views: String(t.thread_view_count || 0),
                pinned: !!t.thread_is_sticky
            });
        }
    }
    return items;
}
function homeThreads() {
    let html = fetchText(BASE_URL + "/");
    if (!html) return null;
    let jobs = nextJobs(html);
    return jobs ? threadItems(jobs) : null;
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
