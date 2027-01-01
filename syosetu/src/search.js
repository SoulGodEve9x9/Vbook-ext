load('config.js');
function execute(query, page) {
    query = query || ""; page = parseInt(page) || 1;
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = pageUrl(normalizeUrl(query), page);
    } else if (SEARCH_URL) {
        url = SEARCH_URL.split("{q}").join(encodeURIComponent(query)).split("{page}").join(String(page));
        url = absUrl(url);
    } else {
        // No real search endpoint: filter home + first tab listings by keyword.
        let pool = [], seenPool = {};
        let inputs = ["https://yomou.syosetu.com/search.php?word=&order=hyoka"];
        try { (FANQIE_TABS || []).slice(0, 2).forEach(function (t) { if (t.input && inputs.indexOf(t.input) === -1) inputs.push(t.input); }); } catch (e) {}
        for (let i = 0; i < inputs.length; i++) {
            let hr = fetch(normalizeUrl(inputs[i]));
            if (!hr.ok) continue;
            parseItems(hr.html()).forEach(function (it) { if (!seenPool[it.link]) { seenPool[it.link] = 1; pool.push(it); } });
        }
        return Response.success(auditEnrichDetailCovers(auditFilterSearch(pool, query, true)), "");
    }
    let response = fetch(url);
    if (!response.ok && query.indexOf("/") !== 0 && query.indexOf("http") !== 0) {
        let hr2 = fetch(normalizeUrl("https://yomou.syosetu.com/search.php?word=&order=hyoka"));
        if (hr2.ok) return Response.success(auditFilterSearch(parseItems(hr2.html()), query, true), "");
    }
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseItems(response.html());
    if (query.indexOf("/") !== 0 && query.indexOf("http") !== 0) items = auditFilterSearch(items, query, !SEARCH_URL);
    let next = (PAGE_STYLE !== "none" && items.length >= 5) ? String(page + 1) : "";
    return Response.success(auditEnrichDetailCovers(items), next);
}
