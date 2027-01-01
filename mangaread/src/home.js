function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/manga/?m_orderby=views", script: "search.js" },
        { title: "Thể loại", input: "/genres/manga/", script: "search.js" }
    ]);
}
