load('config.js');
function execute(url){
  var id=storyId(url); if(!id)return Response.error("URL truyện Dreame không hợp lệ");
  var r=apiFetch("/novel/detail?nid="+id); if(!r.ok)return Response.error("HTTP "+r.status);
  var j=r.json(); if(!j.data||!j.data.novel)return Response.error("Dreame detail trống");
  var n=j.data.novel;
  return Response.success({name:n.name||"",author:n.author_name||"",cover:n.cover_url||n.s_cover_url||"",description:n.descr||"",detail:"Chapters: "+(n.chapter_num||"")+(hasAuth()?" | Đã cấu hình đăng nhập":" | Guest: chỉ chương free"),url:BASE+"/story/"+id,type:"novel",format:"novel",ongoing:true,genres:[]});
}
