const db=supabase.createClient('https://avrsjtzqrxgjvprlsozv.supabase.co','sb_publishable_LCPE5HPRBP801iEuwopTFQ_5CdplqMl');
const $=id=>document.getElementById(id), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let user,tab='home',rows=[],results=[],editing=null;const msg=t=>$('msg').textContent=t;function check(r){if(r.error)throw Error(r.error.message);return r.data}function run(fn){return async(...a)=>{try{msg('');await fn(...a)}catch(e){msg(e.message)}}}const money=n=>Number(n||0).toLocaleString('ko-KR');
const table=()=>tab==='wishlist'?'wishlist':'goods';
const titles={home:'',goods:'내 굿즈',owned:'소장 여부 확인',history:'구매 기록',random:'랜덤 굿즈',wishlist:'위시리스트',stats:'통계',settings:'설정'};
const countGoods=g=>g.reduce((n,r)=>n+Number(r.quantity||0),0);
const totalSpend=g=>g.reduce((n,r)=>n+Number(r.total_price_krw||0),0);
const categories=['피규어','아크릴','지류','자석','인형','기타'];
const norm=v=>String(v??'').trim().normalize('NFKC').replace(/\s+/g,' ').toLowerCase();
const currencyCode=v=>String(v??'').trim().toUpperCase();
const units={KRW:'1원',JPY:'100엔',USD:'1달러',TWD:'1대만달러',CNY:'1위안',EUR:'1유로',HKD:'1홍콩달러'};
const basis=c=>currencyCode(c)==='JPY'?100:1;
function shownRate(code,stored){if(currencyCode(code)==='KRW')return 1;if(stored==null||stored==='')return '';return Number((Number(stored)*basis(code)).toFixed(6))}
function storedRate(code,entered){if(currencyCode(code)==='KRW')return 1;let value=Number(entered)/basis(code);if(!Number.isFinite(value)||value<=0)throw Error('환율을 0보다 크게 입력하세요.');let rate=Number(value.toFixed(6));if(rate<=0||rate>=100000000)throw Error('입력한 환율이 저장 가능한 범위를 벗어났습니다.');return rate}
function currencyLabel(code){let c=currencyCode(code);return units[c]||'1 '+(c||'외화 단위')}
function matchesChar(r,c){return r.character_name===c||results.some(x=>x.goods_id===r.id&&x.character_name===c)}
function categoryOf(r){return categories.includes(r.goods_category)?r.goods_category:'unclassified'}
// Optional starter selections. They do not create collection records or change existing names.
const starterSeries=[
 {title:'나의 히어로 아카데미아',aliases:['히로아카','나히아','My Hero Academia','僕のヒーローアカデミア'],chars:[['쇼토','토도로키 쇼토','토도로키'],['데쿠','미도리야 이즈쿠','미도리야'],['바쿠고','바쿠고 카츠키'],['올마이트'],['우라라카','우라라카 오챠코'],['아이자와','아이자와 쇼타'],['호크스'],['다비'],['토가 히미코','토가'],['시가라키 토무라','시가라키'],['키리시마 에이지로','키리시마']]},
 {title:'귀멸의 칼날',aliases:['귀칼','Demon Slayer','鬼滅の刃'],chars:[['아카자'],['탄지로','카마도 탄지로'],['네즈코','카마도 네즈코'],['렌고쿠','렌고쿠 쿄쥬로'],['젠이츠','아가츠마 젠이츠'],['이노스케','하시비라 이노스케'],['기유','토미오카 기유'],['시노부','코쵸 시노부'],['무잔','키부츠지 무잔'],['무이치로','토키토 무이치로'],['미츠리','칸로지 미츠리']]},
 {title:'하이큐!!',aliases:['하이큐','Haikyu','Haikyuu','ハイキュー!!'],chars:[['오이카와','오이카와 토오루'],['히나타','히나타 쇼요'],['카게야마','카게야마 토비오'],['쿠로오','쿠로오 테츠로'],['켄마','코즈메 켄마'],['이와이즈미','이와이즈미 하지메'],['보쿠토','보쿠토 코타로'],['아카아시','아카아시 케이지'],['아츠무','미야 아츠무'],['오사무','미야 오사무']]},
 {title:'주술회전',aliases:['주술 회전','Jujutsu Kaisen','呪術廻戦'],chars:[['고죠','고죠 사토루'],['게토','게토 스구루'],['이타도리','이타도리 유지'],['후시구로','후시구로 메구미'],['노바라','쿠기사키 노바라'],['스쿠나','료멘 스쿠나'],['나나미','나나미 켄토'],['토지','후시구로 토지'],['옷코츠','옷코츠 유타']]},
 {title:'치이카와',aliases:['먼작귀','Chiikawa','ちいかわ'],chars:[['치이카와'],['하치와레'],['우사기'],['모몽가'],['랏코'],['쿠리만쥬'],['시사'],['카니']]},
 {title:'은혼',aliases:['Gintama','銀魂'],chars:[['긴토키','사카타 긴토키'],['카츠라','카츠라 코타로'],['카구라'],['신파치'],['히지카타'],['오키타'],['엘리자베스'],['사다하루']]},
 {title:'스파이 패밀리',aliases:['스파이패밀리','SPY×FAMILY','SPY FAMILY'],chars:[['아냐','아냐 포저'],['로이드','로이드 포저'],['요르','요르 포저'],['본드'],['다미안']]},
 {title:'원피스',aliases:['ONE PIECE','ワンピース'],chars:[['루피','몽키 D. 루피'],['조로','롤로노아 조로'],['나미'],['상디'],['쵸파'],['로빈'],['에이스'],['로우'],['샹크스']]},
 {title:'명탐정 코난',aliases:['코난','Detective Conan','名探偵コナン'],chars:[['코난','에도가와 코난'],['신이치','쿠도 신이치'],['란','모리 란'],['하이바라','하이바라 아이'],['괴도 키드','키드'],['아무로','아무로 토오루'],['아카이','아카이 슈이치']]},
 {title:'체인소 맨',aliases:['체인소맨','Chainsaw Man','チェンソーマン'],chars:[['덴지'],['포치타'],['파워'],['마키마'],['아키','하야카와 아키'],['레제']]},
 {title:'나루토',aliases:['NARUTO','ナルト'],chars:[['나루토','우즈마키 나루토'],['사스케','우치하 사스케'],['사쿠라','하루노 사쿠라'],['카카시','하타케 카카시'],['이타치','우치하 이타치'],['가아라']]},
 {title:'헌터×헌터',aliases:['헌터헌터','헌터 X 헌터','Hunter x Hunter'],chars:[['곤','곤 프릭스'],['키르아','키르아 조르딕'],['크라피카'],['레오리오'],['히소카'],['클로로']]}
];
const nameKey=v=>norm(v).replace(/[^\p{L}\p{N}]+/gu,'');
function sameName(a,b){return nameKey(a)===nameKey(b)}
function seriesMatches(series,work){return [series.title,...series.aliases].some(alias=>sameName(alias,work))}
function mergeStarterNames(saved,groups){let out=[...saved];for(let group of groups){let choices=Array.isArray(group)?group:[group];if(!out.some(existing=>choices.some(alias=>sameName(existing,alias))))out.push(choices[0])}return out}
function buildNameCatalog(goods,wishes,opened){
  const workCounts=new Map(),characterCounts=new Map(),parents=new Map(goods.map(g=>[g.id,g]));
  function addCount(map,name){if(name==null||String(name).trim()==='')return;map.set(name,(map.get(name)||0)+1)}
  function addCharacter(work,name){let key=work||'';if(!characterCounts.has(key))characterCounts.set(key,new Map());addCount(characterCounts.get(key),name)}
  for(let r of [...goods,...wishes]){addCount(workCounts,r.work_name);addCharacter(r.work_name,r.character_name)}
  for(let result of opened){let parent=parents.get(result.goods_id);if(parent)addCharacter(parent.work_name,result.character_name)}
  const ranked=map=>[...map.entries()].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),'ko')).map(entry=>entry[0]);
  const works=ranked(workCounts),characters=new Map([...characterCounts.entries()].map(([w,c])=>[w,ranked(c)]));
  for(let series of starterSeries){
    let matches=works.filter(w=>seriesMatches(series,w));if(!matches.length){works.push(series.title);matches=[series.title]}
    for(let work of matches)characters.set(work,mergeStarterNames(characters.get(work)||[],series.chars))
  }
  return {works,characters};
}
async function getNameCatalog(){let [goods,wishes,opened]=await Promise.all([allRows('goods'),allRows('wishlist'),allRows('random_results')]);return buildNameCatalog(goods,wishes,opened)}
function pickerHTML(key,label,fieldName){return `<div class="name-picker"><label>${label}<select id="${key}Choice"></select></label><div class="quick-names" id="${key}Quick" aria-label="${label} 빠른 선택"></div><div class="new-name" id="${key}NewWrap" hidden><label>새 ${label}<input id="${key}New" type="text" autocomplete="off" placeholder="${label} 직접 입력"></label></div><input type="hidden" name="${fieldName}" id="${key}Value"></div>`}
function namePicker(key,label,initialOptions,initialValue,onValue=()=>{},required=false){
  let select=$(key+'Choice'),input=$(key+'New'),wrap=$(key+'NewWrap'),hidden=$(key+'Value'),quick=$(key+'Quick'),options=[],previous=null;
  function getValue(){if(select.value==='new'){let entered=input.value.trim();return options.find(n=>norm(n)===norm(entered))||entered}if(select.value.startsWith('v:'))return options[Number(select.value.slice(2))]||'';return ''}
  function paintQuick(){
    if(!quick)return;
    quick.innerHTML=options.slice(0,6).map((name,i)=>`<button type="button" data-pick="v:${i}" aria-pressed="${select.value==='v:'+i}" class="${select.value==='v:'+i?'chosen':''}">${esc(name)}</button>`).join('')+'<button type="button" data-pick="new" class="add-name">＋ 직접 추가</button>';
  }
  function sync(){
    let isNew=select.value==='new';wrap.hidden=!isNew;input.disabled=!isNew;input.required=isNew;input.setCustomValidity(isNew&&!input.value.trim()?'이름을 입력하세요.':'');let value=getValue();hidden.value=value;
    if(required)select.setCustomValidity(value||isNew?'':label+'을 선택하세요.');
    paintQuick();
    if(value!==previous){previous=value;onValue(value)}
  }
  function setOptionsFor(next,selected=''){
    options=[...new Set((next||[]).filter(v=>v!=null&&String(v).trim()!==''))];select.innerHTML=`<option value="">${label} 선택${required?'':' (선택사항)'}</option>`+options.map((name,i)=>`<option value="v:${i}">${esc(name)}</option>`).join('')+`<option value="new">＋ 새 ${label} 추가</option>`;
    let i=options.indexOf(selected);select.value=i>=0?'v:'+i:selected?'new':'';input.value=i<0?selected:'';sync()
  }
  select.onchange=()=>{sync();if(select.value==='new')input.focus()};input.oninput=sync;
  if(quick)quick.onclick=e=>{let button=e.target.closest('button[data-pick]');if(!button)return;select.value=button.dataset.pick;select.onchange()};
  setOptionsFor(initialOptions,initialValue||'');
  return {setOptions:setOptionsFor,value:getValue};
}
function namesForWork(catalog,work){let saved=catalog.characters.get(work);if(saved)return saved;let series=starterSeries.find(s=>seriesMatches(s,work));return series?mergeStarterNames([],series.chars):[]}
function attachRecordNamePickers(catalog,r){
 let work=r.work_name||'',character=r.character_name||'',cp=null;
 function namesFor(w){return namesForWork(catalog,w)}
 // Populate character choices with the record's original work first, preserving old values.
 cp=namePicker('characterPicker','캐릭터명',namesFor(work),character);
 namePicker('workPicker','작품명',catalog.works,work,next=>{
   if(next===work)return;
   work=next;cp.setOptions(namesFor(next),'')
 });
}
let editorVersion=0,formMode='record',resultParent=null;
function cancelEditor(){editorVersion++;$('editor').hidden=true}
function showEditorLoading(){
 $('editor').hidden=false;$('editor').innerHTML='<div class="editor-loading" role="status">작품 및 캐릭터 목록을 불러오는 중…</div><button type="button" id="cancel" class="secondary">취소</button>';$('cancel').onclick=cancelEditor;
}

