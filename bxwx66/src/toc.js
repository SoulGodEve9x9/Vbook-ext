load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let tocUrl = url;
    if (TOC_MODE === "list") tocUrl = url.replace(/\/$/, "") + "/list.html";
    else if (TOC_MODE === "xiaoshuo") tocUrl = url.replace(/\/$/, "") + "/xiaoshuo.html";
    else if (TOC_MODE === "piaotia") { let m = url.match(/\/bookinfo\/(\d+)\/(\d+)\.html/); if (m) tocUrl = BASE_URL + "/html/" + m[1] + "/" + m[2] + "/"; }
    else if (TOC_MODE === "byqg") { let m = url.match(/\/book\/([A-Za-z0-9]+)\.html/); if (m) tocUrl = BASE_URL + "/chapter/" + m[1] + ".html"; }
    else if (TOC_MODE === "17k") { let m = url.match(/\/book\/(\d+)\.html/); if (m) tocUrl = BASE_URL + "/list/" + m[1] + ".html"; }
    let doc = fetchDoc(tocUrl);
    if (!doc) return Response.error("Fetch failed");
    let map = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = absUrl(el.attr("href"), tocUrl);
        if (!CHAP_RE.test(pathOf(href))) return;
        let name = el.text().replace(/\s+/g, " ").trim();
        if (!name) return;
        if (map[href]) { let idx = order.indexOf(href); if (idx !== -1) order.splice(idx, 1); }
        map[href] = name; order.push(href);
    });
    // Ownership filter: keep only chapters whose path carries this book's
    // id/slug segment (from the detail URL), so related-book chapter links
    // on the same page cannot leak into the TOC.
    let generic = { "book": 1, "shu": 1, "go": 1, "xs": 1, "bqg": 1, "html": 1, "files": 1, "article": 1, "n": 1, "tongren": 1, "changgui": 1, "Book": 1, "bookinfo": 1, "chapter": 1, "list": 1, "index": 1, "read": 1 };
    let toks = [];
    pathOf(url).split("/").forEach(function (s) {
        let t = s.replace(/\.html$/, "");
        if (t.length >= 2 && !generic[t] && toks.indexOf(t) === -1) toks.push(t);
    });
    toks.sort(function (a, b) {
        let sa = (/^\d+$/.test(a) ? 100 : 0) + a.length;
        let sb = (/^\d+$/.test(b) ? 100 : 0) + b.length;
        return sb - sa;
    });
    function segMatch(seg, tok) { return seg === tok || seg.indexOf(tok + ",") === 0; }
    for (let i = 0; i < toks.length; i++) {
        let tok = toks[i];
        let matched = order.filter(function (href) {
            let ps = pathOf(href).split("/").filter(function (s) { return s.length > 0; });
            for (let j = 0; j < ps.length; j++) if (segMatch(ps[j], tok)) return true;
            return false;
        });
        if (matched.length >= 1) {
            let posCount = {}; let bestPos = -1; let bestCnt = 0;
            matched.forEach(function (href) {
                let ps = pathOf(href).split("/").filter(function (s) { return s.length > 0; });
                for (let j = 0; j < ps.length; j++) {
                    if (segMatch(ps[j], tok)) {
                        posCount[j] = (posCount[j] || 0) + 1;
                        if (posCount[j] > bestCnt) { bestCnt = posCount[j]; bestPos = j; }
                    }
                }
            });
            order = matched.filter(function (href) {
                let ps = pathOf(href).split("/").filter(function (s) { return s.length > 0; });
                return bestPos >= 0 && bestPos < ps.length && segMatch(ps[bestPos], tok);
            });
            break;
        }
    }
    let chapters = [];
    for (let i = 0; i < order.length; i++) chapters.push({ name: map[order[i]], url: order[i], description: "", lock: false, pay: false });
    return Response.success(chapters);
}
