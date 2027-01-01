function execute(url) {
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var content = doc.select(".vung-doc .truyen").html();
        if (!content) content = doc.select(".truyen").html();
        return Response.success(content);
    }
    return null;
}
