(function(){
const St=window.Store,s=St.s,D=window.DATA,U=window.UI,Sh=window.Shop,Ad=window.Admin,ui=Sh.ui,R=St.R;
const {$,$$,ic,icw,esc,toast}=U;
const isAdm=()=>s.user&&s.user.admin;
const go=h=>{location.hash=h};
const mail=v=>/^\S+@\S+\.\S+$/.test(v);
let cartOpen=false;
/* ---------- layout ---------- */
const accountMenu=()=>!s.user?`<button class="btn s" data-act="user" aria-label="Entrar">${icw('user','s')} <span class="lbl">Entrar</span></button>`:`<div class="dd"><button class="ib">${ic('user')}<span class="sm">${esc(s.user.name.split(' ')[0])}</span>${ic('down','s')}</button><div class="menu r">${isAdm()?`<a data-go="admin">${ic('chart','s')}Painel admin</a><hr>`:''}<a data-go="perfil">${ic('user','s')}Meu perfil</a><a data-go="pedidos">${ic('box','s')}Meus pedidos</a><a data-go="favoritos">${ic('heart','s')}Favoritos</a><hr><a data-act="logout">${ic('logout','s')}Sair</a></div></div>`;
const header=v=>{const on=n=>v===n?'on':'';
 return `<div class="ann">Frete grátis em pedidos acima de ${R(St.FREE)} · Encomendas com 48h de antecedência</div><header class="top"><div class="hin"><button class="ib burger" data-act="menu" aria-label="Menu">${ic('menu')}</button><a class="logo" data-go="home"><img class="lg" src="logo.svg" alt="Delícias da Aline" width="108" height="48"></a><nav class="main" aria-label="Principal"><a class="${on('home')}" data-go="home">Início</a><div class="dd"><a class="${on('cardapio')||on('produto')}" data-go="cardapio">Cardápio ${ic('down','s')}</a><div class="menu">${D.CATS.slice(1).map(c=>`<a data-go="cardapio-${c.s}"><img class="t" src="${c.img}" alt="">${c.n}</a>`).join('')}<hr><a data-go="cardapio"><b>Ver cardápio completo</b></a></div></div><a class="${on('encomendas')}" data-go="encomendas">Encomendas</a><a class="${on('ajuda')}" data-go="ajuda">Ajuda</a></nav><div class="sx"><div class="in">${ic('search','s')}<input id="sq" placeholder="Buscar doces..." autocomplete="off" aria-label="Buscar"></div><div class="sres" id="sres"></div></div><button class="ib" data-go="favoritos" aria-label="Favoritos">${ic('heart')}${s.favs.length?`<span class="bd">${s.favs.length}</span>`:''}</button>${accountMenu()}<button class="ib" data-act="cart" aria-label="Sacola">${ic('bag')}${St.cnt()?`<span class="bd">${St.cnt()}</span>`:''}</button></div></header>`};
const footer=()=>`<footer class="ft"><div class="wrap"><div class="fg"><div><a class="logo" data-go="home"><img class="lg" src="logo-w.svg" alt="Delícias da Aline" width="126" height="56"></a><p style="margin-top:14px;max-width:290px">Confeitaria artesanal em São Paulo. Doces feitos à mão, sob encomenda, com ingredientes de verdade.</p></div><div><h4>Navegue</h4><a data-go="cardapio">Cardápio</a><a data-go="encomendas">Encomendas</a><a data-go="pedidos">Meus pedidos</a><a data-go="favoritos">Favoritos</a></div><div><h4>Ajuda</h4><a data-go="ajuda">Prazos e entrega</a><a data-go="ajuda">Políticas</a><a data-act="fale">Fale conosco</a></div><div><h4>Atendimento</h4><p>Seg. a sáb., 9h às 18h<br>Rua das Amendoeiras, 123<br>São Paulo, SP</p><p>(11) 99999-9999</p></div></div><div class="cp row sp wr"><span>© 2026 Delícias da Aline · Protótipo de demonstração</span><a data-act="resetdemo" style="display:inline;margin:0">Resetar demonstração</a></div></div></footer>`;
const route=()=>{const h=location.hash.slice(1)||'home',i=h.indexOf('-'),v=i<0?h:h.slice(0,i),a=i<0?'':h.slice(i+1);let r=[v,a];
 if(!Sh.V[v]&&v!=='admin')r=['home',''];
 if(['checkout','pedidos','pedido','confirmacao','perfil'].includes(r[0])&&!s.user){ui.next=h;r=['home','']}
 if(r[0]==='admin'&&!isAdm()){r=['home','']}
 return r};
const TT={home:'Confeitaria artesanal',cardapio:'Cardápio',produto:'Produto',carrinho:'Carrinho',checkout:'Finalizar pedido',confirmacao:'Pedido confirmado',pedidos:'Meus pedidos',perfil:'Meu perfil',pedido:'Pedido',favoritos:'Favoritos',encomendas:'Encomendas',ajuda:'Ajuda',admin:'Painel'};
function draw(){const [v,a]=route();const fa=document.activeElement,fbox=fa&&fa.closest?fa.closest('#root,#drawer'):null,fs=fbox&&fa.dataset&&fa.dataset.act?`[data-act="${fa.dataset.act}"]`+['v','id','i'].filter(k=>fa.dataset[k]!=null).map(k=>`[data-${k}="${fa.dataset[k]}"]`).join(''):null;document.title=(TT[v]||'')+' | Delícias da Aline';
 const m=$('#sq'),q=m&&document.activeElement===m?m.value:null;
 if(v==='admin'){document.body.classList.add('adm');$('#root').innerHTML=Ad.render(a)}
 else{document.body.classList.remove('adm');$('#root').innerHTML=header(v)+`<main id="main">${Sh.V[v](a)}</main>`+footer();
  if(q!==null){const n=$('#sq');n.value=q;n.focus()}}
 if(cartOpen&&$('#drawer').classList.contains('on'))$('#drawer').innerHTML=Sh.cartDrawer();
 if(fs){const nb=$('#'+fbox.id),n=nb&&$(fs,nb);if(n)n.focus({preventScroll:true})}}
/* acessibilidade: links reais e elementos clicáveis focáveis */
const enhance=()=>{$$('a[data-go]:not([href])').forEach(a=>a.setAttribute('href','#'+a.dataset.go));
 $$('[data-act]:not(button):not(input):not(select):not(textarea):not([role]):not([href])').forEach(x=>{x.setAttribute('role','button');x.tabIndex=0})};
const obs=new MutationObserver(enhance);['#root','#drawer','#modal'].forEach(q=>obs.observe($(q),{childList:true,subtree:true}));
function showGuard(){if(!s.user&&ui.next){toast('Faça login para continuar');openLogin()}}
const openLogin=()=>U.openModal(Sh.loginModal());
const closeAll=()=>{cartOpen=false;U.closeDrawer();U.closeModal();$('#over').classList.remove('on');document.body.classList.remove('lock')};
const openCart=()=>{cartOpen=true;U.openDrawer(Sh.cartDrawer())};
const openOrder=id=>{cartOpen=false;U.openDrawer(Ad.panel(s.orders.find(o=>o.id==id)))};
const refreshOrder=id=>{$('#drawer').innerHTML=Ad.panel(s.orders.find(o=>o.id==id));draw()};
const addOk=(ok)=>{if(ok){toast('Adicionado à sacola');draw();openCart()}else toast('Quantidade acima do estoque disponível')};
const need=(k,c,m,v)=>{const e=$('#er-'+k),i=$('#co-'+k);if(e)e.textContent=c?'':m;if(i)i.classList.toggle('bad',!c);return c};
const coVal=()=>{const u=s.user||{};return Object.assign({name:u.name||'',phone:u.phone||'',email:u.email||'',date:'',slot:'13:00-17:00',address:'',notes:s.obs||''},ui.co)};
const v1=()=>{const u=s.user||{};if(u.name&&u.name.trim().length>=3&&String(u.phone||'').replace(/\D/g,'').length>=10)return true;toast('Complete seu nome e WhatsApp no perfil');ui.back='checkout';go('perfil');return false};
const v2=()=>{const c=coVal(),mn=D.iso(2),dow=c.date?new Date(c.date+'T12:00:00').getDay():-1,okd=!!c.date&&c.date>=mn&&dow!==0;if(!St.addrStr((s.user||{}).addr)){toast('Cadastre seu endereço para continuar');return false}return need('date',okd,!c.date||c.date<mn?'Escolha uma data com pelo menos 48h de antecedência':'Não entregamos aos domingos. Escolha de segunda a sábado')};
/* ---------- ações ---------- */
const A={
 closeM(){U.closeModal();if(!$('#drawer').classList.contains('on'))$('#over').classList.remove('on')},closeD(){cartOpen=false;U.closeDrawer()},
 user:openLogin,cart:openCart,
 menu(){cartOpen=false;U.openDrawer(`<div class="dh"><a class="logo" data-go="home"><img class="lg" src="logo.svg" alt="Delícias da Aline" width="108" height="48"></a><button class="ib" data-act="closeD">${ic('close')}</button></div><div class="db col" style="gap:4px">${[['home','Início'],['cardapio','Cardápio'],...D.CATS.slice(1).map(c=>['cardapio-'+c.s,'· '+c.n]),['encomendas','Encomendas'],['pedidos','Meus pedidos'],['favoritos','Favoritos'],['ajuda','Ajuda']].map(x=>`<a class="btn g" style="justify-content:flex-start" data-go="${x[0]}">${x[1]}</a>`).join('')}${s.user?`<a class="btn o" data-act="logout" style="margin-top:12px">Sair</a>`:`<button class="btn" data-act="user" style="margin-top:12px">Entrar</button>`}</div>`,true)},
 reg(t){ui.reg=t.dataset.v==='1';$('#modal .mc').innerHTML=`<button class="ib x" data-act="closeM">${ic('close')}</button>`+Sh.loginModal()},
 demo(t){ui.reg=false;$('#modal .mc').innerHTML=`<button class="ib x" data-act="closeM">${ic('close')}</button>`+Sh.loginModal();$('#le').value=t.dataset.v==='a'?'admin@aline.com':'cliente@email.com';$('#lp').value=t.dataset.v==='a'?'admin123':'1234';A.login()},
 login(){const e=$('#le').value.trim().toLowerCase(),p=$('#lp').value,er=$('#lerr'),us=s.users.find(u=>u.email===e);
  if(!mail(e))return er.textContent='E-mail inválido';
  if(ui.reg){const n=$('#ln').value.trim();if(n.length<3)return er.textContent='Informe seu nome';const w=$('#lw').value.trim();if(w.replace(/\D/g,'').length<10)return er.textContent='Informe seu WhatsApp com DDD';if(us)return er.textContent='E-mail já cadastrado';if(p.length<4)return er.textContent='A senha precisa de 4+ caracteres';const u={email:e,pass:p,name:n,admin:false,phone:w,addr:null};s.users.push(u);s.user=u}
  else{if(!us)return er.textContent='Conta não encontrada. Toque em "Criar conta".';if(us.pass!==p)return er.textContent='Senha incorreta';s.user=us}
  St.save();closeAll();toast('Bem-vindo(a), '+s.user.name.split(' ')[0]+'!');const n=ui.next;ui.next=null;go(n||(s.user.admin?'admin':location.hash.slice(1)||'home'));draw()},
 saveperfil(){const g=k=>($('#pf-'+k).value||'').trim(),er=$('#pf-err'),n=g('name'),ph=g('phone'),cep=g('cep').replace(/\D/g,''),a={cep:cep.slice(0,5)+'-'+cep.slice(5),street:g('street'),num:g('num'),comp:g('comp'),district:g('district'),city:g('city'),uf:g('uf').toUpperCase()};
  if(n.length<3)return er.textContent='Informe seu nome completo';
  if(ph.replace(/\D/g,'').length<10)return er.textContent='Informe um WhatsApp válido com DDD';
  const any=cep||a.street||a.num;if(any&&(cep.length!==8||!a.street||!a.num||!a.district||!a.city))return er.textContent='Complete o endereço: CEP, rua, número, bairro e cidade';
  const u=s.users.find(x=>x.email===s.user.email);[s.user,u].forEach(x=>{if(!x)return;x.name=n;x.phone=ph;x.addr=any?a:null});
  St.save();toast('Perfil salvo');const b=ui.back;ui.back=null;if(b)go(b);draw()},
 editperfil(){ui.back='checkout';go('perfil')},
 logout(){closeAll();s.user=null;St.save();go('home');draw();toast('Você saiu da conta')},
 resetdemo(){St.reset();location.hash='home';location.reload()},
 side(){$('#side').classList.toggle('on')},
 add(t){addOk(St.addCart(+t.dataset.id,1))},
 view(t){go('produto-'+t.dataset.id)},
 fav(t){const id=+t.dataset.id,i=s.favs.indexOf(id);i<0?s.favs.push(id):s.favs.splice(i,1);St.save();draw();toast(i<0?'Adicionado aos favoritos':'Removido dos favoritos')},
 news(){const v=$('#ne').value.trim();if(!mail(v))return $('#nerr').textContent='Digite um e-mail válido';$('#nerr').textContent='';$('#ne').value='';toast('Inscrição realizada!')},
 fale(){window.open(St.wa(St.WA,'Olá, Aline! Gostaria de fazer uma encomenda.'),'_blank')},
 sort(t){ui.sort=t.value;draw()},price(t){ui.price=t.dataset.v;draw()},avail(){ui.avail=!ui.avail;draw()},clearf(){ui.price='all';ui.avail=false;ui.q='';draw()},
 img(t){ui.img=+t.dataset.v;draw()},fl(t){ui.fl=+t.dataset.v;draw()},sz(t){ui.sz=+t.dataset.v;ui.qty=1;draw()},pq(t){const p=St.prod(ui.pid),n=p&&p.sizes?p.sizes[ui.sz].n:1,mx=p?Math.max(1,Math.floor(St.stock(p)/n)):99,q=Math.max(1,ui.qty+ +t.dataset.v);if(q>mx){toast('Quantidade máxima em estoque: '+mx);return}ui.qty=q;draw()},
 addp(t){const p=St.prod(+t.dataset.id),ok=St.addCart(p.id,ui.qty,p.sizes?ui.sz:0,p.flavors?ui.fl:0);addOk(ok);if(ok)ui.qty=1},
 buynow(t){const p=St.prod(+t.dataset.id);if(St.addCart(p.id,ui.qty,p.sizes?ui.sz:0,p.flavors?ui.fl:0)){ui.qty=1;ui.step=1;go('checkout');A.tocheck()}else toast('Quantidade acima do estoque disponível')},
 cq(t){const c=s.cart[+t.dataset.i],n=c.q+ +t.dataset.v;if(n<1)return;if(n>St.maxQ(c))return toast('Limite de estoque atingido');c.q=n;St.save();draw()},
 rm(t){s.cart.splice(+t.dataset.i,1);St.save();draw();toast('Item removido')},
 coupon(){const c=$('#cp').value.trim().toUpperCase();if(!c){s.coupon='';St.save();return draw()}if(!St.COUPON[c])return $('#cperr').textContent='Cupom inválido';s.coupon=c;St.save();draw();toast('Cupom aplicado')},
 tocheck(){const o=$('#obs');if(o)s.obs=o.value;St.save();closeAll();if(!s.user){ui.next='checkout';ui.step=1;toast('Faça login para finalizar o pedido');return openLogin()}ui.step=1;go('checkout');draw()},
 next(){if(ui.step===1&&!v1())return;if(ui.step===2&&!v2())return;ui.step++;draw();window.scrollTo(0,0)},prev(){ui.step=Math.max(1,ui.step-1);draw()},
 slot(t){ui.co.slot=t.dataset.v;draw()},
 finish(){if(!v1()||!v2())return;const sh=St.short();if(sh.length)return toast('Estoque insuficiente: '+sh.join(', '));const c=coVal(),u=s.user;const o=St.createOrder({name:u.name,phone:u.phone,date:c.date,slot:c.slot,address:St.addrStr(u.addr),notes:(c.notes||'').trim()});St.notify(o);ui.co={};ui.step=1;go('confirmacao-'+o.id);draw()},
 tab(t){ui.tab=t.dataset.v;draw()},
 again(t){const o=s.orders.find(x=>x.id==t.dataset.id);let n=0;o.items.forEach(i=>{const p=St.prod(i.id),x=i.x||'';let sz=i.sz,fl=i.fl;if(sz==null)sz=p.sizes?Math.max(0,p.sizes.findIndex(z=>x.includes(z.l))):0;if(fl==null)fl=p.flavors?Math.max(0,p.flavors.findIndex(f=>x.includes(f))):0;if(St.addCart(i.id,i.q,sz,fl))n++});toast(n?'Itens adicionados à sacola':'Itens indisponíveis no momento');if(n){draw();openCart()}},
 qt(t){$$('#qtype .chip').forEach(c=>c.classList.toggle('on',c===t))},
 sendq(){const g=i=>$('#q-'+i),v=(i,c,m)=>{$('#q-e'+i).textContent=c?'':m;return c};const qty=+g('qty').value,d=g('date').value,n=g('name').value.trim(),p=g('phone').value;
  if(![v(1,qty>0,'Informe a quantidade'),v(2,!!d&&d>=D.iso(0),'Informe uma data futura'),v(3,n.length>=3,'Informe seu nome'),v(4,p.replace(/\D/g,'').length>=10,'Telefone inválido')].every(Boolean))return;
  const q={id:'O-'+(s.quotes.length+13),name:n,phone:p,type:$('#qtype .on').dataset.v,qty,date:d,budget:g('bud').value,desc:g('desc').value.trim(),status:'Novo'};s.quotes.unshift(q);St.save();ui.quote=q;draw()},
 newq(){ui.quote=null;draw()},
 adm(t){openOrder(t.dataset.id)},
 advance(t,e){e.stopPropagation();const o=s.orders.find(x=>x.id==t.dataset.id);const rs=St.setStatus(o,t.dataset.st);o.log.push(`${new Date().toLocaleString('pt-BR')} - Status: ${o.status}`);St.save();draw();toast('Pedido #'+o.id+' → '+o.status)},
 setst(t){const o=s.orders.find(x=>x.id==t.dataset.id);const rs=St.setStatus(o,t.dataset.v);o.log.push(`${new Date().toLocaleString('pt-BR')} - Status: ${o.status}`);St.save();refreshOrder(o.id);if(rs)toast(rs)},
 tpl(t){const o=s.orders.find(x=>x.id==t.dataset.id),tp=St.TPL.find(x=>x.k===t.dataset.k);window.open(St.wa(o.phone,tp.t(o)),'_blank');if(tp.st)St.setStatus(o,tp.st);o.log.push(`${new Date().toLocaleString('pt-BR')} - "${tp.l}" enviada`);St.save();refreshOrder(o.id)},
 pprice(t){const v=parseFloat(String(t.value).replace(',','.'));if(!(v>0)){toast('Informe um preço maior que zero');t.value=St.price(St.prod(+t.dataset.id));return}s.prices[t.dataset.id]=v;St.save();toast('Preço atualizado')},pstock(t){const v=parseInt(t.value,10);if(isNaN(v)||v<0){toast('Informe um estoque válido');t.value=St.stock(St.prod(+t.dataset.id));return}s.stock[t.dataset.id]=v;St.save();draw();toast('Estoque atualizado')},
 ptog(t){const id=+t.dataset.id,i=s.off.indexOf(id);i<0?s.off.push(id):s.off.splice(i,1);St.save();draw()},
 qdone(t){const q=s.quotes.find(x=>x.id===t.dataset.id);q.status='Respondido';St.save();setTimeout(draw,200)}
};
/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g&&!e.target.closest('[data-act]')){e.preventDefault();if(g.closest('#drawer'))closeAll();const h=g.dataset.go;if(h.startsWith('cardapio'))ui.q=g.dataset.q||'';if(location.hash.slice(1)===h)draw();else go(h);$('#sres')&&$('#sres').classList.remove('on');return}
 const t=e.target.closest('[data-act]');if(t&&A[t.dataset.act]&&t.tagName!=='SELECT'&&t.tagName!=='INPUT'){if(t.tagName==='A'&&t.dataset.act!=='qdone')e.preventDefault();A[t.dataset.act](t,e);return}
 if(e.target.id==='over')closeAll();if(e.target.id==='modal')A.closeM();
 if(!e.target.closest('.sx'))$('#sres')&&$('#sres').classList.remove('on')});
