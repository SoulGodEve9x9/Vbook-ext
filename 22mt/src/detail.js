load('config.js');
function execute(url) {
    let response = fetch(normUrl(url));
    if (!response.ok) return Response.error('HTTP ' + response.status);
    let doc = response.html();
    let name = doc.select('meta[property="og:novel:book_name"]').attr('content');
    let author = doc.select('meta[property="og:novel:author"]').attr('content');
    let category = doc.select('meta[property="og:novel:category"]').attr('content');
    let cover = absUrl(doc.select('meta[property="og:image"]').attr('content'));
    let description = doc.select('meta[property="og:description"]').attr('content');
    if (!description) description = doc.select('#intro_pc').text();
    return Response.success({
        name: name,
        cover: cover,
        author: author,
        description: description,
        detail: 'Tác giả: ' + author + '<br>Thể loại: ' + category,
        host: BASE_URL
    });
}
