load('config.js');
function execute() {
    let tabs = [{ title: "\u9996\u9875", input: "/", script: "search.js" }];
    for (let i = 0; i < GENRES.length; i++) tabs.push({ title: GENRES[i].title, input: GENRES[i].input, script: "search.js" });
    return Response.success(tabs);
}
