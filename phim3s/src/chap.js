load('config.js');
function execute(url) {
    let m = String(url).match(/#wt=([^#]+)/);
    if (!m) return Response.error("Missing watch token");
    return Response.success([{ title: "Server 1", data: decodeURIComponent(m[1]) }]);
}
