load('config.js');
function execute(url) {
    let b = bookById(bookId(url));
    if (!b) return Response.error("Không tải được chi tiết");
    let authors = [];
    let aa = b.authors || [];
    for (let i = 0; i < aa.length; i++) authors.push(((aa[i].first_name || "") + " " + (aa[i].last_name || "")).trim());
    return Response.success({
        name: b.title, author: authors.join(", "),
        description: stripTags(b.description || ""),
        url: BASE_URL + "/audiobook/" + b.id, type: "audio", format: "album", ongoing: false
    });
}
