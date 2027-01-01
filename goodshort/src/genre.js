load('config.js');
function execute() {
    let genres = [];
    (SITE.genres || SITE.tabs || []).forEach(function (t) { genres.push({ title: t[0], input: t[1], script: "search.js" }); });
    return Response.success(genres);
}
