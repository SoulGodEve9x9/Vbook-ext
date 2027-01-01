function execute() {
    return Response.success([
        { title: "Theo tên A", input: "/Titles/A.html", script: "search.js" },
        { title: "Mới nhất", input: "/WhatsNew.html", script: "search.js" }
    ]);
}
