load('config.js');
function execute() {
    let tabs = [];
    SITE.tabs.forEach(function (t) {
        tabs.push({ title: t[0], input: t[1], script: "search.js" });
    });
    return Response.success(tabs);
}
