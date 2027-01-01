load('config.js');
function execute() {
    return Response.success([
        { title: "Xếp hạng", script: "genre.js", input: "ranking" },
        { title: "Mới cập nhật", script: "genre.js", input: "recent" },
        { title: "Romance", script: "genre.js", input: "genre/1" }
    ]);
}
