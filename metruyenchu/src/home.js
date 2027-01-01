function execute() {
    return Response.success([
        { title: "Truyện Hot", input: "https://metruyenchu.com.vn/danh-sach/truyen-hot", script: "gen.js" },
        { title: "Truyện Full", input: "https://metruyenchu.com.vn/danh-sach/truyen-full", script: "gen.js" },
        { title: "Trang chủ", input: "https://metruyenchu.com.vn/", script: "gen.js" }
    ]);
}
