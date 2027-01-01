function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/manga/?m_orderby=views", script: "search.js" },
        { title: "Thể loại", input: "/genres/manga/", script: "search.js" }
    ]);
}
