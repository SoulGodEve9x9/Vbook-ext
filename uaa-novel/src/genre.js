load('config.js');
function execute() {
    let res = apiGet("/novel/app/novel/categories");
    let tabs = [{ title: "Bảng xếp hạng", input: "rank", script: "search.js" }];
    if (res && res.json.model) {
        res.json.model.forEach(function (c) {
            if (c && c.name) tabs.push({ title: c.name, input: "cat:" + c.name, script: "search.js" });
        });
    }
    return Response.success(tabs);
}
