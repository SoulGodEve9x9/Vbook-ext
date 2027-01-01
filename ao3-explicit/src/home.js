function execute() {
    return Response.success([
        { title: "Explicit mới", input: "/tags/Explicit/works?view_adult=true", script: "search.js" }
    ]);
}
