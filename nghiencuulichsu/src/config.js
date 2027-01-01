// History article/book extension template (Nahona) - Rhino-safe
let BASE_URL = "https://nghiencuulichsu.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let SEARCH_TEMPLATE = "/?s={q}&paged={page}";
let PAGE_STYLE = "wp_page";
let DETAIL_RE = "^/\\d{4}/\\d{2}/\\d{2}/[^/]+/$";
let EXCLUDE_RE = "";
let EXCLUDE_PATHS = [];
let TOC_MODE = "self";
let TOC_RE = "";
let TOC_NAME = "Đọc bài";
let CONTENT_SEL = "";
let FALLBACK_COVER = "";
let COVER_TEMPLATE = "";
let HOME_TABS = [{"title": "Cập nhật gần đây", "input": "/"}, {"title": "Lịch sử Việt Nam", "input": "/category/lich-su%cc%89-vie%cc%a3t-nam/"}, {"title": "Lịch sử phương Đông", "input": "/category/lich-su-phuong-dong/"}, {"title": "Lịch sử phương Tây", "input": "/category/lich-su-the-gioi-phuong-tay/"}, {"title": "Biên khảo lịch sử", "input": "/category/bien-khao-lich-su/"}];
let GENRE_TABS = [{"title": "Lịch sử Việt Nam", "input": "/category/lich-su%cc%89-vie%cc%a3t-nam/"}, {"title": "Lịch sử phương Đông", "input": "/category/lich-su-phuong-dong/"}, {"title": "Lịch sử phương Tây", "input": "/category/lich-su-the-gioi-phuong-tay/"}, {"title": "Biên khảo lịch sử", "input": "/category/bien-khao-lich-su/"}, {"title": "Kho tàng văn hóa", "input": "/category/kho-tang-van-hoa/"}];
let FORCE_NEXT_MIN = 0;

