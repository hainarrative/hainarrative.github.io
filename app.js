'use strict';
const EN = {
  "overview": "Overview",
  "corpus": "Paper list",
  "space": "Design space",
  "codebook": "Codebook",
  "resources": "Sources & data",
  "coverage": "Papers per code · Each paper is counted once per code.",
  "filters": "Filter papers",
  "reset": "Reset",
  "year": "Publication year",
  "allYears": "All years",
  "narrative": "Story element",
  "task": "Writing task",
  "input": "Writer input",
  "support": "AI support",
  "control": "Control",
  "outcome": "Outcome",
  "method": "Method",
  "why": "Why",
  "timing": "Timing",
  "search": "Search titles, authors, or keywords…",
  "sortNewest": "Newest first",
  "sortOldest": "Oldest first",
  "sortTitle": "Title A–Z",
  "sortId": "Paper ID",
  "export": "Export results",
  "grid": "Card view",
  "table": "Table view",
  "showing": "Showing",
  "of": "of",
  "results": "papers",
  "details": "View details",
  "compare": "Compare",
  "pending": "Title not provided",
  "sourceMissing": "Authors not provided",
  "noResults": "No papers match these filters",
  "noResultsDesc": "Try a broader search or remove a filter.",
  "close": "Close",
  "abstract": "Abstract",
  "workflowsTab": "WORKFLOW",
  "findingsTab": "FINDING",
  "whyTab": "WHY",
  "paperLink": "Open publication",
  "copyCitation": "Copy citation",
  "copied": "BibTeX citation copied",
  "copyFail": "Copy is unavailable in this browser. Please use the DOI link.",
  "unknown": "Not available",
  "noRecords": "No records",
  "evidence": "Evidence location",
  "writer": "Writer action",
  "ai": "AI action",
  "output": "AI output",
  "decision": "Writer decision",
  "later": "Later generation",
  "work": "Narrative work",
  "interface": "Interface",
  "scope": "Finding scope",
  "construct": "Specific construct",
  "evaluator": "Evaluator",
  "sample": "Sample",
  "comparator": "Comparator",
  "measure": "Measure",
  "finding": "Reported finding",
  "limitations": "Limitations",
  "problem": "Problem stated",
  "compareLimit": "Choose up to three papers to compare.",
  "selectedPapers": "papers selected",
  "clear": "Clear",
  "compareNow": "Compare papers",
  "paper": "Publication",
  "metadata": "Bibliographic metadata",
  "recordedPapers": "Papers with this code",
  "bookSearch": "Search all codes…",
  "include": "Include",
  "exclude": "Exclude",
  "example": "Example",
  "where": "Where",
  "rq": "RQ",
  "unit": "Unit",
  "sourceTitle": "Sources",
  "unitsTitle": "Units of analysis",
  "downloadsTitle": "Downloads",
  "downloadJson": "Download structured data (JSON)",
  "downloadCsv": "Download paper catalogue (CSV)",
  "back": "Back to collection",
  "page": "Page",
  "previous": "Previous",
  "next": "Next",
  "code": "Code",
  "definition": "Definition",
  "loadError": "The collection could not be loaded. Please reload the page.",
  "display": "Display",
  "countUnit": "papers",
  "bookEmpty": "No matching codes",
  "total": "Total",
  "yearMissing": "Year unreported",
  "maturity": "Design basis / maturity",
  "direction": "Direction",
  "basis": "Evidence basis",
  "recordFilter": "Showing coded records for",
  "viewAllRecords": "Show all records",
  "papers": "Papers",
  "problems": "Creative problems",
  "workflows": "Authoring activities",
  "findings": "Reported findings",
  "empirical": "Empirical findings",
  "source": "Problem source",
  "status": "Status",
  "missing": "This code appears in the coding records. The codebook gives no definition.",
  "fullSet": "All coding records",
  "chart": "Papers",
  "design": "Design basis / maturity",
  "compareWith": "Comparator",
  "evidenceType": "Primary data",
  "result": "Finding direction",
  "reviewer": "Evaluator"
};
Object.assign(EN,MATRIX_EN);
let data,defs={};
const state={empirical:false,q:'',year:'',sort:'newest',view:'grid',page:1,filters:{},compare:new Set(),space:'narrative',spaceMetric:'papers',spaceEmpirical:false,book:'why',bookQ:''};
const $=s=>document.querySelector(s);const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=k=>EN[k]||k;
const label=c=>defs[c]?.label||c;
const number=x=>Number(x).toLocaleString('en-US');
const route=()=>location.hash.slice(1).split('?')[0]||'overview';
const safeUrl=u=>{try{const x=new URL(u);return ['http:','https:'].includes(x.protocol)?x.href:null}catch{return null}};
const url=p=>safeUrl(p.url)||safeUrl(p.doi?.startsWith('http')?p.doi:`https://doi.org/${p.doi||''}`);
const title=p=>p.title||`${p.id} · ${t('pending')}`;
const iconSearch='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';
const iconGrid='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
const iconList='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/></svg>';
const closeIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
const groups=matrixPresets.all;
const findingGroups=matrixPresets.evidence;
const recordKind=g=>sectionFor(g)?.unit;
const available=group=>data.codebook.filter(d=>d.group===group&&!/retired/i.test(d.label)).map(d=>d.code);
function tags(p,group='narrative',limit=3){return (p.codes[group]||[]).filter(c=>defs[c]).slice(0,limit).map(c=>`<span class="tag ${group==='task'?'green':''}">${h(label(c))}</span>`).join('')}
function goto(page){if(route()===page)render();else location.hash=page}
function setCode(c,group,empirical=false){state.empirical=empirical;state.filters={[group]:new Set([c])};state.q='';state.year='';state.page=1;goto('corpus');window.scrollTo({top:0,behavior:'instant'})}
const questions = [
  "RQ1. Narrative Construction and Representation: What aspects of narrative construction are supported in human–AI text-based storytelling, and how are these aspects represented and made actionable for creators?",
  "RQ2. Interaction and Authorial Control: How do creators articulate, steer, and revise narrative choices through interactions with AI, and what forms of authorial control or breakdown are reported?",
  "RQ3. Outcomes and Evaluation Evidence: How are narrative outcomes and authorial agency evaluated, and what benefits, limitations, and trade-offs are supported by existing evidence?"
];
const units = "The coding process yielded 1,212 records, comprising 113 creative problems, 312 authoring activities, and 787 reported findings. Of the 787 findings, 12 described design propositions or anticipated benefits without corresponding empirical evidence. We excluded these records from the synthesis of evaluation outcomes, leaving 775 findings from 73 papers.";

