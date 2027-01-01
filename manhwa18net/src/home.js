function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/manga-list", script: "search.js" },
        { title: "Uncensored", input: "/genre/uncensored", script: "search.js" }
    ]);
}
