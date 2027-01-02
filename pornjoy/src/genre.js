load('config.js');
function execute() {
    try {
        var genres = parseGenres(getDoc(BASE_URL + GENRE_PAGE));
        if (genres.length >= 5) return Response.success(genres);
    } catch (error) {}
    return Response.success(HOME_TABS.map(function (t) {
        return {title: t[0], input: t[1], script: "search.js"};
    }));
}
