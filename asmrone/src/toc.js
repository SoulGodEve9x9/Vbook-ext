load('config.js');
function collect(nodes, out) {
    for (let i = 0; i < nodes.length; i++) {
        let n = nodes[i];
        if (n.children) collect(n.children, out);
        else if (n.type === "audio" && n.mediaStreamUrl) {
            out.push({ name: n.title, url: n.mediaStreamUrl, description: "", lock: false, pay: false });
        }
    }
}
function execute(url) {
    url = normalizeUrl(url);
    let id = workId(url);
    let response = fetch(API + "/tracks/" + id, { headers: { "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let out = [];
    collect(response.json(), out);
    if (out.length === 0) return Response.error("No audio tracks");
    return Response.success(out);
}
