function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/mangas/new", script: "search.js" },
        { title: "Thể loại", input: "/mangas/new", script: "search.js" }
    ]);
}
