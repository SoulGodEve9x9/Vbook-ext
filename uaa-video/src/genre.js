load('config.js');
function execute() {
    let json = apiGet("/video/app/video/categories");
    let items = [{ title: "Tất cả", input: "", script: "search.js" }];
    if (json && json.model) {
        json.model.forEach(function (cat) {
            if (cat && cat.name) items.push({ title: cat.name, input: "cat:" + cat.name, script: "search.js" });
        });
    }
    return Response.success(items);
}
