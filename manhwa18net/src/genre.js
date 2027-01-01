load('config.js');
function execute() {
    return Response.success([
        { title: "Tất cả", input: "/manga-list", script: "search.js" },
        { title: "Uncensored", input: "/genre/uncensored", script: "search.js" }
    ]);
}
