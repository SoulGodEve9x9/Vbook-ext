load('config.js');
let CHAP_RE = /\/txt_[a-z]+\/[a-z]+\.html/;
let DETAIL_RE = /\/xiaoshuo\/[a-z]+\/$/;
function bookKey(url) {
    let m = url.match(/\/(?:xiaoshuo|txt)_?\/?([a-z]+)\//);
    return m ? m[1] : "";
}
function findTocUrl(doc) {
    let found = "";
    doc.select("a").forEach(function (a) {
        if (found) return;
        let t = cleanText(a.text()), href = a.attr("href");
        if (href && (t.indexOf("全部章节") !== -1 || t === "章节目录")) found = normalizeUrl(href);
    });
    return found;
}

function execute(url) {
    url = normalizeUrl(url);
    let key = bookKey(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let doc = response.html();
    if (DETAIL_RE.test(url)) {
        let tocUrl = findTocUrl(doc);
        if (tocUrl) { let r2 = fetchDoc(tocUrl); if (r2) { doc = r2.html(); if (!key) key = bookKey(tocUrl); } }
    }
    let chapters = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href || !CHAP_RE.test(href)) return;
        if (key && href.indexOf(key) === -1) return;
        let u = normalizeUrl(href); if (seen[u]) return;
        let name = cleanText(a.text()); if (!name || name === "开始阅读" || name === "全文阅读") return;
        seen[u] = 1;
        chapters.push({ name: name, url: u, host: BASE_URL, lock: false, pay: false });
    });
    if (!chapters.length) return Response.error("No chapters");
    function chapNum(n) { let m = n.match(/第(\d+)[章节节话]/); return m ? parseInt(m[1]) : -1; }
    if (chapters.length > 2 && chapNum(chapters[0].name) > chapNum(chapters[1].name) && chapNum(chapters[1].name) > 0) {
        let numbered = 0;
        chapters.forEach(function (c) { if (chapNum(c.name) > 0) numbered++; });
        if (numbered > chapters.length * 0.8) chapters.sort(function (a, b) { return chapNum(a.name) - chapNum(b.name); });
    }
    return Response.success(chapters);
}
