window.Store=(function(){
const D=window.DATA,KEY='aline-v3',FRETE=12,FREE=150,WA='11999999999',EMAIL='aline@deliciasdaaline.com.br',COUPON={DOCE10:.1};
const clone=o=>JSON.parse(JSON.stringify(o));
const s={user:null,users:clone(D.USERS),cart:[],obs:'',coupon:'',orders:clone(D.ORDERS),stock:{...D.STOCK},off:[],prices:{},favs:[],recent:[],quotes:clone(D.QUOTES),sales:0};
try{const x=JSON.parse(localStorage.getItem(KEY));if(x)Object.assign(s,x)}catch(e){}
s.stock={...D.STOCK,...s.stock};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const reset=()=>{try{localStorage.removeItem(KEY)}catch(e){}};
const R=n=>'R$ '+Number(n).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const fd=d=>d?d.split('-').reverse().join('/'):'-';
const prod=id=>D.P.find(p=>p.id===id);
const price=p=>s.prices[p.id]!=null?+s.prices[p.id]:p.price;
const active=p=>!s.off.includes(p.id);
const stock=p=>s.stock[p.id]||0;
const unit=c=>{const p=prod(c.id);return price(p)*(p.sizes?p.sizes[c.sz||0].m:1)};
const units=c=>{const p=prod(c.id);return c.q*(p.sizes?p.sizes[c.sz||0].n:1)};
const label=c=>{const p=prod(c.id),a=[];if(p.sizes)a.push(p.sizes[c.sz||0].l);if(p.flavors)a.push(p.flavors[c.fl||0]);return a.join(' · ')};
const sub=()=>s.cart.reduce((a,c)=>a+unit(c)*c.q,0);
const disc=()=>sub()*(COUPON[s.coupon]||0);
const frete=()=>!s.cart.length||sub()-disc()>=FREE?0:FRETE;
const total=()=>sub()-disc()+frete();
const cnt=()=>s.cart.reduce((a,c)=>a+c.q,0);
const today=()=>D.iso(0);
const days=iso=>Math.round((new Date(iso+'T12:00:00')-new Date(today()+'T12:00:00'))/864e5);
const slot=t=>t.includes('-')?'entre '+t.split('-').join(' e '):'às '+t;
const first=o=>o.name.split(' ')[0];
const ou=(o,i)=>i.u!=null?i.u:price(prod(i.id));
const lines=o=>o.items.map(i=>`- ${i.q}x ${prod(i.id).name}${i.x?' ('+i.x+')':''}: ${R(i.q*ou(o,i))}`).join('\n');
const wa=(phone,text)=>{let d=String(phone).replace(/\D/g,'');if(d.length<=11)d='55'+d;return 'https://wa.me/'+d+'?text='+encodeURIComponent(text)};
const addCart=(id,q,sz,fl)=>{const p=prod(id);sz=sz||0;fl=fl||0;const f=s.cart.find(c=>c.id===id&&c.sz===sz&&c.fl===fl);const cand=f?{...f,q:f.q+q}:{id,q,sz,fl};
 const others=s.cart.filter(c=>c.id===id&&c!==f).reduce((a,c)=>a+units(c),0);
 if(units(cand)+others>stock(p))return false;f?f.q+=q:s.cart.push({id,q,sz,fl});save();return true};
const maxQ=c=>{const p=prod(c.id),n=p.sizes?p.sizes[c.sz||0].n:1;const others=s.cart.filter(x=>x.id===c.id&&x!==c).reduce((a,x)=>a+units(x),0);return Math.max(1,Math.floor((stock(p)-others)/n))};
const msgConfirm=o=>`Olá, ${first(o)}! Seu pedido #${o.id} na Delícias da Aline foi recebido.\n\nResumo:\n${lines(o)}\n\nSubtotal: ${R(o.sub)}${o.disc?'\nCupom: -'+R(o.disc):''}\nEntrega: ${o.frete?R(o.frete):'Grátis'}\nTotal: ${R(o.total)}\n\nEntrega em ${fd(o.date)}, ${slot(o.time)}\nEndereço: ${o.address}${o.notes?'\nObservações: '+o.notes:''}\n\nQualquer dúvida é só responder por aqui. Obrigada pela preferência!`;
const msgToShop=o=>`Olá, Aline! Acabei de fazer o pedido #${o.id} no site.\n\nCliente: ${o.name} (${o.phone})\n\nItens:\n${lines(o)}\n\nSubtotal: ${R(o.sub)}${o.disc?'\nCupom: -'+R(o.disc):''}\nEntrega: ${o.frete?R(o.frete):'Grátis'}\nTotal: ${R(o.total)}\n\nEntrega em ${fd(o.date)}, ${slot(o.time)}\nEndereço: ${o.address}${o.notes?'\nObservações: '+o.notes:''}\n\nGostaria de reservar este pedido. Aguardo a sua confirmação!`;
const TPL=[
{k:'conf',l:'Confirmar pedido',t:o=>msgConfirm(o)},
{k:'end',l:'Confirmar endereço',t:o=>`Olá, ${first(o)}! Pode confirmar o endereço (${o.address}) e o melhor horário de entrega em ${fd(o.date)}?`},
{k:'prod',l:'Em produção',st:'Produção',t:o=>`Olá, ${first(o)}! Seu pedido #${o.id} já está em produção. Entrega prevista para ${fd(o.date)}.`},
{k:'rota',l:'Saiu para entrega',st:'Em entrega',t:o=>`Olá, ${first(o)}! Seu pedido #${o.id} saiu para entrega e chega em breve em ${o.address}.`},
{k:'ok',l:'Pós-entrega',st:'Entregue',t:o=>`Olá, ${first(o)}! Seu pedido #${o.id} foi entregue. Espero que ame cada pedacinho! Se puder, me manda uma foto.`}];
const STEPS=['Recebido','Produção','Em entrega','Entregue'];
const stepIdx=o=>o.status==='Entregue'?3:o.status==='Em entrega'?2:o.status==='Produção'?1:0;
const createOrder=f=>{const d=disc(),id=Math.max(4700,...s.orders.map(o=>o.id))+1;
 const o={id,email:s.user.email,name:f.name,phone:f.phone,date:f.date,time:f.slot,address:f.address,items:s.cart.map(c=>({id:c.id,q:c.q,x:label(c),u:unit(c),n:units(c),sz:c.sz||0,fl:c.fl||0})),notes:f.notes,sub:sub(),disc:d,frete:frete(),total:total(),status:'Pendente',created:new Date().toLocaleDateString('pt-BR'),log:[`${new Date().toLocaleString('pt-BR')} - Confirmação enviada ao cliente`]};
 s.cart.forEach(c=>{s.stock[c.id]=Math.max(0,stock(prod(c.id))-units(c))});s.orders.push(o);s.sales+=o.total;s.cart=[];s.obs='';s.coupon='';save();return o};
const short=()=>{const m={};s.cart.forEach(c=>{m[c.id]=(m[c.id]||0)+units(c)});return Object.keys(m).filter(id=>!active(prod(+id))||m[id]>stock(prod(+id))).map(id=>prod(+id).name)};
const setStatus=(o,st)=>{const was=o.status,ts=new Date().toLocaleString('pt-BR');o.status=st;
 if(st==='Cancelado'&&was!=='Cancelado'&&!o.restocked&&o.items.every(i=>i.n!=null)){o.items.forEach(i=>{s.stock[i.id]=stock(prod(i.id))+i.n});o.restocked=true;o.log.push(ts+' - Estoque devolvido');return 'Estoque devolvido'}
 if(was==='Cancelado'&&st!=='Cancelado'&&o.restocked){o.items.forEach(i=>{s.stock[i.id]=Math.max(0,stock(prod(i.id))-i.n)});o.restocked=false;o.log.push(ts+' - Estoque reservado novamente');return 'Estoque reservado novamente'}
 return ''};
const CFG={NTFY:'',EJ:{service:'',template:'',key:''}};
const addrStr=a=>a&&a.street?`${a.street}, ${a.num}${a.comp?' - '+a.comp:''}, ${a.district}, ${a.city}/${a.uf} - CEP ${a.cep}`:'';
const notify=o=>{const body=`Cliente: ${o.name} (${o.phone})\nEntrega: ${fd(o.date)}, ${slot(o.time)}\nEndereço: ${o.address}\n\nItens:\n${lines(o)}\n\nTotal: ${R(o.total)}${o.notes?'\nObs: '+o.notes:''}`;
 if(CFG.NTFY)try{fetch('https://ntfy.sh/'+CFG.NTFY,{method:'POST',headers:{Title:'Novo pedido #'+o.id,Priority:'high',Tags:'bell,cake'},body}).catch(()=>{})}catch(e){}
 const e=CFG.EJ;if(e.service&&e.template&&e.key)try{fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:e.service,template_id:e.template,user_id:e.key,template_params:{to_email:o.email,to_name:o.name,order_id:o.id,message:msgConfirm(o)}})}).catch(()=>{})}catch(x){}};
const kpis=()=>{const act=s.orders.filter(o=>!['Entregue','Cancelado'].includes(o.status));const val=s.orders.filter(o=>o.status!=='Cancelado');return{fat:6480+s.sales,act:act.length,ticket:val.length?val.reduce((a,o)=>a+o.total,0)/val.length:0,crit:D.P.filter(p=>stock(p)<=3).length}};
return{WA,EMAIL,msgToShop,setStatus,short,slot,s,save,reset,R,fd,prod,price,active,stock,unit,units,label,sub,disc,frete,total,cnt,today,days,lines,wa,addCart,maxQ,msgConfirm,TPL,STEPS,stepIdx,createOrder,kpis,ou,FRETE,FREE,COUPON,CFG,addrStr,notify};
})();
