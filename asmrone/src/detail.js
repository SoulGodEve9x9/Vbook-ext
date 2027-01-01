load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let id = workId(url);
    let response = fetch(API + "/work/" + id, { headers: { "Referer": BASE_URL + "/" } });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let w = response.json();
    let genres = [];
    let tags = w.tags || [];
    for (let i = 0; i < tags.length && i < 20; i++) {
        let t = tags[i].i18n && tags[i].i18n["en-us"] ? tags[i].i18n["en-us"].name : tags[i].name;
        if (t) genres.push({ title: t, input: t, script: "search.js" });
    }
    return Response.success({
        name: w.title, author: w.name || "", cover: coverOf(w),
        description: w.name || "", detail: w.name || "", url: url,
        type: "audio", format: "album", ongoing: false, genres: genres
    });
}