function hostOf(url) {
    let m = (url || "").match(/^https?:\/\/([^/?#]+)/i);
    return m ? m[1].toLowerCase() : "";
}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") !== 0) return BASE_URL + "/" + url;
    let h = hostOf(url);
    let bh = hostOf(BASE_URL);
    if (h === bh || h === "www." + bh || "www." + h === bh) {
        return url.replace(/^https?:\/\/[^/?#]+/i, BASE_URL);
    }
    return url;
}
function absUrl(href, pageUrl) {
    if (href) { href = String(href).replace(/^(\.\.\/)+/, "/").replace(/^\.\//, "/"); }
    if (!href) return "";
    href = href.replace(/^\s+|\s+$/g, "");
    if (!href || href.indexOf("data:") === 0 || href.indexOf("javascript:") === 0) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.indexOf("http") === 0) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    if (pageUrl) {
        let base = pageUrl.split("#")[0].split("?")[0];
        let dir = base.substring(0, base.lastIndexOf("/") + 1);
        return dir + href;
    }
    return BASE_URL + "/" + href;
}
function pathOf(url) {
    let m = (url || "").match(/^https?:\/\/[^/]+(\/[^?#]*)?/i);
    return m && m[1] ? m[1] : "/";
}
function cleanText(t) {
    return (t || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}
function cleanName(t) {
    t = cleanText((t || "").replace(/<[^>]+>/g, " "));
    t = t.replace(/^(read more|tiếp tục đọc|xem thêm|đọc tiếp|continue reading)\s*[»›→:.]*\s*/i, "");
    t = t.replace(/^(liên kết cứng tới|permalink to|permanent link to)\s+/i, "");
    t = t.replace(/^\d{1,2}\/\d{1,2}\s+/, "");
    if (t.length <= 8) t = t.replace(/像$/, "");
    t = t.replace(/\s*(read more|tiếp tục đọc|xem thêm)\s*[»›→]*$/i, "");
    return t;
}
function imgSrc(el, pageUrl) {
    if (!el || el.size() === 0) return "";
    let attrs = ["data-src", "data-lazy-src", "data-gmsrc", "data-original", "data-lazy", "data-image", "data-bg", "data-cfsrc", "src"];
    for (let i = 0; i < attrs.length; i++) {
        let v = el.attr(attrs[i]);
        if (v && v.indexOf("data:") !== 0) {
            let low = v.toLowerCase();
            if (low.indexOf("pixel") !== -1 || low.indexOf("favicon") !== -1 || low.indexOf("spinner") !== -1
                || low.indexOf("placeholder") !== -1 || low.indexOf("blank.") !== -1 || low.indexOf("1x1") !== -1) continue;
            if (low.indexOf("logo") !== -1 && low.indexOf("upload") === -1) continue;
            return absUrl(v, pageUrl);
        }
    }
    let ss = el.attr("data-srcset") || el.attr("srcset");
    // (srcset checked after lazy attrs; pixel/placeholder src already skipped above)
    if (ss) {
        let parts = ss.split(",");
        let last = parts[parts.length - 1].replace(/^\s+/, "").split(" ")[0];
        if (last) return absUrl(last, pageUrl);
    }
    return "";
}
function coverFromContainer(el, pageUrl) {
    let found = "";
    el.select("img").forEach(function (img) {
        if (found) return;
        let c = imgSrc(img, pageUrl);
        if (c) found = c;
    });
    if (found) return found;
    el.select("source").forEach(function (src) {
        if (found) return;
        let ss = src.attr("data-srcset") || src.attr("srcset");
        if (ss) {
            let parts = ss.split(",");
            let pick = parts[Math.min(2, parts.length - 1)].replace(/^\s+/, "").split(" ")[0];
            if (pick) found = absUrl(pick, pageUrl);
        }
    });
    if (found) return found;
    let style = el.attr("style") || "";
    let m = style.match(/url\(['"]?([^'")]+)['"]?\)/);
    if (m) return absUrl(m[1], pageUrl);
    el.select("[style]").forEach(function (s) {
        if (found) return;
        let mm = (s.attr("style") || "").match(/url\(['"]?([^'")]+)['"]?\)/);
        if (mm && mm[1].indexOf("data:") !== 0) found = absUrl(mm[1], pageUrl);
    });
    return found;
}
function containerOf(a) {
    let el = a;
    for (let i = 0; i < 5; i++) {
        let p = el.parent();
        if (!p || p.size() === 0) break;
        el = p;
        let tag = (el.tagName() || "").toLowerCase();
        if (tag === "article" || tag === "li" || tag === "figure") break;
        if (el.select("a[href]").size() > 6) break;
    }
    return el;
}
function descFrom(a, container, title) {
    let cands = [];
    let sels = [".excerpt", ".entry-summary", ".summary", ".description", ".desc", "[class*=excerpt]", "[class*=summary]", "p"];
    for (let i = 0; i < sels.length; i++) {
        container.select(sels[i]).forEach(function (el) {
            let t = cleanText(el.text());
            if (t.length >= 35 && t.length <= 600 && t.indexOf(title) === -1) cands.push(t);
        });
        if (cands.length) break;
    }
    if (!cands.length) {
        a.select("p, small").forEach(function (el) {
            let t = cleanText(el.text());
            if (t.length >= 35 && t.indexOf(title) === -1) cands.push(t);
        });
    }
    if (!cands.length) return "";
    let d = cands[0];
    if (d.length > 220) d = d.substring(0, 217) + "...";
    return d;
}
function tagFrom(container) {
    let parts = [];
    let sels = ["a[rel=category]", ".cat-links a", ".category a", ".post-category", "time", ".date", ".post-date", ".author a", "a[rel=author]"];
    for (let i = 0; i < sels.length && parts.length < 2; i++) {
        let el = container.select(sels[i]).first();
        if (el.size() > 0) {
            let t = cleanText(el.text());
            if (t && t.length < 60 && parts.indexOf(t) === -1) parts.push(t);
        }
    }
    return parts.join(" · ");
}
function titleFrom(a) {
    let heading = a.select("h1, h2, h3, h4, h5").first();
    let t = "";
    if (heading.size() > 0) t = cleanName(heading.text());
    if (!t) t = cleanName(a.attr("title"));
    if (!t) t = cleanName(a.text());
    if (!t || t.length < 4) {
        let img = a.select("img").first();
        if (img.size() > 0) t = cleanName(img.attr("alt"));
    }
    // Card anchors often glue title + date/description; cut at known markers.
    let markers = [" 史事 ", " Updated ", " Cập nhật ", " Read more", " Tiếp tục đọc", " 展期 ", " 地点 ", " · ", " | "];
    let shiIdx = t.indexOf(" 史事 ");
    if (shiIdx > 1) t = t.substring(0, shiIdx);
    if (t.length > 130) {
        for (let i = 0; i < markers.length; i++) {
            let idx = t.indexOf(markers[i]);
            if (idx > 25) { t = t.substring(0, idx); break; }
        }
    }
    if (t.length > 180) t = t.substring(0, 177) + "...";
    return cleanName(t);
}
function parseList(doc, pageUrl) {
    let items = [];
    let index = {};
    let bh = hostOf(BASE_URL).replace(/^www\./, "");
    doc.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href"), pageUrl).split("#")[0].replace(/\/\.\//g, "/");
        if (!href) return;
        let h = hostOf(href).replace(/^www\./, "");
        if (h !== bh && h.indexOf("." + bh) === -1 && bh.indexOf("." + h) === -1) return;
        let path = pathOf(href);
        try { path = decodeURI(path); } catch (e) {}
        if (EXCLUDE_PATHS.indexOf(path) !== -1) return;
        if (DETAIL_RE && !(new RegExp(DETAIL_RE)).test(path)) return;
        if (EXCLUDE_RE && (new RegExp(EXCLUDE_RE)).test(path)) return;
        if (/\.(jpg|jpeg|png|gif|webp|css|js|xml|pdf|zip)$/i.test(path)) return;
        let title = titleFrom(a);
        if (title.length < 4 && !/[\u4e00-\u9fff]/.test(title)) return;
        if (title.length < 2) return;
        let low = title.toLowerCase();
        if (low === "read more" || low === "tiếp tục đọc" || low === "xem thêm" || low === "home"
            || low === "trang chủ" || low === "next" || low === "previous" || low === "older posts"
            || low === "newer posts" || low.indexOf("skip to") === 0) return;
        // Skip nav/header/menu anchors; the real card anchor for the same article follows.
        let inNav = false;
        let anc = a;
        for (let d = 0; d < 6; d++) {
            anc = anc.parent();
            if (!anc || anc.size() === 0) break;
            let atag = (anc.tagName() || "").toLowerCase();
            let acls = (anc.attr("class") || "").toLowerCase();
            if (atag === "nav" || acls.indexOf("main-nav") !== -1 || acls.indexOf("site-header") !== -1
                || acls.indexOf("breadcrumb") !== -1 || acls.indexOf("mega-menu") !== -1
                || acls.indexOf("mainmenu") !== -1) { inNav = true; break; }
            if (atag === "article" || atag === "main") break;
        }
        if (inNav) return;
        let container = containerOf(a);
        let cover = coverFromContainer(a, pageUrl);
        if (!cover) {
            let el2 = a;
            for (let d2 = 0; d2 < 6 && !cover; d2++) {
                el2 = el2.parent();
                if (!el2 || el2.size() === 0) break;
                if (el2.select("a[href]").size() <= 8) cover = coverFromContainer(el2, pageUrl);
                let t2 = (el2.tagName() || "").toLowerCase();
                if (t2 === "article" || t2 === "li" || t2 === "figure") break;
            }
        }
        let desc = descFrom(a, container, title);
        let tag = tagFrom(container);
        if (index[href] !== undefined) {
            let old = items[index[href]];
            if (!old.cover && cover) old.cover = cover;
            if (!old.description && desc) old.description = desc;
            if (!old.tag && tag) old.tag = tag;
            if (title.length > old.name.length && title.length <= 130) old.name = title;
            if (old.name.length > 85 && title.length >= 8 && title.length < old.name.length) old.name = title;
            if (/^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(old.name) && title.length > old.name.length) old.name = title;
        } else {
            if (items.length >= 80) return;
            index[href] = items.length;
            items.push({ name: title, link: href, cover: cover, description: desc, tag: tag });
        }
    });
    auditCoverEnrich(doc, items);
    for (let i = 0; i < items.length; i++) {
        if (!items[i].cover && COVER_TEMPLATE) {
            items[i].cover = COVER_TEMPLATE.replace("{title}", encodeURIComponent(items[i].name));
        }
        if (!items[i].cover && FALLBACK_COVER) items[i].cover = FALLBACK_COVER;
    }
    return items;
}
function parseToc(doc, detailUrl) {
    if (TOC_MODE === "chapters" && TOC_RE) {
        let out = [];
        let seen = {};
        doc.select("a[href]").forEach(function (a) {
            let href = absUrl(a.attr("href"), detailUrl).split("#")[0];
            let path = pathOf(href);
            try { path = decodeURI(path); } catch (e) {}
            if (!(new RegExp(TOC_RE)).test(path)) return;
            if (href === detailUrl || seen[href]) return;
            let name = cleanName(a.text()) || cleanName(a.attr("title"));
            if (name.length < 2 || name.length > 160) return;
            seen[href] = 1;
            out.push({ name: name, url: href, description: "", lock: false, pay: false });
        });
        if (out.length >= 1) return out;
    }
    return [{ name: TOC_NAME, url: detailUrl, description: "", lock: false, pay: false }];
}
function pickContent(doc) {
    doc.select("script, style, ins, iframe, form, nav, header, footer, aside").forEach(function (el) { el.remove(); });
    doc.select(".related, .related-posts, .comments, #comments, .sidebar, .share, .social-share, .newsletter, .advertisement, .cookie, .breadcrumb, .pagination, .post-navigation, .author-box, .wp-block-embed").forEach(function (el) { el.remove(); });
    let sels = [];
    if (CONTENT_SEL) sels.push(CONTENT_SEL);
    let base = ["article .entry-content", ".entry-content", ".post-content", ".article-content", ".article-body",
        ".story-content", ".content-article", "#article-content", "#content-body", ".text-content",
        ".entry", "article", "main article", "#content", ".content", "main", ".post", ".detail-content"];
    for (let i = 0; i < base.length; i++) sels.push(base[i]);
    let best = null;
    let bestScore = 0;
    for (let i = 0; i < sels.length; i++) {
        doc.select(sels[i]).forEach(function (el) {
            let score = 0;
            el.select("p, li, blockquote, h2, h3, h4, td").forEach(function (p) { score += p.text().length; });
            if (score === 0) score = el.text().length;
            if (score > bestScore) { bestScore = score; best = el; }
        });
        if (best && bestScore >= 800 && i < 6) break;
    }
    // Prefer the deepest element holding most paragraph text (avoids nav/related wrappers).
    let cands = [];
    doc.select("div, section, article, main, td").forEach(function (el) {
        let pt = 0;
        el.select("p").forEach(function (p) { pt += p.text().length; });
        if (pt > 400) cands.push({ el: el, pt: pt, total: el.text().length });
    });
    if (cands.length) {
        let mx = 0;
        cands.forEach(function (c) { if (c.pt > mx) mx = c.pt; });
        let deep = null;
        cands.forEach(function (c) {
            if (c.pt >= 0.85 * mx && (!deep || c.total < deep.total)) deep = c;
        });
        if (deep && deep.pt > bestScore * 0.9) return deep.el.html();
    }
    if (best) return best.html();
    return doc.select("body").html();
}
function buildPageUrl(url, page) {
    page = parseInt(page) || 1;
    if (page <= 1 || PAGE_STYLE === "none") return url;
    if (PAGE_STYLE === "query_page") return url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
    if (PAGE_STYLE === "query_paged") return url + (url.indexOf("?") === -1 ? "?" : "&") + "paged=" + page;
    if (PAGE_STYLE === "wp_page") {
        let parts = url.split("?");
        return parts[0].replace(/\/+$/, "") + "/page/" + page + "/" + (parts[1] ? "?" + parts[1] : "");
    }
    if (PAGE_STYLE === "path_num") return url.split("?")[0].replace(/\/+$/, "") + "/" + page + "/";
    if (PAGE_STYLE === "index_html") return url.split("?")[0].replace(/\/?$/, "/") + "index_" + page + ".html";
    if (PAGE_STYLE === "trang_path") return url.split("?")[0].replace(/\/+$/, "") + "/trang-" + page + "/";
    return url;
}
function hasNextPage(doc, page) {
    page = parseInt(page) || 1;
    let found = false;
    doc.select("a[href]").forEach(function (a) {
        if (found) return;
        let href = a.attr("href") || "";
        let txt = cleanText(a.text());
        if (/^(next|tiếp|trang tiếp|older posts|older|›|»|>>|下一页|下页)$/i.test(txt)) found = true;
        let m = href.match(/(?:page=|paged=|trang-|\/page\/|index_)(\d+)/);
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
