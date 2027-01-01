load('config.js');
function execute(url){
  ensureLogin();
  var slug=(url||"").replace(/\/+$/,"").split("/").pop();
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var html=r.text(); var doc=Html.parse(html);
  var novel=findNovel(reactState(html),slug);
  var name=novel?(novel.title||novel.name||""):"";
  if(!name)name=cleanText(doc.select("h1").text())||cleanText(doc.select("title").text());
  var cover=doc.select("meta[property='og:image']").attr("content")||"";
  var desc=doc.select("meta[name='description']").attr("content")||"";
  return Response.success({name:name,author:"",cover:abs(cover),description:desc,detail:"",url:abs(url),type:"novel",format:"novel",ongoing:true,genres:[]});
}