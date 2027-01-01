load('config.js');
// Site search API: /?c=book&a=search.json&callback=search&keywords=..&b=..
// where b is the site's own obfuscation of encodeURI(keywords)
// (see /search.html inline script). Response: search({"content":"<html>"})
function qbObfuscate(str) {
    let staticchars = "PXhw7UT1B0a9kQDKZsjIASmOezxYG4CHo5Jyfg2b8FLpEvRr3WtVnlqMidu6cN";
    let out = "";
    for (let i = 0; i < str.length; i++) {
        let num0 = staticchars.indexOf(str[i]);
        let code = num0 === -1 ? str[i] : staticchars[(num0 + 3) % 62];
        let num1 = 0;
        let num2 = 1;
        out += staticchars[num1] + code + staticchars[num2];
    }
    return out;
}
function execute(query, page) {
    query = query || ""; page = page || "1";
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        let url = pageUrl(normalizeUrl(query), page);
        let doc = fetchDoc(url);
        if (!doc) return Response.error("Fetch failed: " + url);
        let items = parseItems(doc, url);
        let next = "";
        if (items.length > 0 && PAGE_MODE !== "none" && (hasNext(doc, page) || items.length >= 20)) next = String(parseInt(page) + 1);
        return Response.success(items, next);
    }
    let kw = encodeURI(query);
    let url = BASE_URL + "/?c=book&a=search.json&callback=search&keywords=" + kw + "&b=" + encodeURI(qbObfuscate(kw));
    let response = fetch(url, { headers: { "Referer": BASE_URL + "/search.html" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let text = response.text();
    let m = text.match(/\{[\s\S]*\}/);
    if (!m) return Response.success([], "");
    let data = null;
    try { data = JSON.parse(m[0]); } catch (e) { return Response.success([], ""); }
    let doc = Html.parse(data.content || "");
    let items = auditFilterSearch(parseItems(doc, BASE_URL + "/"), query, false);
    return Response.success(items, "");
}
