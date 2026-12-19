/* Визуальный редактор JANNATTI: подключается только при ?admin=1 и только с ключом */
(function(){
"use strict";
var CFG=null;try{CFG=JSON.parse(localStorage.getItem("jn_gh"))}catch(e){}
if(!CFG||!CFG.token){location.replace("admin.html");return}
var FILE="data.json",SHA=null,dirty=false,uploads={},lastC="";
var q=function(s,r){return(r||document).querySelector(s)},qa=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var E=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})};
var api=function(path,opt){opt=opt||{};var h={Authorization:"Bearer "+CFG.token,Accept:"application/vnd.github+json"};if(opt.body)h["Content-Type"]="application/json";return fetch("https://api.github.com/repos/"+CFG.owner+"/"+CFG.repo+"/"+path,Object.assign({},opt,{headers:h}))};
var b64d=function(s){return decodeURIComponent(escape(atob(s.replace(/\n/g,""))))},b64e=function(s){return btoa(unescape(encodeURIComponent(s)))};

/* ---------- стили ---------- */
var css=document.createElement("style");css.textContent=
"body.edit{padding-bottom:150px}body.edit #bar{display:none!important}body.edit .ctl{display:none}"+
"body.edit [data-t]{outline:1px dashed rgba(216,179,106,.75);outline-offset:3px;min-width:1em;cursor:text}"+
"body.edit [data-t]:focus,.card [contenteditable]:focus{outline:2px solid #d8b36a;background:rgba(216,179,106,.18)}"+
".card [contenteditable]{outline:1px dashed #cfa9b0;outline-offset:2px;min-height:1.2em;cursor:text}"+
".card [contenteditable]:empty:before{content:attr(data-ph);color:#b99ea3}"+
".card.hid{opacity:.5}.card.hid .pw:after{content:'СКРЫТ';position:absolute;left:10px;top:10px;background:#000;color:#fff;font-size:10px;letter-spacing:.1em;padding:4px 8px;border-radius:10px}"+
".pw .cam{position:absolute;right:8px;bottom:8px;background:rgba(34,3,10,.85);color:#f1dca4;border-radius:14px;padding:6px 10px;font-size:12px;cursor:pointer;z-index:2}"+
".erow{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 4px}.erow label{font-size:11px;color:#8c6b70;display:block}"+
".erow input{width:100%;margin-top:2px;padding:8px;border:1px solid #e0cdd0;border-radius:8px;font-size:15px;background:#fff;color:#2a1216}"+
".erow .w2{grid-column:1/-1}"+
".eact{display:flex;gap:6px;margin-top:6px}.eact button{flex:1;min-height:40px;border-radius:10px;border:1px solid #e0cdd0;background:#fff;color:#5c0a1d;font-size:14px}.eact button.on{background:#5c0a1d;color:#fff}.eact button[data-a=eye]{flex:2.2}"+
".addtile{grid-column:1/-1;display:flex;align-items:center;justify-content:center;min-height:90px;border:2px dashed #cfa9b0;background:none!important;color:#8d1230;font-weight:700;font-size:17px;cursor:pointer;border-radius:18px}"+
"#eb{position:fixed;left:0;right:0;bottom:0;z-index:70;background:rgba(26,2,7,.97);border-top:1px solid #d8b36a;padding:8px 12px calc(8px + env(safe-area-inset-bottom));color:#fbf5ee}"+
"#eb .in{max-width:720px;margin:0 auto}#eb .r{display:flex;gap:8px}#eb button{min-height:44px;border-radius:12px;border:0;font:700 15px system-ui,sans-serif;padding:0 14px}"+
"#eb .sv{flex:1;background:#d8b36a;color:#2a0610}#eb .sv:disabled{opacity:.5}#eb .sc{background:#431623;color:#fbf5ee}"+
"#est{font:13px system-ui,sans-serif;min-height:18px;margin-bottom:6px;color:#e6c9cd}#est.ok{color:#7fcf8a}#est.err{color:#ff9aa3}"+
"#esh{position:fixed;inset:0;z-index:80;display:none}#esh.show{display:block}#esh .bg{position:absolute;inset:0;background:rgba(15,1,5,.7)}"+
"#esh .pn{position:absolute;left:0;right:0;bottom:0;max-height:90vh;overflow:auto;background:#fbf5ee;color:#2a1216;border-radius:22px 22px 0 0;padding:16px 16px calc(24px + env(safe-area-inset-bottom));font:16px/1.45 system-ui,sans-serif}"+
"#esh h3{font:600 24px 'Cormorant Garamond',serif;color:#5c0a1d;margin-bottom:6px;padding-right:44px}"+
"#esh .x{position:absolute;right:12px;top:12px;width:38px;height:38px;border-radius:50%;border:0;background:#f0e1e3;font-size:20px;color:#5c0a1d}"+
"#esh label{display:block;font-size:13px;color:#8c6b70;margin:12px 0 5px}"+
"#esh input[type=text],#esh input[type=tel],#esh input[type=number],#esh select,#esh textarea{width:100%;padding:12px;border:1px solid #e0cdd0;border-radius:10px;font-size:16px;background:#fff;color:#2a1216;font-family:inherit}"+
"#esh textarea{min-height:90px}#esh .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}"+
"#esh .chk{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:15px;color:#2a1216}#esh .chk input{width:22px;height:22px}"+
"#esh .b{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;margin-top:12px;border-radius:12px;border:0;background:#5c0a1d;color:#fff;font:700 16px system-ui,sans-serif;text-decoration:none}"+
"#esh .b.s{background:#f0e1e3;color:#5c0a1d}#esh .b.r{background:none;border:1px solid #c0263f;color:#c0263f}"+
"#esh .ph{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}#esh .ph>div{position:relative}"+
"#esh .ph img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:block;background:#eee}"+
"#esh .ph button.d{position:absolute;top:4px;right:4px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff}"+
"#esh .ph i{position:absolute;left:4px;bottom:4px;font-style:normal;font-size:11px;background:#d8b36a;color:#2a0610;padding:2px 6px;border-radius:6px;cursor:pointer}"+
"#esh .ph .ad{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border:2px dashed #cfa9b0;border-radius:10px;color:#8c6b70;font-size:13px;text-align:center;cursor:pointer}"+
"#esh .mut{color:#8c6b70;font-size:13px;margin:8px 0}";
document.head.appendChild(css);document.body.classList.add("edit");

