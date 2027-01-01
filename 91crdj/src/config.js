let SITE = {"name": "91成人短剧", "base": "https://91crdjai.com", "mode": "api91", "format": "short", "detailRe": "^/(duanju|manju|zhenrenju)/\\d+-[a-z0-9-]+/?$", "epRe": "^/(duanju|manju|zhenrenju)/(\\d+)-[a-z0-9-]+/(\\d+)/?$", "listPath": "/duanju/page/{page}/", "searchPath": "/search/?q={q}", "tabs": [["成人短剧", "/duanju/page/{page}/"], ["成人漫剧", "/manju/page/{page}/"], ["真人剧", "/zhenrenju/page/{page}/"], ["热播榜", "/paihang/page/{page}/"], ["追剧日历", "/calendar/"]], "coverAes": true, "tocFromVideo": false, "dedupeEp": false, "pageSuffix": "", "searchPost": ""};
let BASE_URL = SITE.base;
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/\?#]+/i, BASE_URL);
}
function absUrl(url) {
    if (!url) return "";
    url = String(url).trim();
    if (!url || url.indexOf("data:") === 0 || url.indexOf("blob:") === 0) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (/^https?:\/\//i.test(url)) return url;
    return BASE_URL + "/" + url;
}
function fetchPage(url, ref) {
    return fetch(normalizeUrl(url), { headers: {
        "User-Agent": UserAgent.chrome(),
        "Referer": ref || (BASE_URL + "/"),
        "Accept-Language": "zh-CN,zh;q=0.9,vi;q=0.8"
    }});
}
function coverOf(el) {
    let attrs = ["data-src", "data-original", "data-lazy-src", "data-echo", "data-thumb", "src"];
    let found = "";
    el.select("img").forEach(function (img) {
        if (found) return;
        for (let i = 0; i < attrs.length && !found; i++) {
            let v = absUrl(img.attr(attrs[i]));
            if (v && !/logo|placeholder|default[-_]?(cover|poster|img)/i.test(v)) found = v;
        }
    });
    if (!found) {
        let style = el.attr("style") || "";
        let m = style.match(/url\(['"]?([^'")]+)/);
        if (m) found = absUrl(m[1]);
    }
    return found;
}
function withCover(cover) {
    if (!cover) return "";
    return SITE.coverAes ? cover + "#script=cover.js" : cover;
}
function parseCards(doc) {
    let detailRe = new RegExp(SITE.detailRe);
    let byLink = {};
    let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        if (!href || href.charAt(0) === "#" || href.indexOf("javascript") === 0) return;
        let link = absUrl(href);
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!detailRe.test(path)) return;
        let name = (el.attr("title") || "").trim();
        if (!name) name = el.select("h1,h2,h3,h4").text().trim();
        if (!name) name = el.select("b").text().trim();
        if (!name) {
            let img = el.select("img").first();
            if (img) name = (img.attr("alt") || "").trim();
        }
        if (!name) name = (el.text() || "").replace(/\s+/g, " ").trim();
        if (name.length > 80) name = name.substring(0, 80);
        if (!byLink[link]) { byLink[link] = { name: "", cover: "", link: link, badge: "", status: "", ep: "", category: "", heat: "", score: "", keywords: [] }; order.push(link); }
        let item = byLink[link];
        if (name && (!item.name || item.name.length > 40) && !/^(播放|立即|第?\d+集|HD|更新)/.test(name)) item.name = name;
        let cover = coverOf(el);
        if (cover && !item.cover) item.cover = cover;
        // Card meta: badge （新剧/热播）, eps-flag （更新中 · 6集）, meta （成人短剧 · 7万热度 ★8.5),
        // calendar cards carry small/em lines instead. Parse from text so both work.
        let badge = el.select(".badge").text().trim();
        if (badge && !item.badge) item.badge = badge;
        let allText = (el.text() || "").replace(/\s+/g, " ");
        let m;
        if ((m = allText.match(/(更新中|完结|已更新)\s*·\s*(\d+)\s*集/))) { item.status = m[1]; item.ep = m[2]; }
        else if ((m = allText.match(/更新至第\s*(\d+)\s*集/))) { item.status = "更新中"; item.ep = m[1]; }
        if ((m = allText.match(/(成人短剧|成人漫剧|真人剧)/))) item.category = m[1];
        if ((m = allText.match(/([\d.]+万热度)/))) item.heat = m[1];
        if ((m = allText.match(/★\s*([\d.]+)/))) item.score = m[1];
        // Calendar cards put keywords in .meta instead of category/heat.
        el.select(".meta span").forEach(function (n) {
            let txt = (n.text() || "").trim();
            if (txt.indexOf(" · ") > 0 && !/热度|成人短剧|成人漫剧|真人剧/.test(txt)) {
                txt.split(" · ").forEach(function (kw) {
                    kw = kw.trim();
                    if (kw && item.keywords.indexOf(kw) < 0 && item.keywords.length < 3) item.keywords.push(kw);
                });
            }
        });
        el.select("em").forEach(function (n) {
            let kw = (n.text() || "").trim();
            if (kw && item.keywords.indexOf(kw) < 0 && item.keywords.length < 3) item.keywords.push(kw);
        });
    });
    let items = [];
    order.forEach(function (link) {
        let item = byLink[link];
        if (item.name && !/^(立即观看|查看详情|▶)/.test(item.name))
            items.push({ name: item.name, cover: withCover(item.cover), link: item.link,
                description: describeCard(item), tag: badgeLabel(item.badge) || item.category || (item.keywords.length ? item.keywords[0] : "") });
    });
    // Covers may only exist in the page payload (lazy-load placeholders in DOM):
    // zip payload image URLs onto coverless cards in document order.
    let missing = 0;
    items.forEach(function (item) { if (!item.cover) missing++; });
    if (items.length > 0 && missing > items.length / 2) {
        try {
            let html = doc.html().replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
            let pics = [];
            let seen = {};
            let re = /https?:\/\/[^\s"'<>\\]+?\.(?:jpg|jpeg|png|webp)(?:\?[^\s"'<>\\]*)?/gi;
            let m;
            while ((m = re.exec(html)) && pics.length < items.length + 5) {
                if (!seen[m[0]] && !/logo|default/i.test(m[0])) { seen[m[0]] = true; pics.push(m[0]); }
            }
            let idx = 0;
            items.forEach(function (item) {
                if (!item.cover && idx < pics.length) item.cover = withCover(pics[idx++]);
            });
        } catch (error) {}
    }
    return items;
}
function badgeLabel(badge) {
    return { "新剧": "Mới", "热播": "Hot", "免费看": "Miễn phí", "原创": "Nguyên tác" }[badge] || badge || "";
}
function describeCard(item) {
    let parts = [];
    if (item.ep) parts.push((item.status === "完结" ? "Hoàn thành " : item.status === "已更新" ? "Vừa cập nhật tập " : item.status === "更新中" ? "Đang cập nhật " : "") + item.ep + (item.status === "已更新" ? "" : " tập"));
    if (item.category) parts.push(item.category);
    if (item.keywords && item.keywords.length) parts.push(item.keywords.join(" / "));
    if (item.heat) parts.push(item.heat);
    if (item.score) parts.push("★" + item.score);
    return parts.join(" · ");
}

function listUrl(input, page) {
    let path = input || SITE.listPath;
    if (path.indexOf("{page}") >= 0) return BASE_URL + path.replace("{page}", page);
    if (parseInt(page, 10) > 1 && SITE.pageSuffix) {
        return BASE_URL + path + SITE.pageSuffix.replace("{page}", page);
    }
    return BASE_URL + path;
}
function cleanStream(raw) {
    if (!raw) return "";
    let s = String(raw).replace(/\\\//g, "/").replace(/\\u0026/gi, "&").replace(/&amp;/g, "&").trim();
    if (s.indexOf("//") === 0) s = "https:" + s;
    if (s.charAt(0) === "/") s = BASE_URL + s;
    return /^https?:\/\//i.test(s) ? s : "";
}
function findStream(text) {
    if (!text) return "";
    text = text.replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
    let m = text.match(/https?:\/\/[^\s"'<>\\]+?\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/i);
    return m ? cleanStream(m[0]) : "";
}
function b64decodeUtf8(s) {
    // CryptoJS is bundled; cover.js/track.js load crypto.js before calling this.
    try {
        return CryptoJS.enc.Base64.parse(s).toString(CryptoJS.enc.Utf8);
    } catch (error) { return ""; }
}
