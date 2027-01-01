load('config.js');
function execute(url) {
    let b = bookById(bookId(url));
    if (!b || !b.sections) return Response.error("Không có mục lục");
    let tracks = [];
    for (let i = 0; i < b.sections.length; i++) {
        let s = b.sections[i];
        if (s.listen_url) tracks.push({ name: s.title || ("Section " + (i + 1)), url: s.listen_url });
    }
    return Response.success(tracks);
}
