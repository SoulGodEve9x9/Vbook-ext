load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    
    let m = url.match(/\/ebooks\/(\d+)/);
    if (!m) return Response.error("book id not found");
    return Response.success([{ name: "Read online", url: "https://www.gutenberg.org/files/" + m[1] + "/" + m[1] + "-h/" + m[1] + "-h.htm", description: "", lock: false, pay: false }]);
}
