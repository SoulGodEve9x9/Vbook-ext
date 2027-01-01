let SITE = {"name": "FlexTV", "base": "https://www.flextv.cc", "mode": "epstream", "format": "short", "detailRe": "^/episodes/episode-1-[^/?]+$", "epRe": "$^", "listPath": "/drama/trending-now-10603", "searchPath": "/drama/new-release-10602", "tabs": [["Trending", "/drama/trending-now-10603"], ["New", "/drama/new-release-10602"], ["All", "/dramas/all-dramas"]], "dedupeEp": false};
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
    url = String(url).trim().replace(/&amp;/g, "&");
    if (!url || url.indexOf("data:") === 0) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (/^https?:\/\//i.test(url)) return url;
    return BASE_URL + "/" + url;
}
function fetchPage(url, ref) {
    return fetch(normalizeUrl(url), { headers: { "User-Agent": UserAgent.chrome(), "Referer": ref || (BASE_URL + "/") } });
}
function coverOf(el) {
    let attrs = ["data-src", "data-original", "data-lazy-src", "src"];
    let found = "";
    el.select("img").forEach(function (img) {
        if (found) return;
        for (let i = 0; i < attrs.length && !found; i++) {
            let v = absUrl(img.attr(attrs[i]));
            if (v && !/logo|placeholder|favicon/i.test(v)) found = v;
        }
    });
    if (!found) {
        let m = (el.attr("style") || "").match(/url\(['"]?([^'")]+)/);
        if (m) found = absUrl(m[1]);
    }
    return found;
}
function parseCards(doc) {
    let detailRe = new RegExp(SITE.detailRe);
    let byLink = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        if (!href || href.charAt(0) === "#" || href.indexOf("javascript") === 0) return;
        let link = absUrl(href);
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!detailRe.test(path)) return;
        let name = (el.attr("title") || "").trim();
        if (!name) name = el.select("h1,h2,h3,h4").text().trim();
        if (!name) { let img = el.select("img").first(); if (img) name = (img.attr("alt") || "").trim(); }
        if (!name) name = (el.text() || "").replace(/\s+/g, " ").trim();
        if (name.length > 80) name = name.substring(0, 80);
        if (!byLink[link]) { byLink[link] = { name: "", cover: "", link: link, meta: "", tag: "" }; order.push(link); }
        let item = byLink[link];
        if (name && (!item.name || item.name.length > 60)) item.name = name;
        let cover = coverOf(el);
        if (cover && !item.cover) item.cover = cover;
        let cm = cardMeta(el, name, function (p) { return detailRe.test(p); });
        if (cm.description && cm.description.length > item.meta.length) item.meta = cm.description;
        if (cm.tag && !item.tag) item.tag = cm.tag;
    });
    let items = [];
    order.forEach(function (link) {
        let it = byLink[link];
        if (it.name) items.push({ name: it.name, cover: it.cover, link: it.link, description: it.meta || "", tag: it.tag || "" });
    });
    let missing = 0;
    items.forEach(function (it) { if (!it.cover) missing++; });
    if (items.length > 0 && missing > items.length / 2) {
        try {
            let html = doc.html().replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
            let pics = []; let seen = {};
            let re = /https?:\/\/[^\s"'<>\\]+?\.(?:jpg|jpeg|png|webp)(?:\?[^\s"'<>\\]*)?/gi; let m;
            while ((m = re.exec(html)) && pics.length < items.length + 5) {
                if (!seen[m[0]] && !/logo|favicon/i.test(m[0])) { seen[m[0]] = true; pics.push(m[0]); }
            }
            let idx = 0;
            items.forEach(function (it) { if (!it.cover && idx < pics.length) it.cover = pics[idx++]; });
        } catch (error) {}
    }
    return items;
}
function findStreams(text) {
    if (!text) return [];
    text = text.replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/").replace(/\\u0026/g, "&");
    let out = []; let seen = {};
    let re = /https?:\/\/[^\s"'<>\\]+?\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/gi; let m;
    while ((m = re.exec(text))) { if (!seen[m[0]]) { seen[m[0]] = true; out.push(m[0]); } }
    return out;
}
function og(doc, prop) {
    let el = doc.select("meta[property='og:" + prop + "']").first();
    return el ? (el.attr("content") || "") : "";
}
function apiList(input, page, isSearch) {
    let mode = SITE.mode; let url = "";
    if (mode === "archive") {
        let q = isSearch ? "mediatype:movies AND (" + input + ")" : "mediatype:movies AND collection:" + input;
        url = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(q) + "&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&fl%5B%5D=date&fl%5B%5D=downloads&fl%5B%5D=description&rows=24&page=" + page + "&output=json";
    } else if (mode === "nasa") {
        url = "https://images-api.nasa.gov/search?q=" + encodeURIComponent(input) + "&media_type=video&page_size=24&page=" + page;
    } else if (mode === "loc") {
        url = "https://www.loc.gov/film-and-videos/?fo=json&c=24&sp=" + page + (input ? "&q=" + encodeURIComponent(input) : "");
    } else if (mode === "peertube") {
        url = isSearch ? BASE_URL + "/api/v1/search/videos?search=" + encodeURIComponent(input) + "&count=24&start=" + ((page - 1) * 24) + "&nsfw=false"
                       : BASE_URL + "/api/v1/videos?count=24&start=" + ((page - 1) * 24) + "&sort=" + input + "&nsfw=false";
    }
    let r = fetch(url, { headers: { "User-Agent": UserAgent.chrome() } });
    if (!r.ok) return null;
    let json = r.json(); let items = [];
    if (mode === "archive") {
        let docs = json && json.response && json.response.docs ? json.response.docs : [];
        docs.forEach(function (d) {
            let creator = d.creator ? (d.creator.join ? d.creator.join(", ") : String(d.creator)) : "";
            let year = d.date ? String(d.date).substring(0, 4) : "";
            let descParts = [];
            if (creator) descParts.push(creator);
            if (year) descParts.push(year);
            if (d.downloads) descParts.push(d.downloads + " lượt tải");
            items.push({ name: d.title || d.identifier, cover: "https://archive.org/services/img/" + d.identifier, link: BASE_URL + "/details/" + d.identifier, description: descParts.join(" · "), tag: year });
        });
    } else if (mode === "nasa") {
        let arr = json && json.collection && json.collection.items ? json.collection.items : [];
        arr.forEach(function (it) {
            let d = it.data && it.data[0] ? it.data[0] : {};
            if (!d.nasa_id) return;
            items.push({ name: d.title || d.nasa_id, cover: it.links && it.links[0] ? it.links[0].href : "", link: BASE_URL + "/details/" + encodeURIComponent(d.nasa_id), description: String(d.description || "").substring(0, 100), tag: d.date_created ? String(d.date_created).substring(0, 4) : (d.center || "") });
        });
    } else if (mode === "loc") {
        let arr = json && json.results ? json.results : [];
        arr.forEach(function (r) {
            if (r.id && r.image_url && r.image_url[0]) items.push({ name: r.title || r.id, cover: r.image_url[0], link: r.id.replace("http://", "https://"), description: "", tag: "" });
        });
    } else if (mode === "peertube") {
        let arr = json && json.data ? json.data : [];
        arr.forEach(function (v) {
            if (v.thumbnailPath) { let ch = v.channel ? (v.channel.displayName || v.channel.name || "") : "";
                let dur = v.duration ? Math.floor(v.duration / 60) + ":" + ("0" + (v.duration % 60)).slice(-2) : "";
                let dp = []; if (ch) dp.push(ch); if (v.views) dp.push(v.views + " lượt xem"); if (dur) dp.push(dur);
                items.push({ name: v.name, cover: (v.thumbnails && v.thumbnails[0] && v.thumbnails[0].fileUrl) || (BASE_URL + v.thumbnailPath), link: BASE_URL + "/videos/watch/" + v.uuid, description: dp.join(" · "), tag: v.category && v.category.label ? v.category.label : "" }); }
        });
    }
    return items;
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