/* ---------- панель снизу и шторка ---------- */
var eb=document.createElement("div");eb.id="eb";eb.innerHTML='<div class="in"><div id="est">Режим правки: нажимайте на тексты, цены и фото</div><div class="r"><button class="sc" id="e-shop">Контакты и опт</button><button class="sc" id="e-menu">Меню</button><button class="sv" id="e-save" disabled>Сохранить на сайт</button></div></div>';
document.body.appendChild(eb);
var esh=document.createElement("div");esh.id="esh";esh.innerHTML='<div class="bg"></div><div class="pn"><button class="x">×</button><div id="esb"></div></div>';document.body.appendChild(esh);
function sheet(html,bind){q("#esb").innerHTML=html;esh.classList.add("show");if(bind)bind(q("#esb"))}
function closeSheet(){esh.classList.remove("show")}
q("#esh .bg").onclick=closeSheet;q("#esh .x").onclick=closeSheet;
function st(t,c){var e=q("#est");e.textContent=t;e.className=c||""}
function mark(){dirty=true;q("#e-save").disabled=false;st("Есть несохранённые изменения")}

/* ссылки на странице не уводят с редактора */
document.addEventListener("click",function(e){var a=e.target.closest("a");if(a&&!e.target.closest("#eb,#esh"))e.preventDefault()},true);
window.addEventListener("beforeunload",function(e){if(dirty){e.preventDefault();e.returnValue=""}});

/* ---------- переопределения сайта ---------- */
var thumb0=window.thumb;
window.thumb=function(s){var t=thumb0(s);return uploads[t]||t};
var dg=window.drawGrid;
window.drawGrid=function(c){lastC=c||"";dg(c);decorate()};
function plain(el){el.contentEditable="plaintext-only";if(el.contentEditable!=="plaintext-only")el.contentEditable="true"}
function find(id){return D.p.filter(function(p){return p.id===id})[0]}
function redraw(){byId={};render()}
function redrawKeep(){var c=lastC;redraw();if(c&&cats.some(function(x){return x.id===c})){drawGrid(c);qa(".tab").forEach(function(t){t.classList.toggle("on",t.dataset.c===c)})}}

