function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, {"title":"Danh sách Manhwa 18+","input":"/danh-sach","script":"search.js"},{"title":"Trang chủ","input":"/","script":"search.js"}]);
}
