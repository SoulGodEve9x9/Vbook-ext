function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/home", script: "search.js" },
        { title: "Thể loại", input: "/genres/action", script: "search.js" }
    ]);
}
