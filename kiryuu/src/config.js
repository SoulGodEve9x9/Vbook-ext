let BASE_URL = "https://v8.kiryuu.to";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = new RegExp("^/manga/[^/]+/?$");
let CHAP_RE = new RegExp("^/manga/[^/]+/chapter-[^/]+/?$");
let EXCLUDE_RE = null;
let SEARCH_TPL = "/advanced-search/?search_term={q}";
let LIST_PATH = "/";
let GENRE_PATH = "/manga/";
let TOC_MODE = "html";
let TOC_CONTAINER = null;
let PAGE_MODE = "none";
let IMAGE_REFERRER = "chapter";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") === 0) return url.replace(/^https?:\/\/(?:www\.)?[^\/\?#]+/i, BASE_URL);
    return BASE_URL + "/" + url;
}
function absUrl(href, pageUrl) {
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.indexOf("http") === 0) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    let base = pageUrl || BASE_URL;
    let cut = base.lastIndexOf("/");
    return base.substring(0, cut + 1) + href;
}
function pathOf(url) {
    let p = url.replace(/^https?:\/\/[^\/]+/i, "");
    let q = p.indexOf("?");
    if (q !== -1) p = p.substring(0, q);
    let h = p.indexOf("#");
    if (h !== -1) p = p.substring(0, h);
    return p;
}
function cleanText(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function isGenreHref(href) {
    // Genre/category link, including sibling links under a genre directory
    // (e.g. GENRE_PATH=/directory/ -> /directory/action/, /genre/action ->
    // /genre/romance). Used by explore chips, genre tab and detail genres.
    if (!href) return false;
    if (/(genre|category|the-loai|tag|genres|classify|webtoon-genre|manga-genre|publication-genre)/i.test(href)) return true;
    try {
        let gp = (GENRE_PATH || "").replace(/\/+$/, "");
        if (!gp) return false;
        let parent = /(genre|category|the-loai|tag|genres|directory|classify|sort)$/i.test(gp) ? gp : gp.substring(0, gp.lastIndexOf("/"));
        if (!parent || parent === "/") return false;
        let path = pathOf(absUrl(href, BASE_URL)).replace(/\/+$/, "");
        return path.indexOf(parent + "/") === 0 && path.substring(parent.length + 1).indexOf("/") === -1;
    } catch (e) { return false; }
}

function imgSrcOf(img) {
    if (!img) return "";
    let attrs = ["data-src", "data-original", "data-lazy-src", "data-url", "data-echo", "src"];
    for (let i = 0; i < attrs.length; i++) {
        let v = img.attr(attrs[i]);
        if (v) {
            v = v.split(" ")[0].trim();
            if (v && v !== "#" && v.indexOf("data:image") !== 0 && !/pixel|logo|icon|avatar|loading|blank|bg_transparency|defaultuser|cover-image|\/cover\/|pub\/site\/|images_rectangle|\/flags\//i.test(v)) return v;
        }
    }
    return "";
}
function badTitle(t) {
    return !t || /^(read now|read first|read last|chapter|chuong|episode|cover|\[cover\]|home|next|prev|blank|history|search|login|broad reach image \d+|\.)/i.test(t);
}
function cardMetaOf(a) {
    // Latest chapter / status / relative time from the real card text around
    // a detail link. Only short ancestors are read so a neighbouring card's
    // chapter is never borrowed. Nothing is invented: no match, no text.
    let meta = { description: "", tag: "" };
    try {
        let node = a;
        for (let i = 0; i < 4 && node; i++) {
            let t = cleanText(node.text());
            if (t && t.length <= 260) {
                if (!meta.description) {
                    let m = t.match(/(?:chapter|chap|episode|ep|chương|chuong)\.?\s*[:#]?\s*(\d+(?:\.\d+)?)/i);
                    if (!m) m = t.match(/第\s*(\d+(?:\.\d+)?)\s*[话話回]/);
                    if (m) {
                        meta.description = "Chương " + m[1];
                        let tm = t.match(/(\d+\s*(?:giờ|phút|ngày|tuần|tháng|hours?|days?|mins?|minutes?)\s*(?:trước|ago))/i);
                        if (tm) meta.description += " · " + tm[1];
                    }
                }
                if (!meta.tag && /(^|\s)(completed|complete|hoàn thành|full|完结|完結)(\s|$)/i.test(t)) meta.tag = "Hoàn thành";
                if (meta.description && meta.tag) break;
            }
            node = node.parent();
        }
    } catch (e) {}
    return meta;
}
function parseListing(doc, pageUrl) {
    let items = [];
    let byLink = {};
    doc.select("a[href]").forEach(function (a) {
        let rawHref = a.attr("href"); if (!rawHref || /^(javascript:|mailto:|#)/i.test(rawHref)) return; let href = absUrl(rawHref, pageUrl);
        let path = pathOf(href);
        if (!DETAIL_RE.test(path)) return;
        if (EXCLUDE_RE && EXCLUDE_RE.test(path)) return;
        let img = a.select("img").first();
        let cover = "";
        a.select("img").forEach(function (im) { if (!cover) cover = imgSrcOf(im); });
        let title = cleanText(a.attr("title") || img.attr("alt") || a.text());
        if (!cover || badTitle(title)) {
            try {
                let node = a;
                for (let i = 0; i < 3; i++) {
                    node = node.parent();
                    if (!node) break;
                    if (!cover) node.select("img").forEach(function (im) { if (!cover) cover = imgSrcOf(im); });
                    if (badTitle(title)) {
                        let t = cleanText(node.text());
                        if (t && t.length < 140 && !badTitle(t)) title = t;
                    }
                    if (cover && !badTitle(title)) break;
                }
            } catch (e) {}
        }
        if (badTitle(title)) title = "";
        if (title.length > 20) {
            let half = Math.floor(title.length / 2);
            if (title.substring(0, half).trim() === title.substring(half).trim()) title = title.substring(0, half).trim();
        }
        let cur = byLink[href];
        if (!cur) { cur = { name: "", cover: "", link: href, description: "", tag: "" }; byLink[href] = cur; items.push(cur); }
        if (title.length > cur.name.length) cur.name = title.substring(0, 140);
        if (cover && !cur.cover) cur.cover = absUrl(cover, pageUrl);
        if (!cur.description || !cur.tag) { let meta = cardMetaOf(a); if (!cur.description) cur.description = meta.description; if (!cur.tag) cur.tag = meta.tag; }
    });
    let out = [];
    for (let i = 0; i < items.length; i++) {
        if (items[i].name) {
            let item = { name: items[i].name, cover: items[i].cover, link: items[i].link };
            if (items[i].description) item.description = items[i].description;
            if (items[i].tag) item.tag = items[i].tag;
            if (IMAGE_REFERRER === "origin") item.referrerpolicy = "origin";
            if (IMAGE_REFERRER === "none") item.referrerpolicy = "no-referrer";
            out.push(item);
        }
    }
    return out;
}
function seriesKey(detailUrl) {
    let q = detailUrl.match(/[?&]content_id=(\d+)/);
    if (q) return q[1];
    let segs = pathOf(detailUrl).replace(/\/+$/, "").split("/");
    let seg = segs.pop();
    if (seg === "list" && segs.length > 0) seg = segs.pop();
    return seg.replace(/\.\d+$/, "").replace(/-0\.html$/, "").replace(/\.html$/, "");
}
function tocKeyMatch(path, key) {
    let keys = [key, key.replace(/-/g, "_")];
    let segs = path.split("/");
    for (let i = 0; i < segs.length; i++) {
        let seg = segs[i];
        if (!seg) continue;
        for (let j = 0; j < keys.length; j++) {
            let k = keys[j];
            if (seg === k) return true;
            if (seg.indexOf(k + "-chapter") === 0) return true;
            if (seg.indexOf(k + "-chuong") === 0) return true;
            if (seg.indexOf(k + ".") === 0 && seg.length > k.length + 1 && /\d/.test(seg.charAt(k.length + 1))) return true;
            if (seg.indexOf("Read1_" + k + "_") === 0 && /\d/.test(seg.charAt(k.length + 7))) return true;
        }
    }
    return false;
}
function chapNum(name, url) {
    let m = (name + " " + url).match(/(?:chapter|chuong|episode|ep\.?|ch\.?|c)[-_ ]?(\d+(?:\.\d+)?)/i);
    if (m) return parseFloat(m[1]);
    m = name.match(/(\d+(?:\.\d+)?)\s*$/);
    return m ? parseFloat(m[1]) : -1;
}
function sortToc(items) {
    let withNum = 0;
    for (let i = 0; i < items.length; i++) if (chapNum(items[i].name, items[i].url) >= 0) withNum++;
    if (items.length > 2 && withNum >= items.length * 0.7) {
        items.sort(function (a, b) { return chapNum(a.name, a.url) - chapNum(b.name, b.url); });
    }
    return items;
}
function parseToc(doc, detailUrl) {
    let items = [];
    let seen = {};
    let scope = doc;
    let inContainer = false;
    if (typeof TOC_CONTAINER !== "undefined" && TOC_CONTAINER) {
        let cont = doc.select(TOC_CONTAINER);
        if (cont.size() > 0) { scope = cont; inContainer = true; }
    }
    scope.select("a").forEach(function (a) {
        let raw = a.attr("href") || a.attr("data-href") || a.attr("data-permalink");
        if (!raw || /^(javascript:|#|mailto:)/i.test(raw)) return;
        let href = absUrl(raw, detailUrl);
        let path = pathOf(href);
        if (!CHAP_RE.test(path)) return;
        if (/\/(feed|comments|respond)\/?$/.test(path)) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!seen[href]) { seen[href] = { name: name, url: href, description: "", lock: false, pay: false }; items.push(seen[href]); }
        else if (name.length > seen[href].name.length) seen[href].name = name;
    });
    for (let i = 0; i < items.length; i++) {
        if (!items[i].name) items[i].name = pathOf(items[i].url).replace(/\/+$/, "").split("/").pop();
        items[i].name = items[i].name.substring(0, 110);
    }
    if (!inContainer) {
        let key = seriesKey(detailUrl);
        let filt = [];
        if (key) {
            for (let i = 0; i < items.length; i++) {
                if (tocKeyMatch(pathOf(items[i].url), key)) filt.push(items[i]);
            }
        }
        items = filt;
        let tn = detailUrl.match(/[?&]title_no=(\d+)/);
        if (tn) {
            let filt2 = [];
            for (let i = 0; i < items.length; i++) {
                let m = items[i].url.match(/[?&]title_no=(\d+)/);
                if (m && m[1] === tn[1]) filt2.push(items[i]);
            }
            if (filt2.length > 0) items = filt2;
        }
    }
    return sortToc(items);
}
function unpackPacked(html) {
    let m = html.match(/eval\(function \(?p, ?a, ?c, ?k, ?e, ?[dr]\) ?\{[\s\S]*?\}\('([\s\S]*?)', ?(\d+), ?(\d+), ?'([\s\S]*?)'\.split\('\|'\)/);
    if (!m) return "";
    let p = m[1];
    let a = parseInt(m[2]);
    let c = parseInt(m[3]);
    let words = m[4].split("|");
    function enc(n) {
        let chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (n < a) return chars.charAt(n);
        return enc(Math.floor(n / a)) + chars.charAt(n % a);
    }
    for (let i = c - 1; i >= 0; i--) {
        if (i < words.length && words[i]) {
            p = p.replace(new RegExp("\\b" + enc(i) + "\\b", "g"), words[i]);
        }
    }
    return p;
}
function dm5Images(html, pageUrl) {
    let cid = html.match(/var chapterid\s*=\s*(\d+)/);
    let cnt = html.match(/var imagecount\s*=\s*(\d+)/);
    let up = unpackPacked(html);
    let gm = up.match(/guidkey=([^;]+);/);
    if (!cid || !gm) return [];
    let parts = gm[1].match(/'([^']*)'/g) || [];
    let key = "";
    for (let i = 0; i < parts.length; i++) key += parts[i].replace(/'/g, "");
    let origin = BASE_URL;
    let response = fetch(origin + "/chapterfun.ashx?cid=" + cid[1] + "&page=1&key=" + key, { headers: { "Referer": pageUrl } });
    if (!response.ok) return [];
    let up2 = unpackPacked(response.text());
    let pix = up2.match(/var pix="([^"]+)"/);
    let vals = up2.match(/pvalue=\[([^\]]+)\]/);
    if (!pix || !vals) return [];
    let names = vals[1].match(/"([^"]+)"/g) || [];
    if (names.length === 0) return [];
    let baseImg = pix[1];
    if (baseImg.indexOf("//") === 0) baseImg = "https:" + baseImg;
    let first = names[0].replace(/"/g, "");
    let mm = first.match(/^(.*?)(\d+)(\.[a-z]+)(\?.*)?$/);
    let total = cnt ? parseInt(cnt[1]) : names.length;
    if (mm && total > names.length) {
        let width = mm[2].length;
        let start = parseInt(mm[2]);
        let query = mm[4] || "";
        let out = [];
        for (let i = 0; i < total; i++) {
            let num = String(start + i);
            while (num.length < width) num = "0" + num;
            out.push(baseImg + mm[1] + num + mm[3] + query);
        }
        return out;
    }
    let out2 = [];
    for (let i = 0; i < names.length; i++) out2.push(baseImg + names[i].replace(/"/g, ""));
    return out2;
}
function parseChapImages(doc, pageUrl) {
    let pageImgs=[]; let seenP={}; doc.select("img").forEach(function(img){let s=imgSrcOf(img); if(!s) return; let u=absUrl(s,pageUrl); if(/cdn\.kiryuu\.io\//i.test(u) && /\.(?:jpg|jpeg|png|webp)(?:\?|$)/i.test(u) && !seenP[u]){seenP[u]=true;pageImgs.push(u);}}); if(pageImgs.length>=3) return pageImgs;
    let out = [];
    if (/ganma|kanman|drakecomic/.test(BASE_URL)) {
        let t0 = doc.html().replace(/&amp;/g, "&").replace(/\u0026/g, "&").replace(/\\\//g, "/");
        let u0 = t0.match(/https?:\/\/[^"'\\ <>]+\.(?:jpg|jpeg|png|webp)(?:\?[^"'\\ <>]*)?/gi) || [];
        let r0 = t0.match(/\/(?:uploads|wp-content)\/[^"'\\ <>]+\.(?:jpg|jpeg|png|webp)(?:\?[^"'\\ <>]*)?/gi) || [];
        for (let i = 0; i < r0.length; i++) u0.push(BASE_URL + r0[i]);
        let seen0 = {}; let pageRaw = [];
        for (let i = 0; i < u0.length; i++) { let u = u0[i]; if (seen0[u]) continue; seen0[u] = true; if (/_pages_|hw-chapter|\/uploads\/series\/|WP-manga\/data/.test(u) && !/logo|icon|avatar|banner|cover|static|thumb|rectangle/i.test(u)) pageRaw.push(u); }
        if (pageRaw.length >= 3) return pageRaw;
    }
    let seen = {};
    function push(u) { if (u && !seen[u]) { seen[u] = true; out.push(u); } }
    let reading = doc.select(".reading-content img, .read-container img, #readerarea img, .chapter-content img, .viewer_img img");
    if (reading.size() >= 3) { reading.forEach(function (img) { push(absUrl(imgSrcOf(img), pageUrl)); }); if (out.length >= 3) return out; out = []; seen = {}; }
    let special = doc.select("img._images, img.content__img");
    if (special.size() >= 3) {
        special.forEach(function (img) { push(absUrl(imgSrcOf(img), pageUrl)); });
        return out;
    }
    doc.select("img").forEach(function (img) {
        let cls = img.attr("class");
        if (cls.indexOf("_thumbnail") !== -1) return;
        let w = parseInt(img.attr("width"));
        if (w && w < 200) return;
        let src = imgSrcOf(img);
        if (!src) return;
        let u = absUrl(src, pageUrl);
        if (/logo|icon|avatar|banner|\/ads|pixel|loading|detail-btn|emotion|win-cross|reader-win|last-btn|user-\d|noimage|facebook|yandex|close\.png|fav\.png|\/static\/|static\.|thumb_\d|cover\.jpg|ocover|fbshare|info-loader|400x400|login_dialog|images\/user|apple-touch|close-button|series-thumbnail|episode-thumbnail|thumbnail|cover-image|\/cover\/|pub\/site\/|images_rectangle|featured/i.test(u)) return;
        push(u);
    });
    if (out.length === 1) {
        let html0 = doc.html();
        let pageOpts = html0.match(/<option[^>]+value="[^"]*\/\d+\.html"/g) || [];
        let pages = pageOpts.length + 1;
        let mm = out[0].match(/^(.*?)(\d+)(\.(?:jpg|png|webp))$/);
        if (pages >= 4 && mm) {
            let width = mm[2].length;
            let start = parseInt(mm[2]);
            let gen = [];
            for (let i = 0; i < pages; i++) {
                let num = String(start + i);
                while (num.length < width) num = "0" + num;
                gen.push(mm[1] + num + mm[3]);
            }
            return gen;
        }
    }
    if (out.length < 3) {
        let dm = dm5Images(doc.html(), pageUrl);
        if (dm.length > out.length) return dm;
    }
    if (out.length < 3) {
        let text = doc.html().replace(/&quot;/g, '"').replace(/\\\//g, "/");
        text = text + " " + unpackPacked(text);
        let urls = text.match(/https?:\/\/[^"'\\ <>]+\.(?:jpg|jpeg|png|webp)(?:\?[^"'\\ <>]*)?/gi) || [];
        let rel = text.match(/\/(?:uploads|wp-content)\/[^"'\\ <>]+\.(?:jpg|jpeg|png|webp)(?:\?[^"'\\ <>]*)?/gi) || [];
        for (let i = 0; i < rel.length; i++) urls.push(BASE_URL + rel[i]);
        for (let i = 0; i < urls.length; i++) {
            let u = urls[i];
            if (/logo|icon|avatar|banner|cover|static|thumb/i.test(u)) continue;
            push(u);
        }
    }
    return out;
}