function question(i){
 const key=questions[i].slice(0,4),rest=questions[i].slice(5);
 const split=rest.indexOf(': ');
 return `<div lang="en" class="rq-copy"><span class="q-label">${key}</span> <strong>${h(rest.slice(0,split+1))}</strong> <span>${h(rest.slice(split+2))}</span></div>`;
}
const empiricalRecord=r=>r.type==='finding'&&!r.basis?.startsWith('EB5');
function codesFor(p,g,empirical){
 return empirical&&findingGroups.includes(g)?[...new Set(p.records.filter(empiricalRecord).flatMap(r=>r.codes[g]))]:p.codes[g];
}
const unitInfo=[
 {kind:'why',key:'problems',noun:'Problems',first:'why'},
 {kind:'workflow',key:'workflows',noun:'Activities',first:'narrative'},
 {kind:'finding',key:'findings',noun:'Findings',first:'outcome'}
];
// A multi-label record counts once per code. A paper can contribute multiple records.
function distribution(group,empirical){
 const kind=recordKind(group),codes=available(group).filter(c=>!empirical||c!=='EB5');
 const rows=new Map(codes.map(c=>[c,{code:c,papers:0,records:0}]));
 let papers=0,records=0;
 for(const paper of data.papers){
  const seen=new Set();
  let included=false;
  for(const r of paper.records){
   if(r.type!==kind||(empirical&&!empiricalRecord(r)))continue;
   included=true;
   records++;
   for(const c of new Set(r.codes[group]||[])){
    if(!rows.has(c))continue;
    rows.get(c).records++;
    seen.add(c);
   }
  }
  if(included)papers++;
  for(const c of seen)rows.get(c).papers++;
 }
 return {papers,records,rows:[...rows.values()]};
}
function bars(group,empirical,stats,unit){
 const metric=state.spaceMetric;
 return stats.rows.sort((a,b)=>b[metric]-a[metric]).map(row=>{
  const c=row.code;
  return `<button class="mini-bar" data-action="code" data-group="${group}" data-code="${c}" data-empirical="${empirical}" ${!row.papers?'disabled':''} aria-label="${c} · ${h(label(c))}, ${row.papers} papers, ${row.records} ${unit.noun.toLowerCase()}">
   <span class="bar-label"><small>${c}</small> ${h(label(c))}</span>
   <span class="track"><span class="fill" style="width:${100*row[metric]/stats[metric]}%"></span></span>
   <b class="papers">${row.papers}</b><b class="records">${row.records}</b></button>`;
 }).join('');
}

