function execute() {
    var genres = [
        ["Ngôn Tình", "ngon-tinh"], ["Tiên Hiệp", "tien-hiep"], ["Kiếm Hiệp", "kiem-hiep"],
        ["Đam Mỹ", "dam-my"], ["Light Novel", "light-novel"], ["Huyền Huyễn", "huyen-huyen"], ["Đô Thị", "do-thi"]
    ];
    var data = [];
    for (var i = 0; i < genres.length; i++) {
        data.push({ title: genres[i][0], input: "https://metruyenchu.com.vn/the-loai/" + genres[i][1], script: "gen.js" });
    }
    return Response.success(data);
}
