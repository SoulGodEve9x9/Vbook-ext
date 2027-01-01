function execute() {
    return Response.success([
        { title: "Live phổ biến", input: "lives", script: "search.js" },
        { title: "Talk", input: "cat:talk", script: "search.js" }
    ]);
}
