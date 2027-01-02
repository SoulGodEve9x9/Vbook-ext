var SITE_ID = "pornmaturetube";
var SITE_NAME = "PornMatureTube";
var BASE_URL = "https://pornmaturetube.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function clean(text) { return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); }
function getResponse(url) {
    var response = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Referer": BASE_URL + "/"}, timeout: 30000});
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response;
}
function getDoc(url) { return getResponse(url).html(); }
function absolute(href, base) {
    href = String(href || "");
    if (/^https?:\/\//i.test(href)) return href;
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    return base.replace(/\/[^/]*$/, "/") + href;
}
function durationOf(text) { var m = String(text || "").match(/([0-9]{1,2}:[0-9]{2}(?::[0-9]{2})?h?)/); return m ? m[1] : ""; }

// --- Fanqie display helpers (Nahona v2) ---
var LIST_SEL = "div.thumb a.thumb-image[href]";
var LIST_RE = new RegExp("^https://pornmaturetube\.com/vi/(?:g|showme)/[^/?#]+/[^/?#]+/?$");
var LIST_THUMB = "";
var LATEST_ROUTE = "/vi/lookat/YTItMzQtMjE=/nghi%E1%BB%87p-d%C6%B0/page/{page}/";
var RANK_ROUTE = "";
var HOME_TABS = [["Nghiệp dư", "/vi/lookat/YTItMzQtMjE=/nghi%E1%BB%87p-d%C6%B0/page/{page}/"], ["Trưởng thành", "/vi/lookat/YTItMzQtNTkw/tr%C6%B0%E1%BB%9Fng-th%C3%A0nh/page/{page}/"]];
var GENRE_PAGE = "/vi/";
var GENRE_RE = new RegExp("^/vi/lookat/[^/]+/[^/]+/$");
var GENRE_MODE = "pagepath2";
var SECTION1_TITLE = "Biên tập đề cử";
var SECTION4_TITLE = "Gợi ý thêm";

if (typeof getDoc !== "function") { var getDoc = function (url) { var r = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Referer": BASE_URL + "/"}, timeout: 30000}); if (!r.ok) throw new Error("HTTP " + r.status); return r.html(); }; }
if (typeof absolute !== "function") { var absolute = function (href, base) { href = String(href || ""); if (/^https?:\/\//i.test(href)) return href; if (href.indexOf("//") === 0) return "https:" + href; if (href.charAt(0) === "/") return BASE_URL + href; return String(base || BASE_URL + "/").replace(/\/[^/]*$/, "/") + href; }; }
if (typeof durationOf !== "function") { var durationOf = function (text) { var m = String(text || "").match(/([0-9]{1,2}:[0-9]{2}(?::[0-9]{2})?h?)/); return m ? m[1] : ""; }; }
function parseListing(doc, url) {
    var items = parseListingSel(doc, url, LIST_SEL);
    if (items.length < 5 && LIST_SEL !== "a[href]") {
        var alt = parseListingSel(doc, url, "a[href]");
        if (alt.length > items.length) items = alt;
    }
    return items;
}
function parseListingSel(doc, url, sel) {
    var nodes = doc.select(sel), items = [], seen = {};
    for (var i = 0; i < nodes.size(); i++) {
        var node = nodes.get(i);
        var a = node.attr("href") ? node : node.select("a[href]").first();
        if (!a || !a.attr("href")) continue;
        var link = absolute(a.attr("href"), url);
        if (!LIST_RE.test(link) || seen[link]) continue;
        var img = node.select("img").first();
        if (!img || !img.attr("src") && !img.attr("data-src") && !img.attr("data-original") && !img.attr("data-lazy-src")) {
            if (sel === "a[href]") continue;
        }
        var thumb = img ? String(img.attr("data-original") || img.attr("data-src") || img.attr("data-lazy-src") || img.attr("src") || "") : "";
        if (LIST_THUMB && !LIST_THUMB.split("|").some(function (p) { return thumb.indexOf(p) >= 0; })) continue;
        var name = clean(a.attr("title")) || (img ? clean(img.attr("alt")) : "");
        if (!name) name = clean(node.select(".video-title, h3, h2, .thumb__title, .btn-info b, a.title").first().text());
        name = name.replace(/\s*\(\+18\)\s*$/i, "");
        if (!name) continue;
        var cover = thumb ? absolute(thumb, url) : "";
        if (!cover) { var poster = node.select("video[poster]").first(); if (poster) cover = absolute(poster.attr("poster"), url); }
        var duration = durationOf(node.text());
        var views = clean(node.select(".views").first().text());
        var desc = [];
        if (duration) desc.push("Thời lượng: " + duration);
        if (views) desc.push(views + " lượt xem");
        seen[link] = true;
        items.push({name: name, link: link, cover: cover, description: desc.length ? desc.join(" · ") : "Video", tag: duration});
    }
    return items;
}
function listingNext(doc, pageNo, items) {
    if (items.length < 10) return false;
    var links = doc.select(".pagination a[href], .paginator a[href], a[rel=next][href], .pages a[href], a.next[href], ol.pagination a[href]");
    var next = pageNo + 1;
    for (var i = 0; i < links.size(); i++) {
        var href = String(links.get(i).attr("href") || ""), label = clean(links.get(i).text());
        if (/^(next|ti\u1ebfp)$/i.test(label)) return true;
        if (/^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) return true;
        if (href.indexOf("page=" + next) >= 0 || href.indexOf("/page/" + next) >= 0 ||
            href.indexOf("from_videos=" + next) >= 0 || href.indexOf("-" + next + ".html") >= 0 ||
            new RegExp("/" + next + "/?(\\?|$)").test(href)) return true;
    }
    return false;
}
function genreInput(path) {
    if (GENRE_MODE === "slashpage") return path + "{page}/";
    if (GENRE_MODE === "slashpage2") return path + "/{page}";
    if (GENRE_MODE === "pagepath2") return path + "page/{page}/";
    if (GENRE_MODE === "kvsasync") return path + "?mode=async&function=get_block&block_id=list_videos_common_videos_list&from={page}";
    if (GENRE_MODE === "none") return path;
    if (GENRE_MODE === "pagepath") return path + "/page/{page}";
    if (GENRE_MODE === "youjizz") return path.replace(/-1\.html$/, "-{page}.html");
    return path + (path.indexOf("?") >= 0 ? "&" : "?") + "page={page}";
}
var GENRE_EXCLUDE = {"categories":1,"category":1,"tags":1,"tag":1,"all-videos":1,"models":1,"pornstars":1,"channels":1,"login":1,"signup":1,"register":1,"search":1,"videos":1,"photos":1,"latest":1,"popular":1,"trending":1,"new":1,"top":1,"best":1,"home":1,"creators":1,"albums":1,"community":1,"signin":1,"signup":1,"login":1,"register":1,"pornstars":1,"most-popular":1,"top-rated":1,"most-videos":1,"most-albums":1,"information":1,"premium":1,"mobile":1,"livecams":1,"news":1,"playlists":1};
function parseGenres(doc) {
    var out = [], seen = {}, links = doc.select("a[href]");
    for (var i = 0; i < links.size() && out.length < 80; i++) {
        var a = links.get(i), href = String(a.attr("href") || "");
        var path = href.replace(/^https?:\/\/[^\/]+/i, "").split("#")[0];
        if (!GENRE_RE.test(path) || seen[path]) continue;
        var slug = path.replace(/\/$/, "").split("/").pop().replace(/-1\.html$/, "");
        if (GENRE_EXCLUDE[slug]) continue;
        var labelText = clean(a.text()).replace(/^#/, "").replace(/\s*[0-9][0-9,.]*\s*videos?.*$/i, "").replace(/\s*[0-9]+%$/, "").replace(/^[0-9]{3,}[0-9,.]*\s+/, "").replace(/\s*[0-9][0-9,.]*\s*(HD\s*)?videos?.*$/i, "").replace(/\s*\([0-9,.]+\)$/, "").replace(/^[0-9][0-9,.]*\s*c\u1ea3nh\s+/i, "").replace(/\s*C\u1ea3nh$/i, "").replace(/^browse\s+/i, "").replace(/\s+(Sex|Porn) Videos$/i, "").replace(/\s*[0-9][0-9,.]*K$/i, "").replace(/\s*[0-9][0-9,.]*$/, "");
        var labelTitle = clean(a.attr("title")).replace(/^#/, "").replace(/\s*[0-9][0-9,.]*\s*videos?.*$/i, "").replace(/\s*[0-9]+%$/, "").replace(/^[0-9]{3,}[0-9,.]*\s+/, "").replace(/\s*[0-9][0-9,.]*\s*(HD\s*)?videos?.*$/i, "").replace(/\s*\([0-9,.]+\)$/, "").replace(/^[0-9][0-9,.]*\s*c\u1ea3nh\s+/i, "").replace(/\s*C\u1ea3nh$/i, "").replace(/^browse\s+/i, "").replace(/\s+(Sex|Porn) Videos$/i, "").replace(/\s*[0-9][0-9,.]*K$/i, "").replace(/\s*[0-9][0-9,.]*$/, "");
        var label = (labelTitle && (!labelText || labelTitle.length < labelText.length)) ? labelTitle : labelText;
        if (!label || label.length > 40 || /^[0-9]+$/.test(label)) label = slug.replace(/[-_]+/g, " ");
        seen[path] = true;
        out.push({title: label, input: genreInput(path), script: "search.js"});
    }
    return out;
}
function detailExtras(doc) {
    var genres = [], author = "", links = doc.select("a[href]");
    for (var i = 0; i < links.size(); i++) {
        var a = links.get(i), href = String(a.attr("href") || "");
        var path = href.replace(/^https?:\/\/[^\/]+/i, "").split("#")[0].split("?")[0];
        var label = (clean(a.attr("title")).length <= 40 ? clean(a.attr("title")) : "") || clean(a.text()).replace(/^#/, "");
        if (!label || label.length > 40) continue;
        if (GENRE_RE.test(path) && genres.indexOf(label) < 0 && genres.length < 12) genres.push(label);
        else if (!author && /^\/(model|models|pornstar|pornstars|actor|actors|channel|channels|creator|creators)\/[^\/]+\/?$/.test(path) &&
                 !GENRE_EXCLUDE[path.replace(/\/$/, "").split("/").pop()]) author = label;
    }
    return {genres: genres, author: author};
}
function cookieOf(response) {
    var sc = "";
    try { if (response.header) sc = response.header("set-cookie") || ""; } catch (e) {}
    if (!sc) { try { if (response.headers && response.headers.get) sc = response.headers.get("set-cookie") || ""; } catch (e) {} }
    if (!sc) return "";
    var parts = [], seen = {};
    String(sc).split(/,(?=\s*[A-Za-z0-9_\-]+=)|\n|;/).forEach(function (p) {
        var m = p.match(/^\s*([A-Za-z0-9_\-]+)=([^;]*)$/);
        if (!m) return;
        var k = m[1].toLowerCase();
        if (["expires","path","domain","max-age","samesite","secure","httponly"].indexOf(k) >= 0 || seen[m[1]]) return;
        seen[m[1]] = true;
        parts.push(m[1] + "=" + m[2].trim());
    });
    return parts.join("; ");
}
