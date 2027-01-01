load('config.js');
function execute() {
    let tabs = [{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }];
    SITE.tabs.forEach(function (t) {
        tabs.push({ title: t[0], input: t[1], script: "search.js" });
    });
    return Response.success(tabs);
}