function duplicateMatches(p,owned){return owned.filter(g=>g.id!==editing&&norm(g.goods_name)===norm(p.goods_name)&&norm(g.work_name)===norm(p.work_name)&&(!g.goods_category||!p.goods_category||g.goods_category===p.goods_category)&&(!p.character_name||!g.character_name||norm(g.character_name)===norm(p.character_name)||g.item_type==='랜덤'))}
function setOptions(id,label,options){let el=$(id),old=el.value;el.innerHTML='<option value="">'+label+'</option>'+options.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');el.value=options.includes(old)?old:''}
function availableRows(){return rows.filter(r=>tab!=='random'||r.item_type==='랜덤')}
function refreshFilters(){let base=availableRows(),works=[...new Set(base.map(r=>r.work_name).filter(Boolean))].sort();setOptions('workfilter','전체 작품',works);let work=$('workfilter').value, scoped=base.filter(r=>!work||r.work_name===work),ids=new Set(scoped.map(r=>r.id));let chars=[...new Set([...scoped.map(r=>r.character_name),...results.filter(r=>ids.has(r.goods_id)).map(r=>r.character_name)].filter(Boolean))].sort();setOptions('charfilter','전체 캐릭터',chars)}

function shortWon(n){return '₩'+new Intl.NumberFormat('ko-KR',{notation:n>=1000000?'compact':'standard',maximumFractionDigits:1}).format(n)}
async function allRows(name){let all=[];for(let offset=0;;offset+=500){let part=check(await db.from(name).select('*').order('id').range(offset,offset+499));all.push(...part);if(part.length<500)break;}return all.sort((a,b)=>(b.created_at||'').localeCompare(a.created_at||''))}
async function loadHome(){let [g,w]=await Promise.all([allRows('goods'),allRows('wishlist')]);if(tab!=='home')return;$('homeCount').textContent=money(countGoods(g));$('homeSpend').textContent=shortWon(totalSpend(g));$('homeSpend').title='₩'+money(totalSpend(g));$('homeWishes').textContent=money(w.filter(r=>r.status!=='구매 완료').length);}
function showScreen(){const list=['goods','wishlist','history','random','owned'].includes(tab);$('homeDash').hidden=tab!=='home';$('pageTitle').hidden=tab==='home';$('pageTitle').textContent=titles[tab];$('tools').hidden=!list;$('grid').hidden=!list;$('grid').classList.toggle('history',tab==='history');$('add').hidden=['stats','settings','owned'].includes(tab);document.querySelectorAll('[data-tab]').forEach(b=>{let active=b.dataset.tab===(['history','random','owned'].includes(tab)?'goods':tab);b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});}
let navVersion=0,renderVersion=0;
async function navigate(next,query=''){navVersion++;renderVersion++;editorVersion++;tab=next;$('editor').hidden=true;if($('detail').open)$('detail').close();$('search').value=query;$('workfilter').value='';$('charfilter').value='';$('categoryfilter').value='';$('sort').value=next==='history'?'date':'new';rows=[];results=[];$('grid').innerHTML='';$('extra').innerHTML='';showScreen();window.scrollTo(0,0);await load();}

function photoPaths(r){return [...new Set([r.photo_path,...(r.extra_photo_paths||[])].filter(Boolean))].slice(0,4)}
let keptPhotos=[],pendingPhotos=[];
function setupPhotos(r){keptPhotos=photoPaths(r);pendingPhotos=[];let input=$('photoInput');function draw(){let box=$('photoList');box.replaceChildren();[...keptPhotos.map((p,i)=>({p,i})),...pendingPhotos.map((f,i)=>({f,i}))].forEach(({p,f,i})=>{let item=document.createElement('div'),im=document.createElement('img'),b=document.createElement('button');im.alt='사진';if(f){let u=URL.createObjectURL(f);im.onload=im.onerror=()=>URL.revokeObjectURL(u);im.src=u}else photo(p).then(u=>im.src=u).catch(()=>{});b.type='button';b.textContent='삭제';b.onclick=()=>{(f?pendingPhotos:keptPhotos).splice(i,1);draw()};item.append(im,b);box.append(item)});$('photoCount').textContent=(keptPhotos.length+pendingPhotos.length)+'/4장';}input.onchange=()=>{let files=[...input.files];input.value='';if(keptPhotos.length+pendingPhotos.length+files.length>4){msg('사진은 최대 4장까지 등록할 수 있습니다.');return}if(files.some(f=>!f.type.startsWith('image/')||f.size>10*1024*1024)){msg('10MB 이하 이미지 파일을 선택하세요.');return}pendingPhotos.push(...files);msg('');draw()};draw()}
async function photo(path){if(!path)return '';return check(await db.storage.from('goods-photos').createSignedUrl(path,3600)).signedUrl}async function upload(file){if(!file?.size)return null;if(!file.type.startsWith('image/')||file.size>10*1024*1024)throw Error('10MB 이하 이미지 파일을 선택하세요.');let path=user.id+'/'+crypto.randomUUID();check(await db.storage.from('goods-photos').upload(path,file,{contentType:file.type}));return path}
function filtered(){let q=norm($('search').value),w=$('workfilter').value,c=$('charfilter').value,k=$('categoryfilter').value;
let list=availableRows().filter(r=>(!w||r.work_name===w)&&(!c||matchesChar(r,c))&&(!k||categoryOf(r)===k)&&[r.work_name,r.character_name,r.goods_name,r.purchase_store,r.store_name,r.goods_category,...results.filter(x=>x.goods_id===r.id).map(x=>x.character_name)].map(norm).join(' ').includes(q));
let sort=$('sort').value;if(sort==='date')list.sort((a,b)=>(b.purchase_date||'').localeCompare(a.purchase_date||''));if(sort==='price')list.sort((a,b)=>Number(b.total_price_krw??b.selling_price??0)-Number(a.total_price_krw??a.selling_price??0));return list}
function labeledPrice(n,code){
 if(n==null||n===''||!Number.isFinite(Number(n)))return '미입력';
 const c=currencyCode(code||'KRW'),symbols={KRW:'₩',JPY:'¥',USD:'US$',CNY:'CN¥',TWD:'NT$',EUR:'€',HKD:'HK$'};
 return (symbols[c]||c+' ')+Number(n).toLocaleString('ko-KR',{maximumFractionDigits:2});
}
function wishPrice(r){return `<div class="wish-price"><div><span>판매가</span><strong>${esc(labeledPrice(r.selling_price,r.currency))}</strong></div>${r.target_price!=null&&r.target_price!==''?`<div class="target-price"><span>희망가</span><strong>${esc(labeledPrice(r.target_price,r.currency))}</strong></div>`:''}</div>`}
function card(r,url,shared=false){let rr=r.results||results.filter(x=>x.goods_id===r.id);return `<article class="card" ${shared?'':`data-id="${esc(r.id)}" tabindex="0" role="button" aria-label="${esc(r.goods_name)} 상세"`}>${url?`<img src="${esc(url)}" alt="굿즈 사진">`:'<div class="placeholder">MY GOODS</div>'}<small>${esc(r.work_name)} · ${esc(r.character_name)}</small><h3>${esc(r.goods_name)}</h3>${!shared&&photoPaths(r).length>1?`<small>사진 ${photoPaths(r).length}장</small>`:''}${!shared?`<div class="category-note">${esc(r.goods_category||'미분류')}</div>`:''}<p>${r.quantity?esc(r.quantity)+'개 · ':''}${esc(r.purchase_store||r.store_name)} ${esc(r.purchase_date)}</p>${rr.map(x=>`<small>${esc(x.character_name)} × ${esc(x.quantity)}</small><br>`).join('')}${shared?'':`${tab==='wishlist'?wishPrice(r):`<p class="full">${esc(r.currency)} ${money(r.purchase_amount??r.selling_price)} ${r.total_price_krw!=null?' / ₩'+money(r.total_price_krw):''}</p>`}<small class="full private-note">${esc(r.memo)}</small><div class="actions"><button data-edit="${r.id}">수정</button><button data-delete="${r.id}" class="secondary">삭제</button>${table()==='goods'&&r.item_type==='랜덤'?`<button data-result="${r.id}">개봉 기록</button>`:''}</div>`}</article>`}
async function render(){const version=++renderVersion;showScreen();$('grid').innerHTML='';$('extra').innerHTML='';if(tab==='home'){await loadHome();return;}if(tab==='settings'){renderSettings();return;}if(tab==='stats'){let g=await allRows('goods');if(version!==renderVersion)return;let total=totalSpend(g);let count=countGoods(g);$('extra').innerHTML=`<div class="panel"><h2>총 지출 ₩${money(total)}</h2>소장 수량 ${count}개</div>`;for(let [label,key] of [['작품별','work_name'],['캐릭터별 (랜덤 구매는 별도)','character_name'],['월별','purchase_date'],['구매처별','purchase_store'],['통화별 결제액','currency']]){let m=Object.create(null);for(let r of g){let k=key==='purchase_date'?r[key]?.slice(0,7):key==='character_name'&&r.item_type==='랜덤'?'랜덤 구매':r[key];k=k||'미분류';m[k]=(m[k]||0)+Number(key==='currency'?r.purchase_amount:r.total_price_krw)}$('extra').innerHTML+=`<div class="panel"><h3>${label}</h3>${Object.entries(m).map(([k,v])=>`<p>${esc(k)} — ${key==='currency'?'':'₩'}${money(v)}</p>${key==='currency'?'':`<div class="bar" style="width:${Math.max(0,Math.min(100,v/Math.max(1,...Object.values(m))*100))}%"></div>`}`).join('')}</div>`}return}let list=filtered();$('resultCount').textContent=tab==='owned'?'검색 결과 '+money(list.length)+'건 · 사진을 눌러 소장 정보 확인':money(list.length)+'건';let html=await Promise.all(list.map(async r=>card(r,await photo(r.photo_path).catch(()=>''))));if(version!==renderVersion)return;$('grid').innerHTML=html.join('')||(tab==='owned'?'<p class="empty">일치하는 소장품이 없어요. 다른 검색어나 필터로도 확인해 보세요.</p>':'<p class="empty">일치하는 굿즈가 없습니다.</p>')}
async function load(){let v=navVersion;if(['goods','random','history','wishlist','owned'].includes(tab)){let t=table();let [r,rr]=await Promise.all([allRows(t),t==='goods'?allRows('random_results'):Promise.resolve([])]);if(v!==navVersion)return;rows=r;results=rr;refreshFilters();}await render();}
const field=(n,l,t='text',v='',req=false)=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${req?'required':''} ${t==='number'?'min="0" step="any" inputmode="decimal"':''}></label>`;
async function edit(r={}){
 const request=++editorVersion,nav=navVersion;showEditorLoading();let catalog;try{catalog=await getNameCatalog()}catch(e){if(request===editorVersion&&nav===navVersion)cancelEditor();throw e}if(request!==editorVersion||nav!==navVersion)return;
 formMode='record';resultParent=null;editing=r.id||null;let w=tab==='wishlist';$('editor').hidden=false;
 let code=currencyCode(r.currency||'KRW');
 let categorySelect=`<label>굿즈 종류<select name="goods_category" ${editing?'':'required'}><option value="">${editing?'미분류':'종류 선택'}</option>${categories.map(k=>`<option ${r.goods_category===k?'selected':''}>${k}</option>`).join('')}</select></label>`;
 let currencyInput=`<label>결제 통화<input name="currency" value="${esc(code)}" list="currencies" maxlength="3" autocomplete="off" autocapitalize="characters" required pattern="[A-Za-z]{3}"><datalist id="currencies"><option value="KRW">원화</option><option value="JPY">엔화</option><option value="USD">미국 달러</option><option value="CNY">중국 위안</option><option value="TWD">대만 달러</option><option value="EUR">유로</option><option value="HKD">홍콩 달러</option></datalist></label>`;
 $('editor').innerHTML=`<h2>${editing?'수정':w?'위시리스트 등록':'새 굿즈 등록'}</h2>${field('goods_name','상품명','text',r.goods_name,true)}${pickerHTML('workPicker','작품명','work_name')}${pickerHTML('characterPicker','캐릭터명','character_name')}${categorySelect}${w?field('store_name','판매처','text',r.store_name)+currencyInput+field('selling_price','판매가','number',r.selling_price)+field('target_price','희망가','number',r.target_price)+field('purchase_url','구매 링크','url',r.purchase_url):`<label>유형<select name="item_type"><option>일반</option><option ${(r.item_type==='랜덤'||(!r.id&&tab==='random'))?'selected':''}>랜덤</option></select></label>`+field('purchase_date','구매일','date',r.purchase_date||new Date().toISOString().slice(0,10))+field('purchase_store','구매처','text',r.purchase_store)+currencyInput+field('purchase_amount','총 결제 금액 (수량 전체)','number',r.purchase_amount??0,true)+field('quantity','구매 수량','number',r.quantity??1,true)+`<div id="rateWrap"><label><span id="rateText">환율</span><input name="rate_input" type="number" min="0" step="any" inputmode="decimal" value="${esc(shownRate(code,r.exchange_rate_to_krw))}" required></label></div><div class="rate-preview"><span>원화 환산 금액</span><strong id="ratePreview">—</strong></div>`}<label>사진 (최대 4장)<input id="photoInput" type="file" accept="image/*" multiple></label><div id="photoCount"></div><div id="photoList" class="photo-list"></div><label>메모<textarea name="memo">${esc(r.memo)}</textarea></label><button>저장</button> <button type="button" id="cancel" class="secondary">취소</button>`;
 setupPhotos(r);
 attachRecordNamePickers(catalog,r);
 if(!w){
   let c=$('editor').elements.currency,rate=$('editor').elements.rate_input,amount=$('editor').elements.purchase_amount,previous=code;
   function sync(){
     let selected=currencyCode(c.value),kr=selected==='KRW';
     if(selected!==previous){rate.value=kr?'1':'';previous=selected}
     rate.readOnly=kr;rate.required=!kr;$('rateWrap').hidden=kr;
     $('rateText').textContent=currencyLabel(selected)+' = ?원';
     rate.placeholder=selected==='JPY'?'예: 900':selected==='USD'?'예: 1400':'원화 금액 입력';
     try{let v=storedRate(selected,rate.value),a=Number(amount.value);$('ratePreview').textContent=amount.value!==''&&Number.isFinite(a)&&a>=0?'₩'+money(Number((a*v).toFixed(2))):'—'}catch(_){$('ratePreview').textContent='—'}
   }
   c.addEventListener('input',sync);c.addEventListener('change',sync);rate.addEventListener('input',sync);amount.addEventListener('input',sync);sync();
 }
 $('cancel').onclick=cancelEditor;$('editor').scrollIntoView({behavior:'smooth'})
}
async function editRandomResult(r){
 if(!r)return;const request=++editorVersion,nav=navVersion;showEditorLoading();let catalog;
 try{catalog=await getNameCatalog()}catch(e){if(request===editorVersion&&nav===navVersion)cancelEditor();throw e}
 if(request!==editorVersion||nav!==navVersion)return;
 formMode='result';resultParent=r.id;editing=null;
 $('editor').innerHTML=`<h2>랜덤 개봉 결과</h2><div class="result-work">${esc(r.work_name||'작품 미등록')} · ${esc(r.goods_name)}</div>${pickerHTML('resultPicker','캐릭터명','character_name')}${field('quantity','획득 수량','number',1,true)}<button>저장</button> <button type="button" id="cancel" class="secondary">취소</button>`;
 namePicker('resultPicker','캐릭터명',namesForWork(catalog,r.work_name||''),'',()=>{},true);
 $('cancel').onclick=cancelEditor;$('editor').scrollIntoView({behavior:'smooth'});
}
$('editor').onsubmit=run(async e=>{
 e.preventDefault();let f=new FormData(e.target),p=Object.fromEntries(f),file=p.photo;delete p.photo;
 if(formMode==='result'){
   let name=String(p.character_name||'').trim(),quantity=Number(p.quantity);if(!name||!Number.isInteger(quantity)||quantity<1)throw Error('캐릭터명과 획득 수량을 확인하세요.');
   check(await db.from('random_results').insert({user_id:user.id,goods_id:resultParent,character_name:name,quantity}));cancelEditor();await load();return;
 }

 for(let k of ['purchase_amount','quantity','selling_price','target_price'])if(k in p)p[k]=p[k]===''?null:Number(p[k]);
 p.currency=currencyCode(p.currency);if(!/^[A-Z]{3}$/.test(p.currency))throw Error('통화 코드를 확인하세요.');
 p.goods_name=p.goods_name.trim();if(!p.goods_name)throw Error('상품명을 입력하세요.');
 p.goods_category=p.goods_category||null;if(p.goods_category&&!categories.includes(p.goods_category))throw Error('굿즈 종류를 확인하세요.');
 let t=table(),recordId=editing;
 if(t==='goods'){
   if(!Number.isInteger(p.quantity)||p.quantity<1||p.purchase_amount==null||!Number.isFinite(p.purchase_amount)||p.purchase_amount<0)throw Error('수량과 결제 금액을 확인하세요.');
   p.exchange_rate_to_krw=storedRate(p.currency,p.rate_input);delete p.rate_input;
   p.purchase_date=p.purchase_date||null;
 }
 if(!recordId){
   let owned=await allRows('goods'),matches=duplicateMatches(p,owned);
   if(matches.length&&!confirm('이미 소장 중인 비슷한 굿즈가 있습니다.\n'+matches.slice(0,3).map(g=>g.goods_name+' ('+g.quantity+'개)').join('\n')+'\n그래도 등록할까요?'))return;
 }
 let paths=[...keptPhotos];if(paths.length+pendingPhotos.length>4)throw Error('사진은 최대 4장입니다.');for(let f of pendingPhotos)paths.push(await upload(f));p.photo_path=paths[0]||null;p.extra_photo_paths=paths.slice(1);p.user_id=user.id;
 check(await(recordId?db.from(t).update(p).eq('id',recordId):db.from(t).insert(p)));cancelEditor();await load();
});
$('grid').onclick=run(async e=>{let b=e.target.closest('button');if(!b){let c=e.target.closest('[data-id]');if(c&&!$('detail').open){let r=rows.find(x=>x.id===c.dataset.id);let urls=await Promise.all(photoPaths(r).map(p=>photo(p).catch(()=>'')));$('detailBody').innerHTML=card(r,urls[0])+`<div class="detail-photos">${urls.slice(1).filter(Boolean).map(u=>`<img src="${esc(u)}" alt="추가 굿즈 사진">`).join('')}</div>`;$('detail').showModal()}return;}if($('detail').open)$('detail').close();if(b.dataset.edit)await edit(rows.find(r=>r.id===b.dataset.edit));if(b.dataset.delete&&confirm('삭제할까요?')){check(await db.from(table()).delete().eq('id',b.dataset.delete));await load()}if(b.dataset.result)await editRandomResult(rows.find(r=>r.id===b.dataset.result))});
$('detailBody').onclick=$('grid').onclick;$('closeDetail').onclick=()=>$('detail').close();$('grid').onkeydown=e=>{if(e.target.matches('[data-id]')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.click()}};$('workfilter').onchange=run(async()=>{refreshFilters();await render()});$('charfilter').onchange=run(render);$('categoryfilter').onchange=run(render);$('homeSearchForm').onsubmit=run(async e=>{e.preventDefault();await navigate('owned',$('homeSearch').value)});$('sort').onchange=run(render);$('add').onclick=run(async()=>{if(tab==='home')await navigate('goods');await edit()});$('search').oninput=run(render);document.querySelectorAll('[data-tab],[data-open]').forEach(b=>b.onclick=run(()=>navigate(b.dataset.tab||b.dataset.open)));$('login').onsubmit=run(async e=>{e.preventDefault();let f=new FormData(e.target);check(await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')}));await start()});$('signup').onclick=run(async()=>{let f=new FormData($('login'));if(!$('login').reportValidity())return;check(await db.auth.signUp({email:f.get('email'),password:f.get('password'),options:{emailRedirectTo:location.href.split('?')[0]}}));msg('가입 요청 완료. 이메일 인증이 필요한 경우 받은 편지함을 확인하세요.');await start()});
function renderSettings(){
 $('extra').innerHTML=`<div class="panel"><h3>내 계정</h3><p>${esc(user.email)}</p><button id="settingsLogout" class="secondary">로그아웃</button></div><div class="panel"><h3>회원 탈퇴</h3><p>계정, 굿즈, 사진, 랜덤 기록, 위시리스트가 영구 삭제됩니다. 복구할 수 없습니다.</p><form id="withdraw"><label>비밀번호 재확인<input name="password" type="password" required autocomplete="current-password"></label><label>회원탈퇴 문구 입력<input name="confirmation" required autocomplete="off" placeholder="회원탈퇴"></label><button style="background:#a52838;border-color:#a52838">회원 탈퇴</button></form></div>`;
 $('settingsLogout').onclick=run(async()=>{check(await db.auth.signOut());location.reload()});
 $('withdraw').onsubmit=run(async e=>{e.preventDefault();let form=e.target,f=new FormData(form);if(f.get('confirmation')!=='회원탈퇴')throw Error('회원탈퇴 문구를 정확히 입력하세요.');if(!confirm('모든 개인 데이터와 계정을 영구 삭제할까요?'))return;let button=form.querySelector('button');button.disabled=true;try{let id=user.id;let auth=check(await db.auth.signInWithPassword({email:user.email,password:f.get('password')}));if(auth.user?.id!==id)throw Error('계정 확인 실패');let bucket=db.storage.from('goods-photos');async function clearFolder(prefix){for(;;){let entries=check(await bucket.list(prefix,{limit:100,offset:0}));if(!entries.length)return;let files=[];for(let entry of entries){let path=prefix+'/'+entry.name;if(entry.id)files.push(path);else await clearFolder(path)}if(files.length)check(await bucket.remove(files));}}await clearFolder(id);check(await db.rpc('delete_my_account'));await db.auth.signOut({scope:'local'});location.replace(location.pathname);}finally{button.disabled=false}});
}
async function start(){if(new URLSearchParams(location.search).has('share')){ $('public').hidden=false;$('publicgrid').textContent='공유 기능이 종료되었습니다.';return;}user=check(await db.auth.getSession()).session?.user;$('auth').hidden=!!user;$('app').hidden=!user;if(user)await navigate('home');}run(start)();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
