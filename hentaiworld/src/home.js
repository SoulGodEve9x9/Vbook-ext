function execute() {
    return Response.success([
        { title: "Thịnh hành", input: "/trending", script: "search.js" },
        { title: "Mới nhất", input: "/", script: "search.js" }
    ]);
}
