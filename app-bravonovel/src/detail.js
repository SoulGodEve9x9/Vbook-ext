load('config.js');
function execute(url){
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var doc=r.html();
  var title=cleanText(doc.select("h1").text())||cleanText(doc.select("title").text()).replace(/ Novel Read Online.*$/,"");
  var cover=doc.select("meta[property='og:image']").attr("content")||"";
  var desc=doc.select("meta[name='description']").attr("content")||"";
  return Response.success({name:title,author:"",cover:abs(cover),description:desc,detail:"",url:abs(url),type:"novel",format:"novel",ongoing:true,genres:[]});
}