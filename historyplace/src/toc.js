load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    if (TOC_MODE !== "chapters") {
        return Response.success([{ name: TOC_NAME, url: url, description: "", lock: false, pay: false }]);
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    return Response.success(parseToc(doc, url));
}
