load('config.js');
function execute() {
    return Response.success(GENRE_TABS.map(function (t) {
        return { title: t.title, input: t.input, script: "search.js" };
    }));
}
