load('config.js');
function execute() {
    let j = apiGet("https://service-vod.clusters.pluto.tv", "/v4/vod/categories?offset=0&limit=20");
    let cats = j && j.categories ? j.categories : [];
    let items = [];
    cats.forEach(function (c) { items.push({ title: c.name, input: c._id, script: "search.js" }); });
    if (!items.length) items.push({ title: "Top Titles", input: "6018833064d99100075a1e8a", script: "search.js" });
    return Response.success(items);
}
