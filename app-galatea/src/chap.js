load('config.js');
function execute(url){
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  if((r.url||"").indexOf("/p/login")!==-1)
    return Response.error("Galatea yêu cầu đăng nhập để đọc chương này: hãy đăng nhập tài khoản chính chủ tại galatea.com/en/p/login, dán Cookie vào cấu hình extension, và mở khoá chương bằng subscription/points trước.");
  var html=r.text();
  var title=cleanText(Html.parse(html).select("h1").text());
  var parts=[]; var re=/\\"text\\":\\"((?:[^\\]|\\.){20,}?)\\"/g; var m;
  while((m=re.exec(html))!==null){
    var t=m[1];
    try{t=JSON.parse('"'+t.replace(/"/g,'\\"')+'"');}catch(e){t=t.replace(/\\"/g,'"').replace(/\\n/g," ");}
    t=cleanText(t); if(t)parts.push("<p>"+escHtml(t)+"</p>");
  }
  var content=parts.join("");
  if(cleanText(content.replace(/<[^>]+>/g,"")).length<500){
    // Fallback: đoạn văn SSR thường.
    var doc=Html.parse(html); var ps=[];
    doc.select("p").forEach(function(p){var t=cleanText(p.text());if(t.length>40)ps.push("<p>"+escHtml(t)+"</p>");});
    if(cleanText(ps.join("").replace(/<[^>]+>/g,"")).length>cleanText(content.replace(/<[^>]+>/g,"")).length)content=ps.join("");
  }
  if(cleanText(content.replace(/<[^>]+>/g,"")).length<500){
    if(!hasAuth())return Response.error("Chương khoá subscription/points trên Galatea: hãy đăng nhập tài khoản chính chủ tại galatea.com/en/p/login, dán Cookie vào cấu hình extension và mở khoá chương trước.");
    return Response.error("Chương khoá subscription/points trên Galatea: tài khoản chưa mở khoá chương này hoặc Cookie đã hết hạn. Hãy mở bằng subscription/points trên Galatea, hoặc dán lại Cookie mới.");
  }
  return Response.success(content,title);
}
