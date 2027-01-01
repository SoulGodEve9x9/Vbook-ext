load('config.js');
let CHAP_RE = /\/book\/\d+\/\d+\.html/;
function findTocUrl(doc) {
    let found = "";
    doc.select("a").forEach(function (a) { if (found) return; let t = cleanText(a.text()); if (t === "章节目录" && a.attr("href")) found = normalizeUrl(a.attr("href")); });
    return found;
}
function tocPages(doc, tocUrl) {
    let pages = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href) return;
        let u = normalizeUrl(href);
        if (/\/book\/\d+\/(ml\d+|\d+)\.html$/.test(u) && !seen[u]) { seen[u] = 1; pages.push(u); }
    });
    pages.sort(function (a, b) { let na = parseInt((a.match(/(?:ml)?(\d+)\.html$/) || [])[1] || "0"); let nb = parseInt((b.match(/(?:ml)?(\d+)\.html$/) || [])[1] || "0"); return na - nb; });
    if (!pages.length && tocUrl) pages = [tocUrl];
    return pages;
}

function execute(url) {
    url = normalizeUrl(url);
    let bid = (url.match(/\/book\/(\d+)[\/_]/) || [])[1] || "";
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let doc = response.html();
    if (/\/book\/\d+\/$/.test(url)) {
        let tocUrl = findTocUrl(doc);
        if (tocUrl) { let r2 = fetchDoc(tocUrl); if (r2) doc = r2.html(); }
    }
    let chapters = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href");
        if (!href) { let oc = a.attr("onclick"); let om = oc ? oc.match(/\((\d+)\)/) : null; if (om && bid) href = "/book/" + bid + "/" + om[1] + ".html"; }
        if (!href || !CHAP_RE.test(href)) return;
        if (bid && href.indexOf(bid) === -1) return;
        let u = normalizeUrl(href); if (seen[u]) return;
        let name = cleanText(a.text()); if (!name || name === "开始阅读" || name === "立即阅读") return;
        seen[u] = 1;
        chapters.push({ name: name, url: u, host: BASE_URL, lock: false, pay: false });
    });
    if (!chapters.length) return Response.error("No chapters");
    function chapNum(n) { let m = n.match(/第(\d+)[章节节话]/); return m ? parseInt(m[1]) : -1; }
    if (chapters.length > 2) {
        let numbered = 0, minIdx = -1, minNum = 999999;
        chapters.forEach(function (c, i) { let n = chapNum(c.name); if (n > 0) { numbered++; if (n < minNum) { minNum = n; minIdx = i; } } });
        if (numbered > chapters.length * 0.7 && minIdx > 0) {
            let head = chapters.slice(0, minIdx), tail = chapters.slice(minIdx);
            let maxTail = 0; tail.forEach(function (c) { if (chapNum(c.name) > maxTail) maxTail = chapNum(c.name); });
            chapters = tail.concat(head.filter(function (c) { return chapNum(c.name) > maxTail; }));
        }
    }
    return Response.success(chapters);
}
