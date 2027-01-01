let SITE = {"base": "https://91md.me", "mode": "aaaa", "format": "stream", "detailRe": "^/index\\.php/vod/play/id/\\d+/sid/1/nid/1\\.html$", "epRe": "^/index\\.php/vod/play/id/\\d+/sid/\\d+/nid/\\d+\\.html$", "tocMode": "eps", "listPath": "/index.php/vod/type/id/1.html", "searchPath": "/index.php/vod/search.html?wd={q}", "tabs": [["麻豆视频", "/index.php/vod/type/id/1.html"], ["91视频", "/index.php/vod/type/id/25.html"], ["蜜桃传媒", "/index.php/vod/type/id/4.html"], ["天美传媒", "/index.php/vod/type/id/3.html"], ["糖心Vlog", "/index.php/vod/type/id/27.html"]], "pageSuffix": "", "name": "91麻豆", "detailCoverPath": "/index.php/vod/detail/id/{id}.html"};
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
function cleanName(name) {
    name = String(name || "").replace(/\s+/g, " ").trim();
    name = name.replace(/^(HD|4K|1080P|720P)\s+/i, "");
    name = name.replace(/^(\d{1,2}:\d{2}(:\d{2})?|\d+\s*分\d*\s*秒|\d+\s*小时\d*\s*分?)\s*/, "");
    name = name.replace(/^(更新至\d+集|全\d+集|更新中|已完结)\s*/, "");
    name = name.replace(/\s+\d+(\.\d+)?[KM]?\s+\d+%\s*.*$/, "");
    name = name.replace(/\s+\d+%\s*$/, "");
    if (name.length > 90) name = name.substring(0, 90);
    return name.trim();
}
function coverOf(el) {
    let attrs = ["data-src", "data-original", "data-lazy-src", "data-lazy", "data-echo", "data-thumb", "z-image-loader-url", "img", "poster", "src"];
    let found = "";
    el.select("img").forEach(function (img) {
        if (found) return;
        for (let i = 0; i < attrs.length && !found; i++) {
            let v = absUrl(img.attr(attrs[i]));
            if (v && !/logo|placeholder|loading|nopic|default[-_]?(cover|poster|img)|image_not_found/i.test(v)) found = v;
        }
    });
    if (!found) {
        let style = el.attr("style") || "";
        let m = style.match(/url\(['"]?([^'")]+)/);
        if (m) found = absUrl(m[1]);
    }
    return found;
}
function parseCards(doc) {
    let detailRe = new RegExp(SITE.detailRe);
    let byLink = {};
    let order = [];
    function add(link, name, cover, meta, tag) {
        if (!byLink[link]) { byLink[link] = { name: "", cover: "", link: link, meta: "", tag: "" }; order.push(link); }
        let item = byLink[link];
        name = cleanName(name);
        if (name && name.length >= 2 && !/^(\d+:\d+|HD|播放|立即|第?\d+集|更新)/.test(name)) {
            if (!item.name || (item.name.length < 6 && name.length > item.name.length)) item.name = name;
        }
        if (cover && !item.cover) item.cover = cover;
        if (meta && meta.length > item.meta.length) item.meta = meta;
        if (tag && !item.tag) item.tag = tag;
    }
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        if (!href || href.charAt(0) === "#" || href.indexOf("javascript") === 0) return;
        let link = absUrl(href);
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!detailRe.test(path)) return;
        let name = (el.attr("title") || "").trim();
        if (!name) name = el.select("h1,h2,h3,h4").text().trim();
        if (!name) {
            let img = el.select("img").first();
            if (img) name = (img.attr("alt") || img.attr("title") || "").trim();
        }
        if (!name) name = (el.text() || "").replace(/\s+/g, " ").trim();
        let cm = cardMeta(el, name, function (p) { return detailRe.test(p); });
        add(link, name, coverOf(el), cm.description, cm.tag);
    });
    // Some templates put the cover/title beside (not inside) the detail link.
    doc.select("img[alt]").forEach(function (img) {
        let alt = (img.attr("alt") || "").trim();
        if (!alt || alt.length < 2) return;
        let parent = img.parent();
        if (!parent) return;
        parent.select("a[href]").forEach(function (el) {
            let link = absUrl(el.attr("href") || "");
            let path = link.replace(/^https?:\/\/[^\/]+/i, "");
            if (!detailRe.test(path)) return;
            let cover = "";
            let attrs = ["data-src", "data-original", "data-lazy-src", "z-image-loader-url", "img", "src"];
            for (let i = 0; i < attrs.length && !cover; i++) {
                let v = absUrl(img.attr(attrs[i]));
                if (v && !/logo|placeholder|loading|nopic/i.test(v)) cover = v;
            }
            let cm2 = cardMeta(img, alt, function (p) { return detailRe.test(p); });
            add(link, alt, cover, cm2.description, cm2.tag);
        });
    });
    let items = [];
    order.forEach(function (link) {
        let item = byLink[link];
        if (item.name) items.push({ name: item.name, cover: item.cover, link: item.link, description: item.meta || "", tag: item.tag || "" });
    });
    return items;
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
function unescapeText(text) {
    return String(text || "")
        .replace(/\\u002[fF]/g, "/")
        .replace(/\\u0022/g, "\"")
        .replace(/\\\\\//g, "/")
        .replace(/\\\//g, "/")
        .replace(/\\"/g, "\"");
}
function findStream(text) {
    if (!text) return "";
    text = unescapeText(text);
    let m = text.match(/https?:\/\/[^\s"'<>\\]+?\.m3u8(?:\?[^\s"'<>\\]*)?/i);
    if (m) return cleanStream(m[0]);
    let re = /https?:\/\/[^\s"'<>\\]+?\.mp4(?:\?[^\s"'<>\\]*)?/gi;
    while ((m = re.exec(text))) {
        if (!/preview|trailer|thumb|snapshot|ads?[\/_-]/i.test(m[0])) return cleanStream(m[0]);
    }
    return "";
}
function b64decodeUtf8(s) {
    try {
        return CryptoJS.enc.Base64.parse(s).toString(CryptoJS.enc.Utf8);
    } catch (error) { return ""; }
}

// Fanqie-style card/detail metadata: only real DOM text from the card/page.
function metaClean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function cardMetaFromTexts(texts, name) {
    let ep = "", score = "", status = "", quality = "", extra = [], tag = "";
    function addExtra(t) {
        t = metaClean(t);
        if (t && t.length >= 2 && t.length <= 24 && extra.indexOf(t) < 0 && extra.length < 3) extra.push(t);
    }
    texts.forEach(function (raw) {
        let txt = metaClean(raw);
        if (!txt || txt.length > 42) return;
        if (name && (txt === name || (name.length > 4 && txt.indexOf(name) >= 0))) return;
        if (/^(播放|立即播放|立即观看|观看|下载|详情|首页|登录|注册|Xem ngay|Xem phim|Watch now|Play|Download|Login|Register)$/i.test(txt)) return;
        if (/播放预告|立即播放|立即观看/.test(txt)) return;
        if (/^(Updated|Views|Comments|Posted|Author):?$/i.test(txt)) return;
        let m;
        if ((m = txt.match(/更新至第?(\d+)集|更新到第?(\d+)集/))) { if (!ep) ep = "Cập nhật tập " + (m[1] || m[2]); }
        else if ((m = txt.match(/^全(\d+)集$|共(\d+)集/))) { if (!ep) ep = (m[1] || m[2]) + " tập"; }
        else if ((m = txt.match(/^第(\d+)集$|更新(\d+)集/))) { if (!ep) ep = "Tập " + (m[1] || m[2]); }
        else if ((m = txt.match(/^(?:Tập|EP\.?|Episode)\s*(\d+)$/i))) { if (!ep) ep = "Tập " + m[1]; }
        else if (/已完结|完结|Hoàn thành|Completed/i.test(txt) && txt.length <= 12) { status = "Hoàn thành"; }
        else if (/连载中|更新中|Đang cập nhật|Ongoing/i.test(txt) && txt.length <= 14) { status = "Đang cập nhật"; }
        else if ((m = txt.match(/^(\d\.\d)$|^(\d\.\d)分$|★\s*(\d\.\d)/))) { if (!score) score = m[1] || m[2] || m[3]; }
        else if (/^(HD|4K|FHD|蓝光|高清|Vietsub|Thuyết minh|Lồng tiếng|中文字幕|免费|VIP)$/i.test(txt)) { if (!quality) quality = txt; }
        else if (/^\d{1,3}:\d{2}(:\d{2})?$/.test(txt)) addExtra(txt);
        else if (/^((19|20)\d{2})$/.test(txt)) addExtra(txt);
        else if (/热度$|播放量|观看$/.test(txt) && /\d/.test(txt)) addExtra(txt);
        else if (/^[\d.,]+\s*[KMB]?\s*(views|lượt xem)$/i.test(txt)) addExtra(txt);
        else if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(txt)) addExtra(txt);
        else if (txt.indexOf(" · ") > 0 || txt.indexOf(" / ") > 0) {
            txt.split(/\s*[·\/]\s*/).forEach(function (part) {
                if (part.length >= 2 && part.length <= 10 && !/^\d+$/.test(part) && part !== name) addExtra(part);
            });
        }
        else if (txt.length >= 2 && txt.length <= 10 && !/^\d+$/.test(txt) && !/^[\d.:-]+$/.test(txt)) addExtra(txt);
    });
    let parts = [];
    if (ep) parts.push(ep);
    if (score) parts.push("★" + score);
    if (status) parts.push(status);
    extra.forEach(function (t) { if (parts.indexOf(t) < 0) parts.push(t); });
    if (quality && parts.indexOf(quality) < 0) parts.push(quality);
    tag = status || ep || quality || (extra.length ? extra[0] : "");
    return { description: parts.join(" · "), tag: tag };
}
function cardMeta(el, name, isDetailPath) {
    let texts = [];
    function collect(node) {
        try {
            node.select("span,p,small,em,strong,li,time").forEach(function (n) {
                let t = metaClean(n.text());
                if (t && t.length <= 42 && texts.indexOf(t) < 0) texts.push(t);
            });
        } catch (error) {}
    }
    collect(el);
    // Walk up to the card container (still only this title's links) so badges
    // beside the anchor (episode/score/genre) are captured too.
    try {
        let node = el;
        for (let i = 0; i < 3; i++) {
            node = node.parent();
            if (!node || !node.select) break;
            let detailLinks = 0, totalLinks = 0;
            node.select("a[href]").forEach(function (a) {
                totalLinks++;
                let href = a.attr("href") || "";
                let path = href.replace(/^https?:\/\/[^\/]+/i, "");
                if (isDetailPath(path) || isDetailPath(href)) detailLinks++;
            });
            if (detailLinks > 3 || totalLinks > 8) break;
            collect(node);
        }
    } catch (error) {}
    return cardMetaFromTexts(texts, name);
}
function detailMeta(doc) {
    let parts = [], genres = [], seenGenre = {}, author = "", synopsis = "";
    function addPart(s) {
        s = metaClean(s);
        if (s && s.length <= 110 && parts.indexOf(s) < 0 && parts.length < 8) parts.push(s);
    }
    function addGenre(title, input) {
        title = metaClean(title);
        if (!title || title.length > 30 || seenGenre[title] || genres.length >= 12) return;
        if (/^(首页|Trang chủ|Home|全部|Tất cả|All|更多|类别|分类|标签|Thể loại|Genre|Genres|Tags|Category)$/i.test(title)) return;
        seenGenre[title] = 1;
        genres.push({ title: title, input: input || title, script: "search.js" });
    }
    try {
        doc.select("a[href]").forEach(function (a) {
            let href = a.attr("href") || "";
            let t = metaClean(a.text());
            if (!t || t.length > 24) return;
            if (!/(the-loai|genre|genres|biaoqian|\/tags?\/)/i.test(href)) return;
            let input = href;
            try { input = absUrl(href); } catch (error) {}
            addGenre(t, input);
        });
    } catch (error) {}
    let labelRe = /^(导演|主演|演员|编剧|类型|分类|地区|国家|年份|上映时间|上映|状态|更新状态|集数|总集数|评分|语言|Đạo diễn|Diễn viên|Thể loại|Quốc gia|Năm|Trạng thái|Số tập|Tập|Chất lượng|Ngôn ngữ|Director|Cast|Actors|Genre|Genres|Country|Year|Status|Episodes|Rating|Language|Release)\s*[:：]\s*(.+)$/i;
    let synRe = /^(简介|剧情介绍|内容简介|剧情|Giới thiệu|Nội dung|Synopsis|Description)\s*[:：]?\s*(.+)$/i;
    try {
        doc.select("li,p,span,td,dd,div").forEach(function (n) {
            let txt = metaClean(n.text());
            if (!txt || txt.length > 160) return;
            let m = txt.match(labelRe);
            if (m) {
                let label = m[1], value = metaClean(m[2]).substring(0, 80);
                if (!value) return;
                if (/^(主演|演员|Diễn viên|Cast|Actors)$/i.test(label) && !author) author = value;
                if (/^(类型|分类|Thể loại|Genre|Genres)$/i.test(label)) {
                    value.split(/[,，、\/|·]/).forEach(function (g) { addGenre(g, metaClean(g)); });
                }
                addPart(label + ": " + value);
                return;
            }
            let s = txt.match(synRe);
            if (s && !synopsis && s[2].length > 30) synopsis = metaClean(s[2]);
        });
    } catch (error) {}
    try {
        let body = doc.select("body").text() || "";
        let m = body.match(/更新至第?(\d+)集/);
        if (m) addPart("Cập nhật tập " + m[1]);
        else if ((m = body.match(/全(\d+)集/))) addPart(m[1] + " tập");
        let sc = body.match(/(?:评分|豆瓣评分|IMDb)\s*[:：]?\s*(\d\.\d)/i);
        if (sc) addPart("★" + sc[1]);
    } catch (error) {}
    return { detail: parts.join(" · "), genres: genres, author: author, synopsis: synopsis };
}
