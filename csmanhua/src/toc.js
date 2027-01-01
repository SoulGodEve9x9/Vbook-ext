
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    return Response.success([{ name: "Toàn bộ", url: url, host: BASE_URL, lock: false, pay: false }]);
}