function overview(){
 return `<div class="container overview">
 <header class="page-header">
  <h1>${t('overview')}</h1>
  <p>This website accompanies a systematic literature review of ${data.papers.length} papers on human–AI co-creation in text-based narrative authoring, covering fiction writing, screenwriting, and interactive storytelling.</p>
  <p>It provides interactive access to the coding data underlying the review, allowing readers to examine how AI supports narrative construction, how creators interact with AI and exercise authorial control, and how these approaches have been evaluated. Readers can explore patterns across studies and trace the findings presented in the review back to individual publications and their coding records.</p>
 </header>
 <div class="overview-guide">
  <section>
   <h2>${t('corpus')}</h2>
   <p>Find papers by title, author, year, or code. Open a paper to explore its individual coding records.</p>
  </section>
  <section>
   <h2>${t('matrix')}</h2>
   <p>Compare papers across ${groups.length} coding dimensions and see which codes occur together in the same authoring activity.</p>
  </section>
  <section>
   <h2>${t('space')}</h2>
   <p>Explore how often each code appears across papers and individual records. Select a code to see the related papers.</p>
  </section>
  <section>
   <h2>${t('codebook')}</h2>
   <p>Look up code definitions, inclusion and exclusion criteria, and examples of how each code was applied.</p>
  </section>
 </div>
 <section class="overview-counts"><h2>${t('unitsTitle')}</h2>
 <div class="stats"><a class="stat" href="#corpus" data-action="all-papers"><strong>${data.papers.length}</strong><span>${t('papers')}</span></a>
 ${unitInfo.map(u=>`<a class="stat" href="#space?unit=${u.key}"><strong>${number(data.totals[u.kind])}</strong><span>${t(u.key)}</span></a>`).join('')}</div>
 </section></div>`;
}
function filtered(){let ps=data.papers.filter(p=>{if(state.empirical&&!p.records.some(empiricalRecord))return false;if(state.q&&!`${p.title||''} ${p.authors||''} ${p.abstract||''} ${p.id}`.toLowerCase().includes(state.q.toLowerCase()))return false;if(state.year&&String(p.year)!==state.year)return false;return Object.entries(state.filters).every(([g,s])=>!s.size||codesFor(p,g,state.empirical).some(c=>s.has(c)))});ps.sort((a,b)=>state.sort==='title'?title(a).localeCompare(title(b)):state.sort==='id'?a.id.localeCompare(b.id):state.sort==='oldest'?(a.year||9999)-(b.year||9999):(b.year||0)-(a.year||0));return ps}
function filterUI(){const filterGroups=groups;const totals=Object.fromEntries(filterGroups.map(g=>[g,state.empirical?data.papers.filter(p=>p.records.some(empiricalRecord)).reduce((acc,p)=>{for(const c of codesFor(p,g,true))acc[c]=(acc[c]||0)+1;return acc},{}):data.counts[g]]));return `<aside class="filters" aria-label="${t('filters')}"><div class="filter-top"><h2>${t('filters')}</h2><button class="clear" data-action="reset">${t('reset')}</button></div><div class="filter-set"><label for="year" style="font-size:13px;font-weight:600;display:block;margin-bottom:9px">${t('year')}</label><select id="year" data-change="year"><option value="">${t('allYears')}</option>${[...new Set(data.papers.map(p=>p.year).filter(Boolean))].sort((a,b)=>b-a).map(y=>`<option ${state.year===String(y)?'selected':''}>${y}</option>`).join('')}</select></div>${filterGroups.map((g,i)=>`<details class="filter-set" ${i===0||state.filters[g]?.size?'open':''}><summary>${t(g)}</summary>${available(g).filter(c=>!state.empirical||c!=='EB5').map(c=>`<label class="check"><input type="checkbox" data-change="filter" data-group="${g}" value="${c}" ${state.filters[g]?.has(c)?'checked':''}><span>${h(label(c))}</span><span class="count">${totals[g][c]||0}</span></label>`).join('')}</details>`).join('')}</aside>`}
function paperCard(p){return `<article class="paper-card"><div class="paper-top"><span class="paper-id">${p.id}</span><span>${h(p.year||t('yearMissing'))}</span></div><h3><button class="paper-title" data-action="detail" data-id="${p.id}">${h(title(p))}</button></h3><p class="paper-authors">${h(p.authors||t('sourceMissing'))}</p><div class="tag-row">${tags(p,'narrative',2)}${tags(p,'task',1)}</div><div class="paper-bottom"><button data-action="detail" data-id="${p.id}">${t('details')}</button><label class="compare-check"><input type="checkbox" data-change="compare" data-id="${p.id}" ${state.compare.has(p.id)?'checked':''}>${t('compare')}</label></div></article>`}
function metadataNote(){return `The paper list provides titles for ${data.metadataAvailable} of the ${data.papers.length} papers.`}
function corpus(){const ps=filtered(),size=12,pages=Math.max(1,Math.ceil(ps.length/size));state.page=Math.min(state.page,pages);const slice=ps.slice((state.page-1)*size,state.page*size);return `<div class="container"><section class="page-header"><div class="catalogue-head"><div><h1>${t('corpus')}</h1></div><button class="button secondary small" data-action="export">${t('export')}</button></div></section><div class="browse-layout">${filterUI()}<div><div class="toolbar"><div class="search-field">${iconSearch}<input type="search" id="corpus-search" placeholder="${t('search')}" aria-label="${t('search')}" value="${h(state.q)}"></div><select id="sort" aria-label="${t('display')}" data-change="sort">${[['newest','sortNewest'],['oldest','sortOldest'],['title','sortTitle'],['id','sortId']].map(([v,k])=>`<option value="${v}" ${v===state.sort?'selected':''}>${t(k)}</option>`).join('')}</select><div class="view-switch"><button data-action="view" data-view="grid" class="${state.view==='grid'?'active':''}" aria-label="${t('grid')}" aria-pressed="${state.view==='grid'}">${iconGrid}</button><button data-action="view" data-view="table" class="${state.view==='table'?'active':''}" aria-label="${t('table')}" aria-pressed="${state.view==='table'}">${iconList}</button></div></div><div class="result-line" aria-live="polite"><span>${t('showing')} <b>${ps.length?((state.page-1)*size+1):0}–${Math.min(state.page*size,ps.length)}</b> ${t('of')} <b>${ps.length}</b> ${t('results')}</span><a href="#resources" title="${metadataNote()}">${data.metadataAvailable} titles available</a></div><div class="active-filters">${state.empirical?`<button class="filter-chip" data-action="remove-empirical">${t('empirical')} ×</button>`:''}${Object.entries(state.filters).flatMap(([g,s])=>[...s].map(c=>`<button class="filter-chip" data-action="remove-filter" data-group="${g}" data-code="${c}">${h(label(c))} ×</button>`)).join('')}</div>${!ps.length?`<div class="empty"><h3>${t('noResults')}</h3><p>${t('noResultsDesc')}</p><button class="button secondary" data-action="reset">${t('reset')}</button></div>`:state.view==='grid'?`<div class="paper-grid">${slice.map(paperCard).join('')}</div>`:`<div class="table-scroll"><table class="paper-table"><thead><tr><th>ID</th><th>${t('paper')}</th><th>${t('year')}</th><th>${t('narrative')}</th><th>${t('compare')}</th></tr></thead><tbody>${slice.map(p=>`<tr><td class="paper-id">${p.id}</td><td><button class="paper-title" data-action="detail" data-id="${p.id}">${h(title(p))}</button></td><td>${h(p.year||'—')}</td><td><div class="tag-row">${tags(p)}</div></td><td><input type="checkbox" data-change="compare" data-id="${p.id}" ${state.compare.has(p.id)?'checked':''} aria-label="${t('compare')} ${p.id}"></td></tr>`).join('')}</tbody></table></div>`}${pages>1?`<div class="pagination"><button data-action="page" data-page="${state.page-1}" ${state.page===1?'disabled':''} aria-label="${t('previous')}">‹</button>${Array.from({length:pages},(_,i)=>`<button data-action="page" data-page="${i+1}" class="${state.page===i+1?'current':''}" ${state.page===i+1?'aria-current="page"':''}>${i+1}</button>`).join('')}<button data-action="page" data-page="${state.page+1}" ${state.page===pages?'disabled':''} aria-label="${t('next')}">›</button></div>`:''}</div></div></div>`}
function designSpace(){
 const g=state.space,kind=recordKind(g),unit=unitInfo.find(u=>u.kind===kind);
 const empirical=kind==='finding'&&state.spaceEmpirical;
 const stats=distribution(g,empirical),metric=state.spaceMetric;
 const context=kind==='why'?'<p>The creative problem describes why AI assistance was introduced or sought in a particular writing context.</p>':question(kind==='finding'?2:sectionFor(g).key==='what'?0:1);
 return `<div class="container explorer"><section class="page-header"><h1>${t('space')}</h1></section>
 <div class="unit-list" role="group" aria-label="Units of analysis">
 ${unitInfo.map(u=>`<button data-action="unit" data-group="${u.first}" aria-pressed="${kind===u.kind}">${t(u.key)} <span>${data.totals[u.kind]}</span></button>`).join('')}
 </div>
 <div class="space-tabs" aria-label="Coding dimensions" role="group">
 ${sections.filter(s=>s.unit===kind).map(s=>`<div class="unit-fields" role="group" aria-label="${s.name}">
 <strong>${s.name}</strong><div>${s.groups.map(k=>`<button aria-pressed="${g===k}" class="${g===k?'active':''}" data-action="space" data-group="${k}">${t(k)}</button>`).join('')}</div></div>`).join('')}
 </div>
 <div class="space-layout"><section class="chart-panel" aria-label="${t(g)}">
 ${kind==='finding'?`<div class="scope-switch" role="group" aria-label="Evidence included">
 <button data-action="scope" data-value="all" aria-pressed="${!empirical}">All reported findings</button>
 <button data-action="scope" data-value="empirical" aria-pressed="${empirical}">Empirical findings only</button></div>`:''}
 <h2>${t(g)}</h2>
 <p class="small-note" aria-live="polite">${number(stats.records)} ${t(empirical?'empirical':unit.key).toLowerCase()} · ${stats.papers} papers</p>
 <div class="mini-bars" data-metric="${metric}">
 <div class="bar-head" role="group" aria-label="Count by"><span>Count by</span>
 ${['papers','records'].map(m=>`<button data-action="metric" data-value="${m}" aria-pressed="${m===metric}">${m==='papers'?'Papers':unit.noun}</button>`).join('')}</div>
 ${bars(g,empirical,stats,unit)}</div>
 <p class="chart-legend">Each ${metric==='papers'?'paper':({why:'problem',workflow:'activity',finding:'finding'})[kind]} counts once per code. Select a row to view the papers.</p></section>
 <aside class="explanation">${context}<div class="example"><a class="text-link" href="#codebook" data-action="codebook-group" data-group="${g}">${t('codebook')} · ${t(g)}</a></div></aside></div></div>`;
}
function bookNav(query){
 const item=g=>`<button class="${!query&&state.book===g?'active':''}" data-action="book" data-group="${g}" aria-pressed="${!query&&state.book===g}">${t(g)}</button>`;
 return sections.map(s=>`<div class="book-section"><strong>${s.name}</strong>${s.groups.map(item).join('')}</div>`).join('')+`<div class="book-section auxiliary">${item('status')}</div>`;
}
function book(){
 const query=state.bookQ.trim().toLowerCase();
 const codes=data.codebook.filter(d=>query?[d.code,d.label,d.include,d.exclude,d.example,d.where,d.rq,d.unit,d.dimension,t(d.group)].join(' ').toLowerCase().includes(query):d.group===state.book);
 return `<div class="container"><section class="page-header"><h1>${t('codebook')}</h1></section>
 <div class="codebook-layout"><aside class="codebook-nav" aria-label="${t('codebook')}">${bookNav(query)}</aside>
 <div class="definitions"><div class="search-field">${iconSearch}<input id="book-search" type="search" placeholder="${t('bookSearch')}" aria-label="${t('bookSearch')}" value="${h(state.bookQ)}"></div>
 ${codes.length?codes.map(d=>{
 const c=d.code, count=data.counts[d.group]?.[c];
 return `<details class="codebook-item"><summary><span class="code-pill">${c}</span><strong>${h(label(c))}</strong></summary><div class="codebook-content">
 ${d.definitionPending?`<p>${t('missing')}</p>`:`<dl>${[['include','include'],['exclude','exclude'],['example','example'],['where','where'],['rq','rq'],['unit','unit']].filter(([k])=>d[k]).map(([k,tk])=>`<div class="definition-row"><dt>${t(tk)}</dt><dd>${h(d[k])}</dd></div>`).join('')}</dl>`}
 ${count?`<button class="button secondary small" data-action="code" data-code="${c}" data-group="${d.group}">${t('papers')} (${count})</button>`:''}</div></details>`;
 }).join(''):`<p class="muted">${t('bookEmpty')}</p>`}</div></div></div>`;
}
function resources(){
 return `<div class="container"><section class="page-header"><h1>${t('resources')}</h1></section>
 <div class="resource-grid"><section class="resource-block"><h2>${t('sourceTitle')}</h2>
 <p><strong>${h(data.source.manuscript)}</strong></p>
 <p><strong>${h(data.source.name)}</strong><br>Coding records · Codebook · Paper list</p>
 <p class="small-note">${metadataNote()}</p>
 <h2>${t('downloadsTitle')}</h2><p><a href="corpus.json" download="corpus.json">${t('downloadJson')}</a></p><button class="button secondary" data-action="export-all">${t('downloadCsv')}</button></section>
 <section class="resource-block"><h2>${t('unitsTitle')}</h2><p lang="en">${h(units)}</p></section></div></div>`;
}
function render(){if(!data)return;const ae=document.activeElement,focus=ae?.id,selection=ae?.selectionStart;document.title=t(['overview','codebook','corpus','space','matrix','resources'].includes(route())?route():'overview');$('#app').innerHTML=({overview,corpus,matrix:codingMatrix,space:designSpace,codebook:book,resources}[route()]||overview)();document.querySelectorAll('[data-nav]').forEach(a=>{a.textContent=t(a.dataset.nav);a.classList.toggle('active',a.dataset.nav===route());if(a.dataset.nav===route())a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});$('#resources-link').textContent=t('resources');if(focus&&document.getElementById(focus)){const target=document.getElementById(focus);target.focus({preventScroll:true});if(selection!==null&&target.type==='search')try{target.setSelectionRange(selection,selection)}catch{}}renderTray();if(route()==='matrix')updateMatrixFocus();mountMatrixScroll();
 if(route()==='codebook'&&focus!=='book-search'){
  const nav=$('.codebook-nav'),item=nav.querySelector('.active');
  if(item){
   const a=nav.getBoundingClientRect(),b=item.getBoundingClientRect();
   if(b.bottom>a.bottom)nav.scrollTop+=b.bottom-a.bottom+10;
   if(b.right>a.right)nav.scrollLeft+=b.right-a.right+10;
  }
 }}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('visible'),2600)}
