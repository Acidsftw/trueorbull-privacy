// Filled in when the game is public in that store. An empty one is not shown.
const STORE={ios:'',android:''};
const A='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',q=new URLSearchParams(location.search);
// The preview was in the language of the sender; whoever opens it reads their own.
const lang=(navigator.languages||[navigator.language]).map(x=>x.slice(0,2)).find(x=>WORDS[x])||document.documentElement.lang,t=WORDS[lang];
document.documentElement.lang=lang;
// Only what has exactly the right shape gets any further, whatever the link says.
const ok=(k,r)=>{const v=q.get(k)||'';return r.test(v)?v:''};
const code=ok('c',/^[2-9A-HJ-NP-Z]{8}$/),day=ok('d',/^20\d{6}$/),marks=ok('m',/^[01]{10}$/),fact=ok('f',/^[a-z]{2,20}(_[a-z]{1,20}){0,2}_\d{3}$/),mode=ok('g',/^[a-z_]{2,20}$/),score=ok('s',/^\d{1,6}$/);
// 0 duel · 1 the answer to a duel · 2 daily challenge · 3 one fact · 4 a score
let kind=0,n=null,path='duel';
if(code){let x=0n;for(const c of [...code].reverse())x=x<<5n|BigInt(A.indexOf(c));const v=Number(x>>11n&15n);if(v<=10)n=v;kind=q.get('r')==='1'&&n!==null?1:0;path='duel?c='+code}
else if(day&&marks){kind=2;n=[...marks].filter(x=>x==='1').length;path='daily?d='+day+'&m='+marks}
else if(fact){kind=3;path='fact?f='+fact}
else if(mode&&score){kind=4;n=Number(score).toLocaleString(lang);path='beat?g='+mode+'&s='+score}
// Text only ever goes in as text.
const el=(tag,cls,text,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;e.append(...kids);return e};
const main=document.getElementById('main');
const pic=el('img');pic.src='../../raccoon.png';pic.alt='';
const go=el('a','go',t.go);go.href='trueorbull://open/'+path;
main.append(el('h1','','True or Bull?'),
  el('section','card',null,el('div','big',t.kinds[kind][0]),el('p','',kind===3?t.kinds[3][1]:n===null?t.ten:t.kinds[kind][1].replace('{n}',n)),pic),go);

// Three facts without the game. The same link brings the same three, so two can talk about them.
let seed=7;for(const c of location.search)seed=(seed*31+c.charCodeAt(0))%9973;
const left=t.facts.slice(),three=[];while(three.length<3)three.push(...left.splice(seed=(seed*17+5)%left.length,1));
if(new Set(three.map(f=>f[0])).size<2)three[2]=left.find(f=>f[0]!==three[0][0]);
const taste=el('section','');taste.style.cssText='display:flex;flex-direction:column;gap:14px';main.append(taste);
let at=0,right=0;
function ask(){
  const [truth,claim,story]=three[at],box=el('div','fact',null,el('p','',claim)),pair=el('div','pair');
  for(const v of [0,1]){const b=el('button','word '+(v?'yes':'no'),v?t.true:t.lie);b.onclick=()=>tell(v===truth);pair.append(b)}
  taste.replaceChildren(el('h2','',t.tryHead),box,pair);
}
function tell(good){
  const [truth,claim,story]=three[at],cut=story.search(/[.!?。！？](?=\s|$|[^\s.\d])/)+1,box=el('div','fact');
  if(good)right++;
  box.setAttribute('role','status');
  box.append(el('div','v '+(truth?'yes':'no'),(truth?t.true:t.lie)+'.',el('small','',good?t.right:t.fooled)),el('p','old'+(truth?'':' lie'),claim),el('p','head',story.slice(0,cut)),el('p','more',story.slice(cut).trim()));
  const b=el('button','next',t.next);b.onclick=()=>{++at<3?ask():end();taste.scrollIntoView({behavior:'smooth'})};
  taste.replaceChildren(el('h2','',(at+1)+' / 3'),box,b);b.focus({preventScroll:true});
}
function end(){taste.replaceChildren(el('div','fact',null,el('div','v '+(right>1?'yes':'no'),t.score.replace('{n}',right)),el('p','more',t.more)));shop.classList.add('hint')}
ask();

const shop=el('section','new',null,el('b','',t.missing),el('span','',t.again));main.append(shop);
const android=/Android/i.test(navigator.userAgent),apple=/iPhone|iPad|Macintosh/i.test(navigator.userAgent);
for(const [k,u] of Object.entries(STORE))if(u&&!(k==='ios'?android:apple)){const a=el('a','',k==='ios'?'App Store':'Google Play');a.href=u;shop.append(a)}
if(code){const shown=code.slice(0,4)+'-'+code.slice(4),b=el('button','',t.copy);
  b.onclick=()=>navigator.clipboard.writeText(shown).then(()=>b.textContent=t.copied,()=>{});
  shop.append(el('span','',t.type),el('div','code',shown),b)}
// Still here a moment after the tap: the game is not on this phone, but three facts are.
go.onclick=()=>setTimeout(()=>{if(!document.hidden)taste.scrollIntoView({behavior:'smooth'})},1500);
