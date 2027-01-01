load('config.js');
function execute() {
    let response = fetch(BASE_URL + GENRE_PATH);
    if (!response.ok) return Response.success([{ title: "Tất cả", input: GENRE_PATH, script: "search.js" }]);
    let doc = response.html();
    let genres = [];
    let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href");
        let title = cleanText(a.text());
        if (!title || title.length > 60) return; /* genre junk filter */ if (/^(login|register|sign in|sign up|tags?|series|missing manga|genres?|adult|harem|mature|đề cử|tất cả|all|home|trang chủ)$/i.test(title)) return; if (/(login|register|signup|signin|missing)/i.test(href)) return;
        if (!/(genre|category|the-loai|tag|genres|classify|webtoon-genre|manga-genre|publication-genre)/i.test(href)) return;
        let input = pathOf(absUrl(href, BASE_URL));
        if (seen[input]) return;
        seen[input] = true;
        genres.push({ title: title, input: input, script: "search.js" });
    });
    if (genres.length === 0) genres.push({ title: "Tất cả", input: GENRE_PATH, script: "search.js" });
    return Response.success(genres);
}
