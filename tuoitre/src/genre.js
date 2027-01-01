load('config.js');
function execute() {
    let out = [{ title: "Mới nhất", input: HOME_FEED, script: "search.js" }];
    for (let i = 0; i < GENRES.length; i++) out.push({ title: GENRES[i].title, input: GENRES[i].input, script: "search.js" });
    return Response.success(out);
}