function decorate(){
  qa("#grid .card").forEach(function(card){
    var p=find(card.dataset.open);if(!p)return;
    var h3=q("h3",card),sub=q(".sub",card),note=q(".note",card);
    [[h3,"name","Название"],[sub,"sub","Подпись"],[note,"notes","Ноты, описание"]].forEach(function(x){
      var el=x[0];el.setAttribute("data-ph",x[2]);plain(el);
      el.addEventListener("input",function(){p[x[1]]=el.textContent;mark();drawOpt()});
      el.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();el.blur()}});
    });
    var row=q(".row",card);
    row.outerHTML='<div class="erow"><div><label>Розница, ₸</label><input type="tel" inputmode="numeric" data-k="price" value="'+(p.price||"")+'" placeholder="0"></div><div><label>Опт, ₸</label><input type="tel" inputmode="numeric" data-k="opt" value="'+(p.opt||"")+'" placeholder="0"></div><div class="w2"><label>Объём</label><input type="text" data-k="vol" value="'+E(p.vol)+'"></div></div>';
    qa(".erow input",card).forEach(function(inp){inp.addEventListener("input",function(){var k=inp.dataset.k;p[k]=k==="vol"?inp.value:(parseInt(inp.value.replace(/\D/g,""),10)||0);mark();drawOpt()})});
    var ctl=q(".ctl",card);
    var act=document.createElement("div");act.className="eact";
    act.innerHTML='<button data-a="eye" class="'+(p.hidden?"":"on")+'">'+(p.hidden?"Скрыт":"Виден")+'</button><button data-a="up">▲</button><button data-a="dn">▼</button><button data-a="more">Ещё</button>';
    ctl.parentNode.insertBefore(act,ctl);
    act.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;e.stopPropagation();var a=b.dataset.a;
      if(a==="eye"){if(p.hidden)delete p.hidden;else p.hidden=true;mark();redrawKeep()}
      else if(a==="up"||a==="dn")move(p,a==="up"?-1:1);
      else moreSheet(p)});
    var pic=q(".pic",card),wrap=pic.parentNode;
    var cam=document.createElement("div");cam.className="cam";cam.textContent="📷 Фото";wrap.appendChild(cam);
    wrap.addEventListener("click",function(e){if(e.target.closest(".pic")||e.target===cam){e.stopPropagation();photoSheet(p)}});
    card.addEventListener("click",function(e){if(!e.target.closest("[contenteditable],input,button,.pw"))e.stopPropagation()});
  });
  var g=q("#grid"),add=document.createElement("div");add.className="card addtile";add.textContent="+ Добавить товар";
  add.onclick=function(){var cur=lastC||(D.cats[0]&&D.cats[0].id);var id="p"+Date.now().toString(36);D.p.push({id:id,cat:cur,name:"Новый товар",sub:"",notes:"",char:"",eff:"",vol:"",price:0,opt:0,ph:[]});mark();redrawKeep();var card=q('[data-open="'+id+'"]');if(card)card.scrollIntoView({block:"center"})};
  g.appendChild(add);
  qa("[data-t]").forEach(function(el){
    if(el.__e)return;el.__e=1;plain(el);
    el.addEventListener("input",function(){D.texts=D.texts||{};D.texts[el.dataset.t]=el.textContent;mark()});
    el.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();el.blur()}});
  });
}
function move(p,d){
  var list=D.p.filter(function(x){return x.cat===p.cat&&!!x.top===!!p.top});
  var i=list.indexOf(p),j=i+d;if(j<0||j>=list.length)return;
  var a=D.p.indexOf(p),b=D.p.indexOf(list[j]);D.p[a]=list[j];D.p[b]=p;mark();
  redrawKeep();var card=q('[data-open="'+p.id+'"]');if(card)card.scrollIntoView({block:"center"});
}

