load('config.js');
function execute(url){
  var ids=idsOf(url);
  if(ids.length){
    var j=apiPost("/hwyc/book/detail",{bookId:parseInt(ids[0],10)});
    var b=j&&j.data&&j.data.book;
    if(b&&b.bookName){
      var detail=[];
      if(b.genreNames&&b.genreNames.length)detail.push("Thể loại: "+b.genreNames.join(", "));
      if(b.chapterCount)detail.push("Số chương: "+b.chapterCount);
      if(b.ratings)detail.push("Điểm: "+b.ratings);
      detail.push(hasAuth()&&!AUTH_BROKEN?"Đã gắn tài khoản Buenovela: mục lục hiện cả chương coin (chương chưa mở cần tự mở trên web/app, extension không tự trừ coin).":"Guest: chỉ đọc chương free. Điền email/mật khẩu hoặc Cookie TOKEN trong cấu hình để đọc chương đã mua.");
      return Response.success({name:cleanText(b.bookName),author:b.pseudonym||"",cover:abs(b.cover||""),description:b.introduction||"",detail:detail.join("<br>"),url:abs(url),type:"novel",format:"novel",ongoing:b.writeStatus!=="COMPLETE",genres:[]});
    }
  }
  var r=fetch(abs(url),{headers:authHeaders()}); if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html();
  var title=cleanText(doc.select("h1").text())||cleanText(doc.select("title").text()).replace(/ de .*$/,"");
  var cover=doc.select("meta[property='og:image']").attr("content")||"";
  var desc=doc.select("meta[name='description']").attr("content")||"";
  return Response.success({name:title,author:"",cover:abs(cover),description:desc,detail:"",url:abs(url),type:"novel",format:"novel",ongoing:true,genres:[]});
}
