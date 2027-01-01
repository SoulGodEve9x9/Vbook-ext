load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    if (TOC_MODE !== "chapters") {
        return Response.success([{ name: TOC_NAME, url: url, description: "", lock: false, pay: false }]);
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let toc = parseToc(doc, url);
    if (toc.length > 1 && /^(开始阅读|开始讀|Read now)$/i.test(toc[0].name)) {
        let chResp = fetch(toc[0].url);
        if (chResp.ok) {
            let chDoc = chResp.html();
            let chName = cleanName(chDoc.select("h1").first().text()) || cleanName(chDoc.title());
            chName = chName.replace(/[_\-]\s*[^_\-]{2,30}$/, "");
            if (chName && chName.length < 80) toc[0].name = chName;
        }
    }
    return Response.success(toc);
}
