let BASE_URL = "https://www17.myasiantv.tv";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = /^\/(show|kshow|movies|tv-series)\/[^\/]+$/;
let EP_RE = /^\/(show|kshow|movies|tv-series)\/[^\/]+\/episode-\d+$/;
let SEARCH_TMPL = "/search.html?q={q}";
let PAGE_STYLE = "query";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).replace(/&amp;/g, "&");
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") !== 0) return BASE_URL + "/" + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/\?#]+/i, BASE_URL);
}
function absUrl(url) {
    if (!url) return "";
    url = String(url).replace(/&amp;/g, "&").trim();
    if (!url || url.indexOf("data:") === 0) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.indexOf("http") === 0) return url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return BASE_URL + "/" + url;
}
function cleanText(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function pathOf(url) { url = String(url).replace(/\/+$/, "");
    let u = absUrl(url);
    let m = u.match(/^https?:\/\/[^\/]+(\/[^?#]*)?/i);
    return m && m[1] ? m[1] : "/";
}
function fetchDoc(url) {
    let response = fetch(url, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!response.ok) return null;
    return response.html();
}
function coverOf(el) {
    let img = el.select("img").first();
    let src = img.attr("data-src") || img.attr("data-original") || img.attr("data-lazy-src") || img.attr("src") || "";
    if (!src) {
        let ss = img.attr("srcset");
        if (ss) src = ss.split(",")[0].trim().split(" ")[0];
    }
    return absUrl(src);
}
function parseList(doc) {
    let items = [];
    let seen = {};
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href");
        if (!href) return;
        let link = absUrl(href);
        let path = pathOf(link);
        if (!DETAIL_RE.test(path)) return;
        if (/\/(lich-chieu[a-z\-]*|bang-xep-hang|tim-kiem|dang-nhap|dang-ky|gioi-thieu|lien-he|chinh-sach|dieu-khoan|hien-dai|hanh-dong|co-trang|huyen-huyen|kiem-hiep|tien-hiep|the-loai|quoc-gia|danh-sach|phim-bo|phim-le|phim-chieu-rap|category|genre|genres|country|drama-list|movie-list|most-popular|search|login|register)(\/|$)/.test(path)) return;
        if (seen[link]) {
            // enrich cover/name if first occurrence lacked them
            for (let i = 0; i < items.length; i++) {
                if (items[i].link === link) {
                    if (!items[i].cover) items[i].cover = coverOf(el);
                    if (!items[i].name) items[i].name = cleanText(el.attr("title") || el.select("img").attr("alt") || el.text());
                }
            }
            return;
        }
        let img = el.select("img").first();
        let name = cleanText(el.attr("title") || img.attr("alt") || el.text());
        name = name.replace(/^(Xem phim|Watch)\s+/i, "");
        if (!name) return;
        seen[link] = true;
        items.push({ name: name, cover: coverOf(el), link: link, description: "", tag: "" });
    });
    return items;
}
function pageUrl(base, page) {
    page = parseInt(page) || 1;
    if (page <= 1) return base;
    if (PAGE_STYLE === "page") {
        let b = base.replace(/\/+$/, "");
        return b + "/page/" + page + "/";
    }
    return base + (base.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
}