document.addEventListener('input',e=>{const t=e.target;if(t.id!=='pf-cep')return;const d=t.value.replace(/\D/g,'').slice(0,8);t.value=d.length>5?d.slice(0,5)+'-'+d.slice(5):d;const m=$('#pf-msg');if(d.length!==8){m.textContent='';return}m.textContent='Buscando endereço...';fetch('https://viacep.com.br/ws/'+d+'/json/').then(r=>r.json()).then(j=>{if(j.erro){m.textContent='CEP não encontrado. Preencha à mão.';return}$('#pf-street').value=j.logradouro||'';$('#pf-district').value=j.bairro||'';$('#pf-city').value=j.localidade||'';$('#pf-uf').value=j.uf||'';m.textContent='';const n=$('#pf-num');if(n)n.focus()}).catch(()=>{m.textContent='Sem conexão. Preencha à mão.'})});
document.addEventListener('change',e=>{const a=e.target.dataset.act;if(a&&['sort','pprice','pstock'].includes(a))A[a](e.target)});
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.co){if(t.dataset.co==='obs')s.obs=t.value;else ui.co[t.dataset.co]=t.value;t.classList&&t.classList.remove('bad');return}
 if(t.id==='sq'){const q=t.value.trim().toLowerCase(),r=$('#sres');if(!q){r.classList.remove('on');return}const l=D.P.filter(p=>St.active(p)&&U.norm(p.name+' '+p.sub).includes(U.norm(q))).slice(0,5);
  r.innerHTML=l.length?l.map(p=>`<a data-go="produto-${p.id}"><img src="${p.img}" alt=""><div><div class="b sm">${esc(p.name)}</div><div class="mu sm">${R(St.price(p))}</div></div></a>`).join('')+`<a data-go="cardapio" data-q="${esc(q)}"><b class="sm">Ver todos os resultados</b></a>`:'<div class="mu sm" style="padding:12px">Nenhum resultado</div>';r.classList.add('on')}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closeAll();
 if(e.key==='Enter'&&['le','lp','ln'].includes(e.target.id)){e.preventDefault();A.login()}
 if(e.key==='Tab'){const box=$('#modal').classList.contains('on')?$('#modal .mc'):$('#drawer').classList.contains('on')?$('#drawer'):null;if(box){const f=$$('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]',box).filter(x=>x.offsetParent!==null);if(f.length){const z=f[f.length-1],a0=f[0],out=!box.contains(document.activeElement);if(e.shiftKey&&(document.activeElement===a0||out)){e.preventDefault();z.focus()}else if(!e.shiftKey&&(document.activeElement===z||out)){e.preventDefault();a0.focus()}}}}
 if(e.key==='Enter'&&e.target.id==='sq'){ui.q=e.target.value.trim();e.target.value='';ui.sort='rel';go('cardapio');draw()}
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-act]')){e.preventDefault();A[e.target.dataset.act](e.target)}});
window.addEventListener('hashchange',()=>{draw();window.scrollTo(0,0);if(!s.user&&ui.next)showGuard();if(!isAdm()&&location.hash.startsWith('#admin'))toast('Acesso restrito ao administrador')});
draw();enhance();if(!s.user&&ui.next)showGuard();
})();
