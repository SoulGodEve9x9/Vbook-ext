load('config.js');
function execute() {
    let c = apiGet("/service/v1/categories/live?size=20");
    let items = [];
    ((c && c.data) || []).forEach(function (v) {
        items.push({ title: v.categoryValue || v.categoryId, input: "cat:" + v.categoryId, script: "search.js" });
    });
    if (!items.length) items.push({ title: "Live phổ biến", input: "lives", script: "search.js" });
    return Response.success(items);
}
