load('config.js');
function execute() {
    let response = fetch(BASE_URL + "/stories/bytag/");
    if (!response.ok) return Response.success([{ title: "Consensual", input: "/stories/bytag/consensual", script: "search.js" }]);
    let doc = response.html();
    let genres = []; let seen = {};
    doc.select("a[href]").forEach(function (a) {
        let href = a.attr("href") || "";
        let m = href.match(/\/stories\/bytag\/([a-z0-9][a-z0-9-]*)$/i);
        if (!m || m[1] === "sort-alpha") return;
        let title = cleanText(a.text()).replace(/\s+\d+\s+.*$/, "");
        if (!title || title.length > 50 || /^\d+$/.test(title)) return;
        if (FILTER_UNDERAGE && /underage/i.test(title + href)) return;
        let input = "/stories/bytag/" + m[1];
        if (seen[input]) return;
        seen[input] = true;
        genres.push({ title: title, input: input, script: "search.js" });
    });
    if (genres.length === 0) genres.push({ title: "Consensual", input: "/stories/bytag/consensual", script: "search.js" });
    return Response.success(genres.slice(0, 80));
}
