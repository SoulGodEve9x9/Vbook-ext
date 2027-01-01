function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/", script: "search.js" },
        { title: "Manhwa", input: "/genre/manhwa", script: "search.js" }
    ]);
}