/* ---------- шторки ---------- */
function moreSheet(p){
  sheet('<h3>Ещё про товар</h3>'+
  '<label>Раздел</label><select id="m-cat">'+D.cats.map(function(c){return'<option value="'+E(c.id)+'"'+(c.id===p.cat?" selected":"")+'>'+E(c.name)+"</option>"}).join("")+'</select>'+
  '<div class="two"><div><label>Минимум штук (для бокса 10)</label><input id="m-min" type="tel" value="'+(p.min||"")+'"></div><div></div></div>'+
  '<label>Характер</label><input id="m-char" type="text" value="'+E(p.char)+'">'+
  '<label>Эффект</label><input id="m-eff" type="text" value="'+E(p.eff)+'">'+
  '<label class="chk"><input type="checkbox" id="m-top"'+(p.top?" checked":"")+'> Значок «ХИТ» и показ в начале раздела</label>'+
  '<button class="b s" id="m-ok">Готово</button><button class="b r" id="m-del">Удалить товар</button>',function(){
    q("#m-char").oninput=function(e){p.char=e.target.value;mark()};q("#m-eff").oninput=function(e){p.eff=e.target.value;mark()};
    q("#m-min").oninput=function(e){var v=parseInt(e.target.value,10)||0;if(v)p.min=v;else delete p.min;mark()};
    q("#m-top").onchange=function(e){if(e.target.checked)p.top=true;else delete p.top;mark()};
    q("#m-cat").onchange=function(e){p.cat=e.target.value;mark()};
    q("#m-ok").onclick=function(){closeSheet();redrawKeep()};
    q("#m-del").onclick=function(){if(!confirm("Удалить «"+p.name+"»? Лучше просто скрыть товар кнопкой «Виден».")) return;D.p=D.p.filter(function(x){return x!==p});mark();closeSheet();redraw()};
  });
}
function photoSheet(p){
  function draw(){
    var ph=p.ph=p.ph||[];
    q("#phg").innerHTML=ph.map(function(s,i){return'<div><img src="'+E(uploads[s]||s)+'" alt=""><button class="d" data-x="'+i+'">×</button>'+(i===0?"<i>главное</i>":'<i data-m="'+i+'">сделать главным</i>')+"</div>"}).join("")+'<div class="ad" id="phad">+ Фото<br>с камеры или из галереи</div>';
    q("#phad").onclick=function(){q("#phf").click()};
    qa("[data-x]",q("#phg")).forEach(function(b){b.onclick=function(){p.ph.splice(+b.dataset.x,1);mark();draw()}});
    qa("[data-m]",q("#phg")).forEach(function(b){b.onclick=function(){var i=+b.dataset.m;p.ph.unshift(p.ph.splice(i,1)[0]);mark();draw()}});
  }
  sheet('<h3>Фото: '+E(p.name)+'</h3><p class="mut">Первое фото главное, остальные листаются на сайте пальцем.</p><div class="ph" id="phg"></div><input type="file" id="phf" accept="image/*" multiple hidden><button class="b s" id="ph-ok">Готово</button>',function(){
    draw();
    q("#phf").onchange=function(e){var fs=[].slice.call(e.target.files);e.target.value="";st("Обрабатываю фото…");
      fs.reduce(function(pr,f){return pr.then(function(){return shrink(f)}).then(function(r){var id=Date.now().toString(36)+Math.random().toString(36).slice(2,5),path="img/u/"+id+".webp";uploads[path]=r.full;uploads[path.replace("img/","img/t/")]=r.th;p.ph.push(path)})},Promise.resolve()).then(function(){mark();draw()},function(){st("Не удалось обработать фото","err")});
    };
    q("#ph-ok").onclick=function(){closeSheet();redrawKeep()};
  });
}
function shrink(file){
  return createImageBitmap(file).then(function(bmp){
    function mk(max,qa_){var k=Math.min(1,max/Math.max(bmp.width,bmp.height*0.75));var c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);var o=c.toDataURL("image/webp",qa_);return o.indexOf("data:image/webp")===0?o:c.toDataURL("image/jpeg",qa_)}
    return{full:mk(720,.7),th:mk(380,.62)};
  });
}
q("#e-shop").onclick=function(){
  var s=D.shop;
  sheet('<h3>Контакты и опт</h3>'+
  '<label>Название магазина</label><input id="s-name" type="text" value="'+E(s.name)+'">'+
  '<label>Номер WhatsApp для заказов (только цифры, например 77073895729)</label><input id="s-wa" type="tel" value="'+E(s.wa)+'">'+
  '<label>Телефон для показа на сайте</label><input id="s-phone" type="text" value="'+E(s.phone)+'">'+
  '<label>Instagram (без @)</label><input id="s-ig" type="text" value="'+E(s.ig)+'">'+
  '<label>Доставка (надпись внизу сайта)</label><input id="s-del" type="text" value="'+E(s.delivery)+'">'+
  '<label>Оплата, например Kaspi (в корзине мелким текстом, можно пусто)</label><input id="s-kaspi" type="text" value="'+E(s.kaspi)+'">'+
  '<label>Оптовые условия (каждая строка отдельно)</label><textarea id="s-opt">'+E((s.optNotes||[]).join("\n"))+'</textarea>'+
  '<button class="b s" id="s-ok">Готово</button>',function(){
    [["#s-name","name"],["#s-wa","wa"],["#s-phone","phone"],["#s-ig","ig"],["#s-del","delivery"],["#s-kaspi","kaspi"]].forEach(function(x){q(x[0]).oninput=function(e){s[x[1]]=e.target.value.trim();mark()}});
    q("#s-opt").oninput=function(e){s.optNotes=e.target.value.split("\n").map(function(v){return v.trim()}).filter(Boolean);mark()};
    q("#s-ok").onclick=function(){closeSheet();redrawKeep()};
  });
};
q("#e-menu").onclick=function(){
  sheet('<h3>Меню</h3><a class="b" href="./" target="_blank">Посмотреть сайт как клиент</a><a class="b s" href="admin.html?list=1">Список товаров (таблицей)</a><a class="b s" href="install.html">Установить админку приложением</a><button class="b r" id="e-out">Выйти (убрать ключ с этого телефона)</button>',function(){
    q("#e-out").onclick=function(){if(dirty&&!confirm("Есть несохранённые изменения. Выйти без сохранения?"))return;dirty=false;localStorage.removeItem("jn_gh");location.href="admin.html"};
  });
};

