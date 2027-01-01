load('config.js');
function execute(url) {
    return Response.success([{ title: "Server 1", data: normalizeUrl(url) }]);
}
