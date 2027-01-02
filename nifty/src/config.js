var BASE_URL = "https://www.nifty.org";
var SEARCH_URL = "https://search.niftyarchives.org/";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function getResponse(url) {
    var response = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9"}, timeout: 30000});
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response;
}

function getDoc(url) {
    return getResponse(url).html();
}

function absolute(href, base) {
    href = String(href || "");
    if (/^https?:\/\//i.test(href)) return href;
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    if (href.charAt(0) === "?") return base.replace(/\/[^/]*$/, "/") + href;
    return base.replace(/\/[^/]*$/, "/") + href;
}

function humanize(slug) {
    return clean(String(slug || "").replace(/\.html$/i, "").replace(/[-_]+/g, " ").replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }));
}

// --- Fanqie display helpers (Nahona v2, novel) ---
var SITE_NAME = "Nifty Archive";
var LATEST_ROUTE = "/nifty/new.html";
var RANK_ROUTE = "";
var HOME_TABS = [["Mới nhất", "/nifty/new.html"], ["Gay · High School", "/nifty/gay/highschool/"], ["Lesbian · High School", "/nifty/lesbian/highschool/"]];
var GENRE_PAGE = "/nifty/gay/";
var SECTION1_TITLE = "Biên tập đề cử";
var SECTION4_TITLE = "Cập nhật gần đây";
function listingNext(doc, pageNo, items) { return false; }
function parseListing(doc, url) {
    var items = [], seen = {}, links = doc.select("a[href]");
    var isNew = /\/new\.html/.test(url);
    for (var i = 0; i < links.size() && items.length < 300; i++) {
        var href = String(links.get(i).attr("href") || "");
        var link = "", name = "", desc = "", tag = "";
        if (isNew) {
            var m = href.match(/^([a-z]+)\/([^\/]+)\/([^\/]+)\/[^\/]+\.html$/);
            if (!m) continue;
            link = BASE_URL + "/nifty/" + m[1] + "/" + m[2] + "/" + m[3] + "/";
            name = humanize(m[3]); desc = humanize(m[1]) + " · " + humanize(m[2]); tag = humanize(m[1]);
        } else {
            var m2 = href.match(/^([a-z0-9][a-z0-9\-]*)\/?$/i);
            if (!m2) continue;
            link = absolute(href, url);
            name = humanize(m2[1]);
            var parts = url.replace(/^https?:\/\/[^\/]+\/nifty\//, "").replace(/\/$/, "").split("/");
            desc = parts.map(function (p) { return humanize(p); }).join(" · ");
            tag = parts.length ? humanize(parts[0]) : "";
        }
        if (!name || seen[link]) continue;
        seen[link] = true;
        items.push({name: name, link: link, cover: "", description: desc, tag: tag});
    }
    return items;
}
function parseGenres(doc) {
    var out = [], seen = {}, links = doc.select("a[href]");
    for (var i = 0; i < links.size() && out.length < 80; i++) {
        var a = links.get(i), href = String(a.attr("href") || "");
        if (!/^\/nifty\/gay\/[^\/]+\/$/.test(href) || seen[href]) continue;
        var label = clean(a.text());
        if (!label || label.length > 40) continue;
        seen[href] = true;
        out.push({title: label, input: href, script: "search.js"});
    }
    return out;
}
function chapterLinks(doc, base) {
    var nodes = doc.select("a[href]"), chapters = [], seen = {};
    for (var i = 0; i < nodes.size(); i++) {
        var href = String(nodes.get(i).attr("href") || "");
        if (!/^[a-z0-9][a-z0-9\-]*(\.html)?$/i.test(href)) continue;
        var link = base + href;
        if (seen[link]) continue;
        seen[link] = true;
        chapters.push({name: humanize(href), url: link});
    }
    return chapters;
}
