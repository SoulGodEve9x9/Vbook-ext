load('config.js');
function execute(url){
  var r=fetch(abs(url),{headers:authHeaders()});
  if(r.ok){
    var pp=pageProps(r.text());
    var b=pp&&pp.bookDetail;
    if(b&&b.book_name){
      var detail=[];
      if(b.label&&b.label.length)detail.push("Thể loại: "+b.label.join(", "));
      if(b.chapters)detail.push("Số chương: "+b.chapters);
      if(b.avg_score)detail.push("Điểm: "+b.avg_score);
      detail.push(hasAuth()?"Đã gắn tài khoản Hinovel: mục lục hiện cả chương coin (chương chưa mở cần tự mở trên web/app, extension không tự trừ coin).":"Guest: chỉ đọc chương free. Đăng nhập Google/Facebook ở trang support_url rồi dán Cookie access_token trong cấu hình để đọc chương đã mua.");
      return Response.success({name:b.book_name,author:b.writer||"",cover:abs(b.book_cover||""),description:b.book_desc||"",detail:detail.join("<br>"),url:abs(url),type:"novel",format:"novel",ongoing:b.update_status!==2,genres:[]});
    }
  }
  if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html();
  var title=cleanText(doc.select("title").text()).split(" - ")[0];
  var cover=doc.select("meta[property='og:image']").attr("content")||"";
  var desc=doc.select("meta[name='description']").attr("content")||"";
  return Response.success({name:title,author:"",cover:abs(cover),description:desc,detail:"",url:abs(url),type:"novel",format:"novel",ongoing:true,genres:[]});
}