/* ---------- сохранение ---------- */
q("#e-save").onclick=function(){
  var btn=q("#e-save");btn.disabled=true;
  var paths=Object.keys(uploads).filter(function(p){return D.p.some(function(x){return(x.ph||[]).some(function(s){return s===p||s.replace("img/","img/t/")===p})})});
  var n=0,chain=Promise.resolve();
  paths.forEach(function(path){chain=chain.then(function(){n++;st("Загружаю фото "+n+" из "+paths.length+"…");return api("contents/"+path,{method:"PUT",body:JSON.stringify({message:"Фото из редактора",content:uploads[path].split(",")[1],branch:CFG.branch})}).then(function(r){if(!r.ok&&r.status!==422)throw new Error("Фото не загрузилось: "+r.status)})})});
  chain.then(function(){st("Сохраняю данные…");return api("contents/"+FILE+"?ref="+CFG.branch+"&t="+Date.now(),{cache:"no-store"})})
  .then(function(r){return r.json()})
  .then(function(cj){
    if(cj.sha!==SHA)throw new Error("Данные на сайте изменились с другого устройства. Обновите страницу, чтобы не затереть чужие правки.");
    D.build=(D.build||0)+1;
    return api("contents/"+FILE,{method:"PUT",body:JSON.stringify({message:"Правки из редактора",content:b64e(JSON.stringify(D,null,1)),sha:SHA,branch:CFG.branch})});
  })
  .then(function(r){if(!r.ok)throw new Error(r.status===401||r.status===403?"Нет прав на запись: проверьте ключ (Contents: Read and write)":"Ошибка GitHub "+r.status);return r.json()})
  .then(function(j){SHA=j.content.sha;paths.forEach(function(p){delete uploads[p]});dirty=false;st("Сохранено. Сайт обновится через 1–2 минуты.","ok")})
  .catch(function(e){st(e.message,"err");btn.disabled=false});
};

/* ---------- запуск ---------- */
api("contents/"+FILE+"?ref="+CFG.branch+"&t="+Date.now(),{cache:"no-store"}).then(function(r){
  if(!r.ok){localStorage.removeItem("jn_gh");location.replace("admin.html");throw 0}return r.json()}).then(function(j){
  SHA=j.sha;D=JSON.parse(b64d(j.content));D.texts=D.texts||{};D.shop=D.shop||{};D.shop.optNotes=D.shop.optNotes||[];
  byId={};render();st("Режим правки: нажимайте на тексты, цены и фото");
}).catch(function(e){if(e!==0)st("Не удалось загрузить данные. Проверьте интернет.","err")});
})();
