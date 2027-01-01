let BASE_URL = "https://www.tvtruyen2.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let SEARCH_TEMPLATE = "/tim-kiem?tukhoa={q}";
let PAGE_STYLE = "query_page";
let DETAIL_PREFIX = "";
let DETAIL_RE = "^/[^/]+\\.html$";
let TOC_MODE = "page_query";
let LIST_CHAP_TO_DETAIL = false;
let REQUIRE_COVER = false;
let HOME_TABS = [{"title": "Truyện Hot", "input": "/the-loai/tat-ca/truyen-hot.html"}, {"title": "Truyện Full", "input": "/the-loai/tat-ca/truyen-full.html"}, {"title": "Ngôn Tình Hay", "input": "/the-loai/ngon-tinh/truyen-hot.html"}];
let GENRE_TABS = [{"title": "Ngôn Tình", "input": "/the-loai/ngon-tinh.html"}, {"title": "Tiên Hiệp", "input": "/the-loai/tien-hiep.html"}, {"title": "Huyền Huyễn", "input": "/the-loai/huyen-huyen.html"}, {"title": "Đam Mỹ", "input": "/the-loai/dam-my.html"}, {"title": "Đô Thị", "input": "/the-loai/do-thi.html"}, {"title": "Xuyên Không", "input": "/the-loai/xuyen-khong.html"}];
let EXCLUDE_SEGS = ["the-loai", "tac-gia", "nhom-dich"];
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^/?#]+/i, BASE_URL);
}
function absUrl(href) {
    if (href) { href = String(href).replace(/^(\.\.\/)+/, "/").replace(/^\.\//, "/"); }
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.indexOf("http") === 0) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    return BASE_URL + "/" + href;
}
function cleanName(t) {
    t = (t || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    t = t.replace(/^(Hình ảnh truyện|Bìa truyện|Truyện)\s+/, "");
    return t;
}
function imgSrc(el) {
    let attrs = ["data-src", "data-lazy-src", "data-original", "data-cfsrc", "src"];
    for (let i = 0; i < attrs.length; i++) {
        let v = el.attr(attrs[i]);
        if (v && v.indexOf("data:") !== 0 && v.indexOf("pixel") === -1 && v.indexOf("favicon") === -1
            && v.toLowerCase().indexOf("logo") === -1 && v.indexOf("security-events") === -1
            && v.toLowerCase().indexOf("dmca") === -1 && v.indexOf("creativecommons") === -1) return absUrl(v);
    }
    let ss = el.attr("srcset");
    if (ss) return absUrl(ss.split(",")[0].replace(/^\s+/, "").split(" ")[0]);
    return "";
}
let BADSEG = {"the-loai":1,"genre":1,"category":1,"danh-muc":1,"danh-sach":1,"tac-gia":1,"author":1,"tim-kiem":1,"search":1,"dang-nhap":1,"login":1,"register":1,"dang-ky":1,"tag":1,"tags":1,"bang-xep-hang":1,"ranking":1,"truyen-hot":1,"truyen-full":1,"truyen-moi":1,"moi-cap-nhat":1,"huong-dan":1,"nhom-dich":1,"stories":1,"truyen-online":1,"tim-truyen":1,"audio":1,"tin-tuc":1,"blog":1,"gioi-thieu":1,"lien-he":1,"dieu-khoan":1,"chinh-sach":1,"sitemap":1,"tai-khoan":1,"account":1,"profile":1,"tu-truyen":1,"lich-su":1,"vip":1,"premium":1,"review":1,"feedback":1,"muc-luc":1,"kiem-hiep":1,"browse":1,"truyen-goc":1,"chuong-moi":1,"xep-hang":1,"truyen-hoan-thanh":1,"truyen-moi-dang":1,"all":1,"new":1,"hot":1,"full":1,"doc-quyen":1,"phan-loai-theo-chuong":1,"tim-truyen-ma":1,"tim-truyen-cuoi":1,"tim-truyen-18":1,"tim-truyen-audio":1,"hoan":1,"page":1,"chuong":1,"chapter":1};
function pathOf(url) {
    let m = url.match(/^https?:\/\/[^/]+(\/[^?#]*)?/i);
    return m && m[1] ? m[1] : "/";
}
function parseList(doc) {
    let items = []; let index = {};
    doc.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href"));
        if (href.indexOf(BASE_URL.replace(/^https?:\/\//, "").replace(/^www\./, "")) === -1 && href.indexOf("http") === 0) {
            let host = BASE_URL.replace(/^https?:\/\/(www\.)?/, "");
            if (href.indexOf(host) === -1) return;
        }
        let path = pathOf(href);
        if (LIST_CHAP_TO_DETAIL) {
            let m = path.match(/^(\/truyen\/[^/]+)\/chuong-\d+\/?$/);
            if (m) { path = m[1]; href = BASE_URL + path; }
        }
        let segs = path.split("/").filter(function (s) { return s.length > 0; });
        if (segs.length === 0) return;
        if (DETAIL_PREFIX) {
            if (path.indexOf(DETAIL_PREFIX) !== 0) return;
            let rest = path.substring(DETAIL_PREFIX.length).replace(/\/+$/, "");
            if (!rest || rest.indexOf("/") !== -1) return;
        }
        if (DETAIL_RE) {
            let full = href.substring(href.indexOf(path));
            if (!new RegExp(DETAIL_RE).test(full)) return;
        }
        if (!DETAIL_PREFIX && BADSEG[segs[segs.length - 1]]) return;
        for (let i = 0; i < segs.length; i++) if (EXCLUDE_SEGS.indexOf(segs[i]) !== -1) return;
        if (!LIST_CHAP_TO_DETAIL && /(chuong|chapter|hoi)[-_/]?\d+/i.test(path)) return;
        if (/\.(jpg|png|gif|webp|css|js|xml)$/i.test(path)) return;
        let img = a.select("img").first();
        let cover = img.size() > 0 ? imgSrc(img) : "";
        let heading = a.select("h2, h3, h4, h5").first();
        let title = cleanName(a.attr("title"));
        if (!title && heading.size() > 0) title = cleanName(heading.text());
        if (!title && img.size() > 0) title = cleanName(img.attr("alt"));
        if (!title) title = cleanName(a.text());
        if (title.length < 3 || title.length > 160) return;
        let low = title.toLowerCase();
        if (low === "xem thêm" || low === "xem tất cả" || low === "đọc truyện" || low === "đọc ngay" || low === "trang chủ" || low === "khám phá" || low === "đọc từ đầu") return;
        if (REQUIRE_COVER && !cover) return;
        if (!cover && heading.size() === 0 && !a.attr("title") && !DETAIL_RE && !DETAIL_PREFIX) return;
        if (index[href] !== undefined) {
            let old = items[index[href]];
            if (!old.cover && cover) old.cover = cover;
            if (title.length > old.name.length && !/chương|chapter/i.test(title)) old.name = title;
        } else {
            index[href] = items.length;
            items.push({ name: title, link: href, cover: cover, description: "", tag: "" });
        }
    });
    return auditCoverEnrich(doc, items);
}
function chapNum(url, name) {
    let m = url.match(/(?:chuong|chapter|hoi)[-_/]?(\d+)/i) || (name || "").match(/(\d+)/);
    return m ? parseInt(m[1]) : 0;
}
function parseToc(doc, detailUrl) {
    if (TOC_MODE === "self") return [{ name: "Đọc truyện", url: detailUrl, description: "", lock: false, pay: false }];
    let root = doc;
    let scoped = false;
    if (typeof TOC_CONTAINER !== "undefined" && TOC_CONTAINER) {
        let c = doc.select(TOC_CONTAINER);
        if (c.size() > 0) { root = c.first(); scoped = true; }
    }
    let all = []; let seen = {};
    root.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href")).split("#")[0];
        if (href.indexOf("autoplay_tts") !== -1) return;
        let path = pathOf(href);
        let txt = a.text().replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
        if (path.indexOf("phan-loai") !== -1 || /(duoi|tren)-\d+-chuong/.test(path)) return;
        let isChap = /(chuong|chapter|hoi)[-_/]?\d+/i.test(path) || /^(chương|chapter|hồi|ch\.)\s*\d+/i.test(txt) || href.indexOf("read-chapter") !== -1;
        if (!isChap || seen[href]) return;
        seen[href] = 1;
        all.push({ name: txt.length > 2 ? txt.substring(0, 120) : path, url: href, description: "", lock: false, pay: false });
    });
    // Ownership filter: chapter path must contain the book slug as a whole
    // segment (or as prefix of the chapter filename segment), never as a
    // bare substring, so related books / other editions cannot leak in.
    let segs = pathOf(detailUrl).split("/").filter(function (s) { return s.length > 0; });
    let raw = segs.length ? segs[segs.length - 1].replace(/\.html$/, "").replace(/\.php$/, "") : "";
    let toks = [];
    [raw, raw.replace(/\.\d+$/, ""), raw.replace(/-\d+$/, ""), raw.replace(/\.\d+$/, "").replace(/-\d+$/, "")].forEach(function (t) {
        if (t && t !== "index" && toks.indexOf(t) === -1) toks.push(t);
    });
    function owns(url, tok) {
        let ps = pathOf(url).split("/").filter(function (s) { return s.length > 0; });
        for (let i = 0; i < ps.length; i++) {
            if (ps[i] === tok) return true;
            if (i === ps.length - 1 && ps[i].indexOf(tok + "-") === 0) return true;
            if (i === ps.length - 1 && ps[i].indexOf(tok + ".") === 0) return true;
        }
        return false;
    }
    let filtered = false;
    for (let i = 0; i < toks.length && !filtered; i++) {
        let filt = all.filter(function (c) { return owns(c.url, toks[i]); });
        if (filt.length >= 1) { all = filt; filtered = true; }
    }
    if (!filtered && !scoped && all.length > 1) {
        // No slug token in chapter URLs: keep only the largest URL-prefix
        // cluster (the book's own list), dropping related-book links.
        let groups = {}; let bestKey = ""; let bestLen = 0;
        all.forEach(function (c) {
            let ps = pathOf(c.url).split("/").filter(function (s) { return s.length > 0; });
            let key = ps.slice(0, Math.max(0, ps.length - 1)).join("/");
            if (!groups[key]) groups[key] = [];
            groups[key].push(c);
            if (groups[key].length > bestLen) { bestLen = groups[key].length; bestKey = key; }
        });
        if (bestKey && bestLen < all.length) all = groups[bestKey];
    }
    let byNum = {}; let nums = [];
    all.forEach(function (c) {
        let n = chapNum(c.url, c.name);
        if (n > 0) {
            if (!byNum[n] || c.name.length > byNum[n].name.length) byNum[n] = c;
        }
    });
    for (let k in byNum) nums.push(parseInt(k));
    nums.sort(function (x, y) { return x - y; });
    if (TOC_MODE === "construct" && nums.length > 0) {
        let mx = nums[nums.length - 1];
        let sample = byNum[mx].url;
        let m = sample.match(/(chuong|chapter)([-_/])(\d+)/i);
        if (m && mx > nums.length && mx <= 20000) {
            let out = [];
            let start = sample.indexOf(m[0]) + m[1].length + m[2].length;
            for (let i = 1; i <= mx; i++) {
                if (byNum[i]) out.push(byNum[i]);
                else out.push({ name: "Chương " + i, url: sample.substring(0, start) + i + sample.substring(start + m[3].length), description: "", lock: false, pay: false });
            }
            return out;
        }
    }
    if (nums.length > 0) return nums.map(function (n) { return byNum[n]; });
    return all;
}
function pickContent(doc) {
    doc.select("script, style, ins, iframe, form").forEach(function (el) { el.remove(); });
    let sels = ["#chapter-c", ".chapter-c", "#chapter-content", ".chapter-content", ".content-chapter", "#content-chapter", "#noi-dung", ".noi-dung", ".entry-content", "#readerContent", ".reader-content", ".reader__text", ".rd-body", ".story-content", "#chapter-text", ".chapter-text", ".reading-content", ".text-content", ".viewcontent-mainbody"];
    let best = null; let bestLen = 0;
    sels.forEach(function (sel) {
        doc.select(sel).forEach(function (el) {
            let len = el.text().length;
            if (len > bestLen) { bestLen = len; best = el; }
        });
    });
    if (best && bestLen >= 500) return best.html();
    let cands = [];
    doc.select("div, section, article, main").forEach(function (el) {
        let pt = 0;
        el.select("p").forEach(function (p) { pt += p.text().length; });
        if (pt > 400) cands.push({ el: el, pt: pt, total: el.text().length });
    });
    if (cands.length > 0) {
        let mx = 0;
        cands.forEach(function (c) { if (c.pt > mx) mx = c.pt; });
        let deep = null;
        cands.forEach(function (c) { if (c.pt >= 0.8 * mx && (!deep || c.total < deep.total)) deep = c; });
        if (deep && deep.pt > bestLen) return deep.el.html();
    }
    if (best) return best.html();
    let blocks = [];
    doc.select("div, section, article, main").forEach(function (el) {
        let len = el.text().length;
        if (len > 800) blocks.push({ el: el, len: len });
    });
    if (blocks.length > 0) {
        let mx = 0;
        blocks.forEach(function (b) { if (b.len > mx) mx = b.len; });
        let deep = null;
        blocks.forEach(function (b) { if (b.len >= 0.85 * mx && (!deep || b.len < deep.len)) deep = b; });
        if (deep) return deep.el.html();
    }
    return doc.select("body").html();
}
function buildPageUrl(url, page) {
    page = parseInt(page) || 1;
    if (page <= 1) return url;
    if (PAGE_STYLE === "query_page") return url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
    if (PAGE_STYLE === "trang_path") return url.split("?")[0].replace(/\/+$/, "") + "/trang-" + page + "/";
    if (PAGE_STYLE === "trang_noslash") return url.split("?")[0].replace(/\/+$/, "") + "/trang-" + page;
    if (PAGE_STYLE === "path_num") return url.split("?")[0].replace(/\/+$/, "") + "/" + page + "/";
    if (PAGE_STYLE === "wp_page") {
        let parts = url.split("?");
        return parts[0].replace(/\/+$/, "") + "/page/" + page + "/" + (parts[1] ? "?" + parts[1] : "");
    }
    return url;
}
function hasNextPage(doc, page) {
    page = parseInt(page) || 1;
    let found = false;
    doc.select("a[href]").forEach(function (a) {
        if (found) return;
        let href = a.attr("href");
        let txt = a.text().replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
        if (/^(tiếp|next|trang tiếp|sau|›|»|>>)$/i.test(txt)) found = true;
        let m = href.match(/(?:page=|trang-|\/page\/)(\d+)/) || href.match(/\/(\d+)\/?(?:#|$)/);
        if (m && parseInt(m[1]) > page) found = true;
        if (txt === String(page + 1)) found = true;
    });
    return found;
}

// AUDIT384: cover enrichment (cover img often sits outside the title anchor),
// honest keyword filtering for fallback search, lazy/nocover handling.
function auditClean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function auditImgUrl(img) {
    if (!img || !img.size || img.size() === 0) return "";
    var attrs = ["data-original", "data-src", "data-lazy-src", "data-cfsrc", "data-url", "src"];
    var fallback = "";
    for (var i = 0; i < attrs.length; i++) {
        var v = img.attr(attrs[i]) || "";
        if (!v || v.indexOf("data:") === 0) continue;
        if (/logo|favicon|pixel|blank|loading|avatar|sprite|icon/i.test(v)) continue;
        if (/nocover|no-cover|default[-_]?cover|nothumb/i.test(v)) { if (!fallback) fallback = v; continue; }
        return absUrl(v);
    }
    var ss = img.attr("srcset") || "";
    if (ss) return absUrl(ss.split(",")[0].replace(/^\s+/, "").split(" ")[0]);
    return fallback ? absUrl(fallback) : "";
}
function auditCoverEnrich(doc, items) {
    try {
        var need = {}, byName = {}, any = false;
        for (var i = 0; i < items.length; i++) {
            if (!items[i].cover || /nocover|no-cover/i.test(items[i].cover)) { need[items[i].link] = items[i]; any = true; }
            if (items[i].name) byName[auditClean(items[i].name).toLowerCase()] = items[i];
        }
        if (!any) return items;
        var scanned = 0, assigned = 0;
        doc.select("img").forEach(function (img) {
            if (scanned++ > 250 || assigned > 80) return;
            var url = auditImgUrl(img);
            if (!url || /nocover|no-cover/i.test(url)) return;
            var alt = auditClean(img.attr("alt")).replace(/^(Hình ảnh truyện|Bìa truyện|Truyện)\s+/, "");
            var hit = alt ? byName[alt.toLowerCase()] : null;
            if (hit && (!hit.cover || /nocover|no-cover/i.test(hit.cover))) { hit.cover = url; assigned++; }
            var node = img;
            for (var d = 0; d < 5; d++) {
                node = node.parent();
                if (!node || !node.select) break;
                var tag = "";
                try { tag = String(node.tagName() || "").toLowerCase(); } catch (e) {}
                if (tag === "body" || tag === "html" || tag === "ul" || tag === "ol") break;
                var found = {}, foundCount = 0;
                node.select("a[href]").forEach(function (a) {
                    var href = absUrl(a.attr("href")).split("#")[0];
                    if (need[href] && !found[href]) { found[href] = true; foundCount++; }
                });
                if (foundCount === 1) {
                    for (var fh in found) if (!need[fh].cover || /nocover|no-cover/i.test(need[fh].cover)) { need[fh].cover = url; assigned++; }
                }
            }
        });
    } catch (e) {}
    return items;
}
function auditFilterSearch(items, query, fallback) {
    var q = auditClean(query).toLowerCase();
    if (!q) return items;
    var tokens = q.split(/[^a-z0-9\u00c0-\u024f\u1e00-\u1ef9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]+/);
    var toks = [];
    for (var i = 0; i < tokens.length; i++) if (tokens[i]) toks.push(tokens[i]);
    if (!toks.length) toks = [q];
    var needHits = Math.ceil(toks.length / 2);
    var out = [];
    for (var j = 0; j < items.length; j++) {
        var hay = auditClean((items[j].name || "") + " " + (items[j].description || "")).toLowerCase();
        if (hay.indexOf(q) !== -1) { out.push(items[j]); continue; }
        var hits = 0;
        for (var k = 0; k < toks.length; k++) if (hay.indexOf(toks[k]) !== -1) hits++;
        if (hits >= needHits) out.push(items[j]);
    }
    if (out.length) return out;
    return fallback ? [] : items;
}
function auditBadName(name) {
    return / \/ (连载|完结|完本|連載|完結)$/.test(name || "") || /^(首页|上一页|下一页|上一章|下一章)$/.test(name || "");
}

// Listing pages of some sites carry no cover imgs at all while detail pages
// do (og:image / cover img). Enrich at most 8 items, stop once 5 covers.
function auditEnrichDetailCovers(items) {
    try {
        var covers = 0, i;
        for (i = 0; i < items.length; i++) if (items[i].cover) covers++;
        if (covers >= 5) return items;
        var tried = 0;
        for (i = 0; i < items.length && covers < 5 && tried < 8; i++) {
            if (items[i].cover) continue;
            tried++;
            try {
                var r = fetch(items[i].link);
                if (!r.ok) continue;
                var doc = r.html();
                var cover = doc.select("meta[property='og:image']").attr("content") ||
                    auditImgUrl(doc.select("img[itemprop=image], img[src*=cover], .cover img, .book-cover img").first());
                if (cover && !/logo|favicon/i.test(cover)) { items[i].cover = absUrl(cover); covers++; }
            } catch (e) {}
        }
    } catch (e) {}
    return items;
}
