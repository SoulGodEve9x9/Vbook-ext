load('config.js');

function execute(url) {
    var base = url.replace(/[?#].*$/, "").replace(/\/+$/, "") + "/";
    try {
        var doc = getDoc(base);
        var chapters = chapterLinks(doc, base);
        if (chapters.length) {
            chapters.reverse();
            return Response.success(chapters);
        }
    } catch (error) {}
    // Truyện một tệp: chính URL là chương duy nhất
    var slug = url.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop();
    return Response.success([{name: humanize(slug), url: url.replace(/\/+$/, "")}]);
}
