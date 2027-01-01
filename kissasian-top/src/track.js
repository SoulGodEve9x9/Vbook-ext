load('config.js');
function execute(data) {
    // Stream API needs a browser-generated kkey; embed the official watch page.
    return Response.success({ type: "webview", data: JSON.stringify({ data: data, embed: data }), host: BASE_URL });
}
