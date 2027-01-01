load('config.js');
function execute(url){
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html();
  var title=cleanText(doc.select("h1").text())||cleanText(doc.select("title").text()).replace(/ by .*$/,"").replace(/ \| Galatea$/,"");
  var cover=doc.select("meta[property='og:image']").attr("content")||"";
  var desc=doc.select("meta[name='description']").attr("content")||doc.select("meta[property='og:description']").attr("content")||"";
  return Response.success({name:title,author:"",cover:abs(cover),description:desc,
    detail:hasAuth()?"Đã cấu hình đăng nhập: mục lục hiện toàn bộ chương, chương subscription/points đọc được nếu tài khoản đã mở.":"Guest: chỉ chương free đầu. Dán Cookie tài khoản Galatea trong cấu hình để hiện toàn bộ mục lục.",
    url:abs(url),type:"novel",format:"novel",ongoing:true,genres:[]});
}
