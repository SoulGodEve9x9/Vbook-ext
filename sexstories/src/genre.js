load('config.js');
function execute() {
    let response = fetch(BASE_URL + GENRE_PATH);
    if (!response.ok) return Response.success([{ title: "Tất cả", input: GENRE_PATH, script: "search.js" }]);
    let doc = response.html();
    let genres = []; let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href");
        let title = cleanText(a.text());
        if (!title || title.length > 50) return;
        if (!/(genre|category|tag|tags|themes|genres|cat=|categorylist)/i.test(href)) return;
        if (FILTER_UNDERAGE && /underage/i.test(title + href)) return;
        let input = absUrl(href, BASE_URL);
        input = input.replace(BASE_URL, "");
        let mm = input.match(/^\/(genres|themes)\/(\d+)\//);
        if (mm) input = "/" + mm[1] + "/" + mm[2] + "/";
        if (seen[input]) return;
        seen[input] = true;
        genres.push({ title: title, input: input, script: "search.js" });
    });
    if (genres.length === 0) genres.push({ title: "Tất cả", input: GENRE_PATH, script: "search.js" });
    return Response.success(genres.slice(0, 80));
}
