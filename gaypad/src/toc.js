
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    return Response.success([{ name: "Toàn văn", url: url, host: BASE_URL, lock: false, pay: false }]);
}
