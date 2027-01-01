load('config.js');
function execute(url){
  var id=storyId(url); if(!id)return Response.error("URL truyện Dreame không hợp lệ");
  var r=apiFetch("/novel/getcatelog?nid="+id);
  if(!r.ok)return Response.error("HTTP "+r.status);
  var j=r.json(); if(!j.data||!j.data.pager)return Response.error("Dreame mục lục trống");
  var list=j.data.pager.chap_list||[]; var chapters=[]; var seen={};
  for(var i=0;i<list.length;i++){var c=list[i]; if(seen[c.id])continue; seen[c.id]=1;
    chapters.push({name:c.title||("Chapter "+(i+1)),url:BASE+"/story/"+id+"/"+c.id,
      description:c.vip?(hasAuth()?"VIP/coin (đọc nếu tài khoản đã mua)":"Khoá coin/VIP — đăng nhập + mua để đọc"):"Free",
      lock:!!c.vip,pay:!!c.vip});}
  return Response.success(chapters);
}
