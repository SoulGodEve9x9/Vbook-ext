load('config.js');
function epNumber(s) {
    let m = String(s).match(/(?:tap|episode|ep)[-\/ ]?(\d+)/i);
    if (m) return parseInt(m[1]);
    m = String(s).match(/\/(\d+)\/?$/);
    return m ? parseInt(m[1]) : 0;
}
function decodeSafe(s) {
    try { return decodeURIComponent(String(s)); } catch (e) { return String(s); }
}
// Series key of an episode path: last segment after stripping the episode
// suffix, e.g. /xem-phim/detective-conan-20962/tap-1 -> detective-conan-20962,
// /black-clover-season-2-episode-1-subbed -> black-clover-season-2,
// /phim/cam-tu/tap-1-155721.html -> cam-tu, /xem-phim/f194127-<slug>-tap-01.html -> <slug>.
// Matching this key exactly (instead of a substring search for the detail
// slug with its trailing -<number> stripped) keeps episodes of related
// titles that merely share a prefix (sequels, other seasons/years, e.g.
// black-clover-season-1 or cam-tu-2) out of the TOC.
function seriesKey(path) {
    let p = decodeSafe(path).replace(/\/+$/, "").replace(/\.html$/, "");
    p = p.replace(/\/(?:vietsub|thuyet-minh)\/tap-\d+$/, "");
    p = p.replace(/\/tap-\d+\/[^\/]+$/, "");
    p = p.replace(/\/(?:episode|tap)-[^\/]+$/, "");
    p = p.replace(/\/k-[^\/]+$/, "");
    p = p.replace(/-(?:episode|tap)-\d+[^\/]*$/, "");
    p = p.replace(/\/\d+$/, "");
    let seg = p.split("/").pop() || "";
    return seg.replace(/^f\d+-/, "");
}
function collectEpisodes(doc, fullSeg, slugSeg, seen, forceEpName) {
    let groups = {};
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href");
        if (!href) return;
        let link = absUrl(href);
        let path = pathOf(link);
        if (!EP_RE.test(path) || seen[link]) return;
        let key = seriesKey(path);
        if (key !== fullSeg && key !== slugSeg) return;
        seen[link] = true;
        if (!groups[key]) groups[key] = [];
        let name = forceEpName ? "" : (cleanText(el.text()) || cleanText(el.attr("title")) || cleanText(el.attr("aria-label")));
        let n = epNumber(path);
        if (!name || /^(xem phim|watch|play)$/i.test(name)) name = n ? ("Tập " + n) : "Full";
        if (/^\d+$/.test(name)) name = "Tập " + name;
        groups[key].push({ name: name, url: link, _n: n });
    });
    // Prefer the exact detail segment (keeps year/id, e.g.
    // detective-conan-20962, black-clover-season-2); only fall back to the
    // number-stripped segment when episode URLs drop that suffix
    // (e.g. detail cam-tu-14475 -> episodes under cam-tu).
    if (groups[fullSeg] && groups[fullSeg].length) return groups[fullSeg];
    if (groups[slugSeg] && groups[slugSeg].length) return groups[slugSeg];
    return [];
}
function execute(url) {
    url = normalizeUrl(url);
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Cannot load toc");
    let seen = {};
    let detailPath = pathOf(url).replace(/\/+$/, "");
    let fullSeg = decodeSafe(detailPath.split("/").pop() || "").replace(/\.html$/, "").replace(/^f\d+-/, "");
    let slugSeg = fullSeg.replace(/-\d+$/, "");
    let items = collectEpisodes(doc, fullSeg, slugSeg, seen);
    if (items.length === 0) {
        // detail page may only link to a watch page that lists episodes;
        // the watch segment must be this title exactly, not a prefix match
        let watchLink = "";
        doc.select("a[href]").forEach(function (el) {
            let href = el.attr("href") || "";
            if (watchLink || href.indexOf("/xem-phim/") === -1) return;
            let seg = decodeSafe(pathOf(absUrl(href)).split("/").pop() || "").replace(/\.html$/, "").replace(/^f\d+-/, "");
            if (seg === fullSeg || seg === slugSeg) watchLink = absUrl(href);
        });
        if (watchLink) {
            let wdoc = fetchDoc(watchLink);
            if (wdoc) items = collectEpisodes(wdoc, fullSeg, slugSeg, seen, true);
        }
    }
    if (items.length === 0) items.push({ name: "Full", url: url, _n: 0 });
    // Two source lines repeat the same episode (tap-tap-01 vs tap-1, plus a
    // "Tập mới" button): keep one entry per episode number, preferring the
    // plain tap-<n> URL over tap-tap-<n>.
    let byNum = {};
    let deduped = [];
    items.forEach(function (item) {
        if (!item._n) { deduped.push(item); return; }
        let prev = byNum[item._n];
        if (!prev) { byNum[item._n] = item; deduped.push(item); return; }
        if (/tap-tap-/.test(prev.url) && !/tap-tap-/.test(item.url)) {
            deduped[deduped.indexOf(prev)] = item;
            byNum[item._n] = item;
        }
    });
    items = deduped;
    items.forEach(function (item) {
        if (item._n) item.name = "Tập " + item._n;
    });
    let allNum = true;
    for (let i = 0; i < items.length; i++) if (!items[i]._n) allNum = false;
    if (allNum && items.length > 1) items.sort(function (a, b) { return a._n - b._n; });
    for (let i = 0; i < items.length; i++) delete items[i]._n;
    return Response.success(items);
}
