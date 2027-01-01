// The checker reports suspicions, not corrections to facts. Its only
// persistent output is a bounded set of counts and row numbers.
function mfDigits(s) {
    return s.replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248);});
}
function mfDecimal(s) {
    if(/^\d{1,3}([.,]\d{3})+$/.test(s) && !/^0[.,]/.test(s))return s.replace(/[.,]/g,"");
    return s.replace(/,/g,".");
}
function mfZhValue(s) {
    var digits={"零":0,"〇":0,"一":1,"二":2,"两":2,"兩":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9};
    var units={"十":10,"百":100,"千":1000,"万":10000,"萬":10000,"亿":100000000,"億":100000000};
    var group=0,total=0,n=0;
    for(var i=0;i<s.length;i++) {
        var ch=s.charAt(i),u=units[ch];
        if(!u)n=n*10+digits[ch];
        else if(u<10000) {group+=(n||1)*u;n=0;}
        else {total+=(group+n||1)*u;group=n=0;}
    }
    return String(total+group+n);
}
function mfExpectedValues(source) {
    var s=mfDigits(source), nums=[];
    // Fractions first: 三分之一 is read "một phần ba" (numerator, then
    // denominator), 百分之三 is "ba phần trăm". Emit in Vietnamese order.
    var re=/([零〇一二两兩三四五六七八九十百千万萬亿億]{1,16}|\d+)分之([零〇一二两兩三四五六七八九十百千万萬亿億]{1,16}|\d+)|\d+(?:[.,]\d+)*|[零〇一二两兩三四五六七八九十百千万萬亿億]{1,16}/g,m;
    while((m=re.exec(s))) {
        if(m[1]!==undefined) {
            nums.push(/^\d+$/.test(m[2])?m[2]:mfZhValue(m[2]));
            nums.push(/^\d+$/.test(m[1])?m[1]:mfZhValue(m[1]));
            continue;
        }
        var token=m[0],left=s.charAt(m.index-1),right=s.charAt(re.lastIndex);
        if(/^\d/.test(token)) {
            var val=mfDecimal(token);
            if(/[万萬亿億]/.test(right) && val.length<8) {
                val=String(Number(val)*(/[万萬]/.test(right)?10000:100000000));
                re.lastIndex++;
            }
            nums.push(val);continue;
        }
        // Restrict Han numerals to ordinals and measured quantities. A name
        // or the common 一 + verb construction is not a reliable quantity.
        // v24: wider measure words (一万灵石, 三百灵石, 一块玉, 两柄剑...)
        // plus 三大势力-style "number + 大/小 + noun" collectives.
        if(left!=="第" && !/[人名位个個只匹本件枚天日年岁歲时時分秒步里斤两兩层層阶階丈米次招颗顆章回万萬元点點道座把灵靈块塊柄株朵滴缕縷丝絲寸尺斗升石担擔贯貫文尊具副套批群队隊军軍师師旅营營连連排班组組伙帮幫派门門户戶家口头頭尾条條根支股份成倍重段节節课課局场場幕遍趟轮輪番阵陣息刻旬载載世代纪紀半双雙对對双]/.test(right) &&
            !/^(?:大|小)(?:势力|勢力|门派|門派|家族|宗门|宗門|帝国|帝國|王朝|世界|陆|陸|洲|城|殿|宫|宮|院|楼|樓|阵|陣|战|戰|劫|难|難|喜|惊|驚)/.test(s.slice(re.lastIndex)))continue;
        if(token==="一" && left!=="第")continue;
        if(token.length>1 && /[两兩]$/.test(token))token=token.slice(0,-1);
        nums.push(mfZhValue(token));
    }
    return nums;
}
var mfViDigit={"không":0,"một":1,"mốt":1,"hai":2,"ba":3,"bốn":4,"tư":4,"năm":5,"lăm":5,"sáu":6,"bảy":7,"bẩy":7,"tám":8,"chín":9};
var mfViScale={"nghìn":1000,"ngàn":1000,"vạn":10000,"triệu":1000000,"tỷ":1000000000,"tỉ":1000000000};
function mfViValues(input) {
    var parts=mfDigits(input).toLowerCase().match(/\d+(?:[.,]\d+)*|[a-zà-öø-ÿăđĩũơưạ-ỹ]+|[,;.!?]/g)||[];
    var out=[],total=0,group=0,n=null,active=false;
    function flush() {
        if(active)out.push(String(total+group+(n||0)));
        n=null;total=group=0;active=false;
    }
    for(var i=0;i<parts.length;i++) {
        var w=parts[i], digit=mfViDigit[w],scale=mfViScale[w];
        if(/^\d/.test(w)){
            flush();var d=mfDecimal(w);
            if(typeof mfViScale[parts[i+1]]==="number")d=String(Number(d)*mfViScale[parts[++i]]);
            out.push(d);
        }else if(w==="không" && !active &&
            !/^(?:trăm|mươi|mười|nghìn|ngàn|vạn|triệu|tỷ|tỉ)$/.test(parts[i+1]||"")) {
            // Negation "không", not the digit zero. Only a following
            // scale word (không trăm...) or an open number makes it zero.
            continue;
        }else if(typeof digit==="number") {
            if(n!==null)flush();
            n=digit;active=true;
        }else if(w==="mười" || w==="mươi" || w==="trăm") {
            // n===0 is explicit ("không trăm" = 0 hundreds); only a
            // missing digit implies one ("trăm" alone = một trăm).
            group+=(n===null?1:n)*(w==="trăm"?100:10);n=null;active=true;
        }else if(active && typeof scale==="number") {
            total+=(group+(n||0))*scale;group=0;n=null;
        }else if(!active || (w!=="linh" && w!=="lẻ"))flush();
    }
    flush();return out;
}
// A date may be reordered (2024年12月30日 -> 30/12/2024). Only a
// permutation that still looks like year/month/day is excused.
function mfDatePermutation(need,found) {
    if(need.length!==3 || found.length!==3)return false;
    var sorted=function(a){return a.slice().sort(function(x,y){return Number(x)-Number(y);}).join("|");};
    if(sorted(need)!==sorted(found))return false;
    var nums=need.map(Number),year=-1,i;
    for(i=0;i<3;i++)if(nums[i]>=1000)year=i;
    if(year<0)return false;
    var rest=nums.filter(function(v,ix){return ix!==year;});
    return rest[0]>=1 && rest[0]<=31 && rest[1]>=1 && rest[1]<=31 &&
        (rest[0]<=12 || rest[1]<=12);
}
function mfWrongValues(src,vi) {
    if(!/[0-9０-９二两兩三四五六七八九十百千万萬亿億第]/.test(src))return false;
    var need=mfExpectedValues(src);
    if(!need.length)return false;
    var found=mfViValues(vi);
    if(need.join("|")===found.join("|"))return false;
    if(mfDatePermutation(need,found))return false;
    // v24: invented numbers are caught too (ordered multiset), except
    // extra "một" used as an article ("một mình đi ba dặm").
    var extraOnes=0,i;
    for(i=0;i<found.length;i++)if(found[i]==="1")extraOnes++;
    for(i=0;i<need.length;i++)if(need[i]==="1")extraOnes--;
    if(extraOnes>0) {
        var trimmed=[],skip=extraOnes;
        for(i=0;i<found.length;i++) {
            if(found[i]==="1" && skip>0){skip--;continue;}
            trimmed.push(found[i]);
        }
        if(need.join("|")===trimmed.join("|"))return false;
        if(mfDatePermutation(need,trimmed))return false;
    }
    return true;
}
function mfExplicitNo(src) {
    if(!src || !/[不没沒未别別无無勿莫禁非]/.test(src))return false;
    // v24: A-not-A questions (是不是他？, 能不能去？) are not negations.
    return /(?:没有|沒有|没[想能去来來看见見听聽做说說动動敢答同]|从未|從未|并未|並未|未曾|未能|绝非|不得(?!不)|绝不|决不|不能|不要|不可|不许|不准|不肯|不敢|不愿|不願|不想|不同意|不是|不知|不信|不懂|不曾|不会|不會|无法|無法|禁止|切勿|[勿别別莫](?:再|走|说|說|动|動|去|来|來|怕|忘|碰|叫|哭|开|開|回|看|听|聽)|不(?=[去走来來爱愛喜欢喜歡答吃喝需要让讓看听聽认認做杀殺能想明]))/.test(src.replace(/是不是|能不能|可不可以|会不会|會不會|有没有|有沒有|要不要|好不好|对不对|對不對|不得不|无不|無不|不但|不仅|不僅|不少|不禁|好不容易|不由得|不是不|无论|無論/g,""));
}
function mfViNo(vi) {
    // v24: fixed phrases where "không" is not a negation, plus "chăng"
    // and inability phrases as real negative markers.
    var clean=vi.replace(/không\s+(?:gian|khí|ngừng|chỉ|những|ngờ|ít|lâu|xa|gian\s+gian)/gi," ");
    return /(?:^|[\s,.“”"!?…:—-])(?:không|chưa|đừng|chẳng|chớ|chả|chăng|đâu|khỏi|cấm|chớ có|đừng hòng|vô phương|vô pháp|bất lực|từ chối|bất khả|khước từ|tuyệt nhiên|miễn)(?=$|[\s,.“”"!?…:—-])/i.test(clean);
}
function mfUnfinished(vi) {
    return /(?:^|[ ,])(?:bởi vì|nhưng mà|để cho|cùng với|vì thế|mặc dù|tuy rằng|nếu như|đành phải|đột nhiên|của|bằng cách|nhằm|đang|chính là|thế nhưng|cho nên|đối với)[.!?]?[”"」』»]?$/i.test(vi.trim());
}
function mfGrammarRisk(src,vi) {
    if(/(?:直到|直至)[^。！？]{1,50}才/.test(src) && /(?:^| )đến trời (?:sáng|tối)(?=$|[ ,])/i.test(vi))return true;
    if(mfUnfinished(vi))return true;
    if(/(?:ánh mắt rơi (?:trên|vào) người|đút chiêu đối luyện|bước ra bước đầu tiên|mỗi ngày giờ |(?:(?:bỗng|đột nhiên) ){2}|nhìn chằm chằm (?:góc|cánh cửa|khuôn mặt)|thân thể (?:không tự chủ được|đột nhiên quay đầu))/i.test(vi))return true;
    if(/(?:直到|直至)[^。！？]{1,50}才/.test(src) && /(?:^| )đến /i.test(vi) && !/(?:^| )(?:mới|thì|chỉ khi|vừa)(?: |$)/i.test(vi))return true;
    if(/(?:难道|難道)[^。！？]{1,60}[吗嗎？]/.test(src) && !/(?:chẳng lẽ|lẽ nào|hay là|sao|ư|à|chăng|không|hả|chứ|thật ư)(?:[ ?!”]|$)/i.test(vi))return true;
    if(/(?:虽然|雖然).{1,60}(?:但是|可是|却|卻)/.test(src) && /(?:^| )(?:tuy|mặc dù) /i.test(vi) && !/ (?:nhưng|song|vẫn|lại|thế mà) /i.test(vi))return true;
    return false;
}
// Allow a repair in an already requested edit only if the original
// contains the exact ordered list of digits. Never infer a new number.
function mfExactValues(src,vi) {
    if(!src || !/[0-9０-９]/.test(src))return false;
    var a=mfDigits(mfVisible(src)).match(/\d+(?:[.,:\/]\d+)*/g)||[];
    var b=mfDigits(vi).match(/\d+(?:[.,:\/]\d+)*/g)||[];
    if(a.length && a.join("|")===b.join("|"))return true;
    // Date reordering only: 2024/12/30 -> 30/12/2024.
    var flat=function(list){return list.join("/").split(/[.,:\/]/);};
    return mfDatePermutation(flat(a),flat(b));
}
function mfAuditResult(raw,text,s,targets) {
    var data={}, src=s.sourceRows||mfLines(raw), vi=text===s.initialData?s.initialRows:mfLines(text);
    var merged=src.length===vi.length?null:mfMergedMap(src,vi), unpaired=!merged && src.length!==vi.length;
    // v24: do not scan the name dictionary for a report-only audit
    // (turbo / logging). Targeted audits pass auditNames in already.
    var names=s.auditNames||(targets?mfBookTerms([[1,raw,""]],800):[]),scanNotes=mfHintWords(text);
    if(targets && merged)s.mergedSources=merged;
    function flag(key,num,weak) {
        if(targets && num && (!s.smart || !weak)) {
            targets[num]=true;
            if(s.smart)mfMarkIssue(s,num,key);
        }
        if(targets && s.smart && !num)s.unlocated=true;
        var f=data[key]||(data[key]={n:0,rows:[]});
        ++f.n;if(num && f.rows.length<6)f.rows.push(num);
    }
    function inspect(a,b,num) {
        var multiple=/[。！？!?]+[”」』"]?\s*[^。！？!?…\s”」』"]/.test(a);
        var ac=multiple?mfSentenceCount(a):1,bc=multiple?mfSentenceCount(b):(b.trim()?1:0);
        if(ac>bc || (a.length>=24 && b.length<a.length*0.8 && mfHasHan(a)))flag("missing",num);
        if(mfWrongValues(a,b))flag("number",num);
        if(mfExplicitNo(a) && !mfViNo(b))flag("negative",num);
        if(mfAddressInverted(a,b))flag("address",num);
        if(num && mfGrammarRisk(a,b))flag("grammar",num,!mfUnfinished(b));
        if(scanNotes && mfNoteRisk(b) && !mfNoteRisk(a))flag("note",num);
        if(names.length) {
            var lower=b.toLowerCase();
            for(var j=0;j<names.length;j++){
                if(a.indexOf(names[j][0])>=0 && lower.indexOf(names[j][1].toLowerCase())<0){flag("name",num);break;}
            }
        }
    }
    // A short plain block collapsed into a single row has exactly one
    // destination. If it lost a sentence, use the entire block as reference.
    // Never infer a gap between two or more candidate destination rows.
    if(unpaired && targets && s.smart && vi.length===1 && src.length<=4 &&
            raw.length<=450 && !/[<>{}\x60]|^第.{1,10}[章回]/.test(raw) &&
            !/[<>{}\x60]/.test(text) && src.every(function(row){
                return mfHasHan(row.body) && mfSentenceCount(row.body)===1;
            }) && mfSentenceCount(vi[0].body)===src.length-1) {
        merged=[src.map(function(row){return row.body;}).join(" ")];
        s.mergedSources=merged;unpaired=false;
    }
    if(unpaired) {
        data.alignment=[src.length,vi.length];
        var ac=0,bc=0;
        for(var i=0;i<src.length;i++)ac+=mfSentenceCount(mfVisible(src[i].body));
        for(i=0;i<vi.length;i++)bc+=mfSentenceCount(mfVisible(vi[i].body));
        inspect(mfVisible(raw),mfVisible(text),0);
        if(ac>bc && !data.missing)flag("missing",0);
        // v24: a whole-text number/negative/missing error used to end as
        // "uncertain" with no review at all. Target candidate rows (or
        // every row of a short block) and hand the reviewer the source
        // block as context instead of a guessed per-row pairing.
        if(targets && s.smart && (data.number || data.negative || data.missing || data.address)) {
            s.unlocatedSource=mfVisible(raw).slice(0,12000);
            var kinds=[];
            if(data.number)kinds.push("number");
            if(data.negative)kinds.push("negative");
            if(data.missing)kinds.push("missing");
            if(data.address)kinds.push("address");
            var every=vi.length<=60;
            for(i=0;i<vi.length;i++) {
                var body=mfVisible(vi[i].body);
                var candidate=every || mfHasHan(body) || /\d/.test(body) ||
                    mfViValues(body).length || mfUnfinished(body) || body.length>=240;
                if(!candidate)continue;
                targets[i+1]=true;
                for(var q=0;q<kinds.length;q++)mfMarkIssue(s,i+1,kinds[q]);
            }
        }
        // Keep the source empty if alignment is uncertain. Never attach a
        // different paragraph merely to make the reviewer fill in a gap.
        if(targets)for(i=0;i<vi.length;i++) {
            var lone=mfVisible(vi[i].body);
            if(s.smart){
                if(mfUnfinished(lone))flag("grammar",i+1);
                if(scanNotes && mfNoteRisk(lone) && !mfNoteRisk(raw))flag("note",i+1);
            }else if(mfGrammarRisk("",lone) || (scanNotes && mfNoteRisk(lone)))targets[i+1]=true;
        }
    } else {
        if(merged)data.merged=src.length-vi.length;
        var code=false,fenced=mfFenceRows(vi);
        for(var k=0;k<vi.length;k++) {
            var v=vi[k].body;
            if(fenced[k])continue;
            if(/<(?:code|pre|script|style)\b/i.test(v) && mfHasClosingTag(vi,k))code=true;
            if(code){if(/<\/(?:code|pre|script|style)\s*>/i.test(v))code=false;continue;}
            var orig=merged?merged[k]:mfVisible(src[k].body);
            if(!mfHasHan(orig))continue;
            inspect(orig,mfVisible(v),k+1);
        }
    }
    return data;
}