function openPaper(id,tab='workflow',code=null){const p=data.papers.find(p=>p.id===id);if(!p)return;const modal=$('#detail');modal.classList.remove('compare-dialog');const empirical=state.empirical&&route()==='corpus';const records=p.records.filter(r=>!empirical||r.type!=='finding'||empiricalRecord(r));const rows=records.filter(r=>r.type===tab&&(!code||Object.values(r.codes||{}).some(cs=>cs.includes(code)))),link=p.doi||p.url?url(p):null;$('#detail-content').innerHTML=`<div class="dialog-head"><div class="featured-meta"><span class="code">${p.id}</span><span>${h(p.year||t('yearMissing'))}</span></div><button class="icon-button" data-dialog-action="close" aria-label="${t('close')}">${closeIcon}</button></div><div class="dialog-body"><h2 id="detail-title">${h(title(p))}</h2><p class="authors">${h(p.authors||t('sourceMissing'))}${p.venue?`<br>${h(p.venue)}`:''}</p><div class="tag-row">${tags(p,'narrative',6)}</div><div class="actions">${link?`<a class="button small" href="${h(link)}" target="_blank" rel="noopener noreferrer">${t('paperLink')}</a>`:''}${p.title?`<button class="button secondary small" data-dialog-action="cite" data-id="${id}">${t('copyCitation')}</button>`:''}</div>${p.abstract?`<h3>${t('abstract')}</h3><p class="abstract">${h(p.abstract)}</p>`:''}<div class="detail-tabs" role="tablist">${[['workflow','workflowsTab'],['finding','findingsTab'],['why','whyTab']].map(([k,tk])=>`<button class="${tab===k?'active':''}" role="tab" aria-selected="${tab===k}" data-dialog-action="tab" data-tab="${k}" data-id="${id}">${t(tk)} (${records.filter(r=>r.type===k).length})</button>`).join('')}</div>${empirical&&tab==='finding'?`<p class="small-note">${t('empirical')}</p>`:''}${code?`<p class="source-note">${t('recordFilter')}: <strong>${h(code)} · ${h(label(code))}</strong> (${rows.length}) <button class="clear" data-dialog-action="tab" data-id="${id}" data-tab="${tab}">${t('viewAllRecords')}</button></p>`:''}${rows.length?rows.map(r=>`<section class="evidence-record"><h4>${h(r.label)} ${records.filter(x=>x.type===tab).indexOf(r)+1}</h4><dl>${Object.entries(r).filter(([k])=>!['type','label','evidence','codes'].includes(k)).map(([k,v])=>`<dt>${t(k)}</dt><dd>${h(v)}</dd>`).join('')}</dl>${r.evidence?`<p class="evidence-ref">${t('evidence')}: ${h(r.evidence)}</p>`:''}</section>`).join(''):`<p class="muted">${t('noRecords')}</p>`}</div>`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function renderTray(){const el=$('#compare-tray');el.hidden=!state.compare.size;el.innerHTML=state.compare.size?`<span><strong>${state.compare.size}</strong> ${t('selectedPapers')}</span><button class="clear" data-tray="clear">${t('clear')}</button><button class="button small" data-tray="compare" ${state.compare.size<2?'disabled':''}>${t('compareNow')}</button>`:''}
function comparePapers(){const ps=[...state.compare].map(id=>data.papers.find(p=>p.id===id));$('#detail').classList.add('compare-dialog');$('#detail-content').innerHTML=`<div class="dialog-head"><strong id="detail-title">${t('compareNow')}</strong><button class="icon-button" data-dialog-action="close" aria-label="${t('close')}">${closeIcon}</button></div><div class="dialog-body"><div class="table-scroll"><table class="compare-table"><thead><tr><th>${t('paper')}</th>${ps.map(p=>`<th><span class="paper-id">${p.id}</span><p style="margin:9px 0 0;font-weight:500">${h(title(p))}</p></th>`).join('')}</tr></thead><tbody><tr><th>${t('year')}</th>${ps.map(p=>`<td>${h(p.year||t('unknown'))}</td>`).join('')}</tr>${groups.map(g=>`<tr><th>${t(g)}</th>${ps.map(p=>`<td>${p.codes[g].length?p.codes[g].map(c=>`<span class="tag">${h(label(c))}</span>`).join(''):'<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="small-note" style="margin-top:20px">${t('coverage')}</p></div>`;$('#detail').showModal()}
function citation(p){const doi=String(p.doi||'').replace(/^https?:\/\/(dx\.)?doi\.org\//,'');return `@misc{${p.id},\n  title = {${p.title}},\n  author = {${p.authors||''}},\n  year = {${p.year||''}},\n  howpublished = {${p.venue||''}},\n  doi = {${doi}},\n  url = {${p.url||''}}\n}`}
function exportCSV(all=false){const rows=(all?data.papers:filtered()).map(p=>[p.id,p.title||'',p.authors||'',p.year||'',p.venue||'',p.doi||'',p.url||'',...groups.map(g=>codesFor(p,g,!all&&state.empirical).join('|'))]);const fields=['Paper_ID','Title','Authors','Year','Venue','DOI','URL',...groups];const cell=x=>{let v=String(x);if(/^[=+@\-\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};const text='\uFEFF'+[fields,...rows].map(r=>r.map(cell).join(',')).join('\r\n');const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));link.download='papers.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
$('#app').addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action;if(a==='detail'){
 const selected=route()==='corpus'?Object.keys(state.filters).find(g=>state.filters[g].size):null;
 openPaper(el.dataset.id,selected?recordKind(selected):state.empirical&&route()==='corpus'?'finding':'workflow',selected&&state.filters[selected].size===1?[...state.filters[selected]][0]:null);
}if(a==='all-papers'){state.empirical=false;state.q='';state.filters={};state.year='';state.page=1}if(a==='codebook-group'){state.book=el.dataset.group;state.bookQ=''}if(a==='code')setCode(el.dataset.code,el.dataset.group,el.dataset.empirical==='true');if(a==='reset'){state.empirical=false;state.filters={};state.q='';state.year='';state.page=1;render()}if(a==='remove-empirical'){state.empirical=false;state.page=1;render()}if(a==='remove-filter'){state.filters[el.dataset.group]?.delete(el.dataset.code);state.page=1;render()}if(a==='view'){state.view=el.dataset.view;render()}if(a==='page'){state.page=Number(el.dataset.page);render();document.querySelector('.toolbar')?.scrollIntoView({block:'start',behavior:'smooth'})}if(['space','unit','metric','scope'].includes(a)){
 if(a==='unit'&&recordKind(state.space)===recordKind(el.dataset.group))return;
 if(a==='space'||a==='unit')state.space=el.dataset.group;
 if(a==='scope')state.spaceEmpirical=el.dataset.value==='empirical';
 if(a==='metric')state.spaceMetric=el.dataset.value;
 if(location.protocol!=='file:'){
  const u=unitInfo.find(u=>u.kind===recordKind(state.space));
  const params=new URLSearchParams({unit:u.key,field:state.space});
  if(state.spaceMetric==='records')params.set('count','records');
  if(u.kind==='finding'&&state.spaceEmpirical)params.set('scope','empirical');
  history.replaceState(null,'','#space?'+params);
 }
 const target=`[data-action="${a}"][aria-pressed="true"]`;
 render();
 $(target)?.focus({preventScroll:true});
}if(a==='book'){
 const nav=$('.codebook-nav'),top=nav.scrollTop,left=nav.scrollLeft;
 state.book=el.dataset.group;state.bookQ='';render();
 $('.codebook-nav').scrollTo(left,top);
 if($('.definitions').getBoundingClientRect().top<80) $('.codebook-layout').scrollIntoView({block:'start'});
}if(a==='export')exportCSV();if(a==='export-all')exportCSV(true)});
$('#app').addEventListener('change',e=>{const el=e.target;if(el.dataset.change==='year'){state.year=el.value;state.page=1;render()}if(el.dataset.change==='sort'){state.sort=el.value;state.page=1;render()}if(el.dataset.change==='filter'){const g=el.dataset.group;state.filters[g]??=new Set();el.checked?state.filters[g].add(el.value):state.filters[g].delete(el.value);state.page=1;render()}if(el.dataset.change==='compare'){if(el.checked&&state.compare.size>=3){el.checked=false;toast(t('compareLimit'));return}el.checked?state.compare.add(el.dataset.id):state.compare.delete(el.dataset.id);renderTray()}});
$('#app').addEventListener('input',e=>{
 const id=e.target.id;
 if(!['corpus-search','book-search'].includes(id))return;
 const tmp=document.createElement('template');
 if(id==='book-search'){
  state.bookQ=e.target.value;
  tmp.innerHTML=book();
  const current=$('.definitions');
  const incoming=tmp.content.querySelector('.definitions');
  const field=current.querySelector('.search-field');
  while(field.nextSibling)field.nextSibling.remove();
  incoming.querySelector('.search-field').remove();
  current.append(...incoming.childNodes);
  $('.codebook-nav').replaceChildren(...tmp.content.querySelector('.codebook-nav').childNodes);
 }else{
  state.q=e.target.value;
  state.page=1;
  tmp.innerHTML=corpus();
  const toolbar=$('.toolbar');
  const result=tmp.content.querySelector('.toolbar');
  while(toolbar.nextSibling)toolbar.nextSibling.remove();
  while(result.nextSibling)toolbar.parentElement.append(result.nextSibling);
 }
});
$('#detail').addEventListener('click',async e=>{if(e.target===$('#detail')){$('#detail').close();return}const el=e.target.closest('[data-dialog-action]');if(!el)return;if(el.dataset.dialogAction==='close')$('#detail').close();if(el.dataset.dialogAction==='tab')openPaper(el.dataset.id,el.dataset.tab);if(el.dataset.dialogAction==='cite'){try{await navigator.clipboard.writeText(citation(data.papers.find(p=>p.id===el.dataset.id)));toast(t('copied'))}catch{toast(t('copyFail'))}}});
$('#compare-tray').addEventListener('click',e=>{const action=e.target.closest('[data-tray]')?.dataset.tray;if(action==='clear'){state.compare.clear();render()}if(action==='compare')comparePapers()});
$('#menu').addEventListener('click',()=>{const open=$('#navigation').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open))});
$('#open-search').addEventListener('click',()=>{goto('corpus');setTimeout(()=>$('#corpus-search')?.focus(),0)});
function readUnitLink(){
 if(route()!=='space')return;
 const params=new URLSearchParams(location.hash.split('?')[1]||'');
 const unit=unitInfo.find(u=>u.key===params.get('unit'));
 if(!unit)return;
 const field=params.get('field');
 state.space=recordKind(field)===unit.kind?field:unit.first;
 state.spaceEmpirical=unit.kind==='finding'&&params.get('scope')==='empirical';
 state.spaceMetric=params.get('count')==='records'?'records':'papers';
}
readUnitLink();
window.addEventListener('hashchange',()=>{readUnitLink();$('#navigation').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');render();window.scrollTo({top:0,behavior:'instant'})});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!$('#detail').open){e.preventDefault();goto('corpus');setTimeout(()=>$('#corpus-search')?.focus(),0)}});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus();$('#main').scrollIntoView({block:'start'})});
fetch('corpus.json').then(r=>{if(!r.ok)throw new Error('Data unavailable');return r.json()}).then(d=>{data=d;defs=Object.fromEntries(data.codebook.map(c=>[c.code,c]));render()}).catch(()=>{$('#app').innerHTML=`<p class="loading">${t('loadError')}</p>`});
