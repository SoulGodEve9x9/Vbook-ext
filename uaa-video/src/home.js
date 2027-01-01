load('config.js');
function execute() {
    return Response.success([
        { title: "Mới nhất", input: "", script: "search.js" },
        { title: "H动漫", input: "cat:H动漫", script: "search.js" },
        { title: "日韩片", input: "cat:日韩片", script: "search.js" },
        { title: "国产片", input: "cat:国产片", script: "search.js" },
        { title: "欧美片", input: "cat:欧美片", script: "search.js" }
    ]);
}
