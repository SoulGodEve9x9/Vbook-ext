let BASE_URL = "https://phimgi.online";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = /^\/[a-z0-9\-]+$/;
let EP_RE = /^\/[a-z0-9\-]+\/tap-[^\/]+$/;
let SEARCH_TMPL = "/?s={q}";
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
        if (/\/(lich-chieu[a-z\-]*|bang-xep-hang|tim-kiem|dang-nhap|dang-ky|gioi-thieu|lien-he|chinh-sach|dieu-khoan|hien-dai|hanh-dong|chinh-kich|tam-ly|hai-huoc|tinh-cam|phieu-luu|vien-tuong|hinh-su|bi-an|khoa-hoc|kinh-di|gia-dinh|tai-lieu|co-trang|chien-tranh|am-nhac|lich-su|gia-tuong|tre-em|vo-thuat|mien-tay|hoc-duong|the-thao|than-thoai|kinh-dien|phim-ngan|phim-18|hoat-hinh|blogs|yeu-thich|xem-tiep|huyen-huyen|kiem-hiep|tien-hiep|the-loai|quoc-gia|danh-sach|phim-bo|phim-le|phim-chieu-rap|category|genre|genres|country|drama-list|movie-list|most-popular|search|login|register)(\/|$)/.test(path)) return;
        if (seen[link]) {
            // enrich cover/name if first occurrence lacked them
            for (let i = 0; i < items.length; i++) {
                if (items[i].link === link) {
                    if (!items[i].cover) items[i].cover = coverOf(el);
                    if (!items[i].name || /^(Xem ngay|Watch now|Play|播放)$/i.test(items[i].name)) items[i].name = cleanText(el.attr("title") || el.select("img").attr("alt") || el.text()) || items[i].name;
                    if (!items[i].description) { let cm = cardMeta(el, items[i].name, function (p) { return DETAIL_RE.test(p); }); items[i].description = cm.description; if (!items[i].tag) items[i].tag = cm.tag; }
                }
            }
            return;
        }
        let img = el.select("img").first();
        let name = cleanText(el.attr("title") || img.attr("alt") || el.text());
        name = name.replace(/^(Xem phim|Watch)\s+/i, "");
        if (/^(Xem ngay|Watch now|Play|播放)$/i.test(name)) { try { let h = cleanText(el.parent().select("h1,h2,h3,h4").first().text()); if (h && h.length > name.length) name = h; } catch (error) {} }
        if (!name) return;
        seen[link] = true;
        let cm = cardMeta(el, name, function (p) { return DETAIL_RE.test(p); });
        items.push({ name: name, cover: coverOf(el), link: link, description: cm.description, tag: cm.tag });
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
