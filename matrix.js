'use strict';
const matrixState={selected:new Set(),preset:'all',query:'',mode:'all',only:false,pinned:null,preview:null,hover:null};
// Shared by the matrix, filters, unit explorer and codebook.
const sections=[
 {key:'why',name:'WHY',unit:'why',groups:['why','source']},
 {key:'what',name:'WHAT',unit:'workflow',groups:['narrative','task']},
 {key:'how',name:'HOW',unit:'workflow',groups:['input','support','design']},
 {key:'human',name:'HUMAN CONTROL',unit:'workflow',groups:['timing','control']},
 {key:'evidence',name:'EVIDENCE',unit:'finding',groups:['outcome','method','reviewer','compareWith','result','evidenceType']}
];
const matrixPresets=Object.fromEntries([['all',sections.flatMap(s=>s.groups)],...sections.map(s=>[s.key,s.groups])]);
const sectionFor=g=>sections.find(s=>s.groups.includes(g));
const matrixColors={why:'#897d68',source:'#907258',timing:'#9b7986',narrative:'#7563ac',task:'#5d8f7c',input:'#6185a0',support:'#8d739c',design:'#5c7795',control:'#b7825c',outcome:'#6f7ca7',method:'#7c8c75',reviewer:'#816790',compareWith:'#517f82',result:'#ad755e',evidenceType:'#646d99'};
const MATRIX_EN = {
  "matrix": "Coding matrix",
  "allDimensions": "All dimensions",
  "matrixSearch": "Find and highlight a paper…",
  "matrixAll": "Match all · same activity",
  "matrixAny": "Match any selected code",
  "matrixOnly": "Show highlighted papers only",
  "matrixReset": "Clear selection",
  "matrixHelp": "Select column headings to highlight papers. Select a paper ID to focus a row or a filled cell to read its records.",
  "matrixRecorded": "Code recorded",
  "matrixUnrecorded": "No code recorded",
  "matrixRows": "papers in view",
  "matrixHighlighted": "highlighted",
  "matrixColumns": "code columns",
  "matrixIdle": "Move over a column or cell to inspect its meaning.",
  "matrixCell": "Cell inspection",
  "matrixFocusPaper": "Focus paper",
  "matrixColumn": "Select column",
  "matrixClearPaper": "Clear paper focus",
  "matrixExport": "Export highlighted rows",
  "matrixNoMatch": "No papers match this combination. Clear a code or choose “Match any”.",
  "matrixActive": "Active selection",
  "matrixScroll": "Scroll down the page for more papers. Scroll across the table for more codes.",
  "matrixUnmatched": "Other papers are faded, not removed.",
  "matrixPending": "—",
  "matrixOpen": "Open paper details",
  "matrixUnitNote": "Each row represents one paper. By default, selected WHAT, HOW and HUMAN CONTROL codes must occur together in one activity. WHY and EVIDENCE are matched across the paper. All 787 findings are included.",
  "matrixEntry": "Open the coding matrix",
  "matrixPreview": "Preview",
  "matrixSelected": "Selected",
  "matrixShowAll": "Show the full table",
  "matrixShortcut": "Esc clears the selection",
  "matrixKeyboard": "Use Tab and Enter to select a column or open a coded cell."
};
function matrixColumnList(){return matrixPresets[matrixState.preset].flatMap(group=>available(group).map(code=>({group,code})))}
function matrixHasFocus(){return matrixState.selected.size>0||!!matrixState.query.trim()||!!matrixState.pinned||!!matrixState.preview}
function matrixMatches(p){
 if(matrixState.pinned&&p.id!==matrixState.pinned)return false;
 const q=matrixState.query.trim().toLowerCase();
 if(q&&!`${p.id} ${p.title||''} ${p.authors||''} ${p.abstract||''}`.toLowerCase().includes(q))return false;
 const codes=[...matrixState.selected];
 const has=c=>Object.values(p.codes).some(list=>list.includes(c));
 if(codes.length){
  if(matrixState.mode==='any') {if(!codes.some(has))return false}
  else {
   if(!codes.every(has))return false;
   const activity=codes.filter(c=>recordKind(defs[c].group)==='workflow');
   if(matrixState.mode==='all'&&activity.length>1&&!p.records.some(r=>
    r.type==='workflow'&&activity.every(c=>r.codes[defs[c].group]?.includes(c))))return false;
  }
 }
 if(!matrixState.only&&matrixState.preview?.code&&!has(matrixState.preview.code))return false;
 if(!matrixState.only&&matrixState.preview?.id&&p.id!==matrixState.preview.id)return false;
 return true;
}
function matrixSelectionChips(){return [...matrixState.selected].map(c=>`<button class="matrix-chip" data-matrix-action="code" data-code="${c}"><b>${c}</b> ${h(label(c))}<span aria-hidden="true">×</span></button>`).join('')+(matrixState.pinned?`<button class="matrix-chip paper-chip" data-matrix-action="pin" data-id="${matrixState.pinned}">${matrixState.pinned} · ${t('matrixClearPaper')} <span aria-hidden="true">×</span></button>`:'')}
function codingMatrix(){
 const cols=matrixColumnList();
 const sectionHeaders=sections.filter(s=>matrixState.preset==='all'||s.key===matrixState.preset)
  .map(s=>`<th class="matrix-major" scope="colgroup" colspan="${cols.filter(c=>s.groups.includes(c.group)).length}"><span>${s.name}</span></th>`).join('');
 const groupHeaders=matrixPresets[matrixState.preset].map(g=>`<th scope="colgroup" colspan="${available(g).length}" class="matrix-group" style="--group:${matrixColors[g]}">${t(g)}</th>`).join('');
 return `<div class="matrix-page"><section class="page-header"><div class="matrix-title-row"><h1>${t('matrix')}</h1><button class="button secondary small" data-matrix-action="export">${t('matrixExport')}</button></div><p>${t('matrixUnitNote')}</p></section><div class="matrix-topbar"><div class="matrix-presets" role="group" aria-label="${t('display')}">${[['all','allDimensions'],...sections.map(s=>[s.key,s.name])].map(([v,k])=>`<button class="${matrixState.preset===v?'active':''}" aria-pressed="${matrixState.preset===v}" data-matrix-action="preset" data-preset="${v}">${t(k)}</button>`).join('')}</div><button class="clear" data-matrix-action="reset">${t('matrixReset')}</button></div><div class="matrix-controls"><div class="search-field">${iconSearch}<input id="matrix-search" type="search" value="${h(matrixState.query)}" aria-label="${t('matrixSearch')}" placeholder="${t('matrixSearch')}"></div><select id="matrix-mode" aria-label="${t('matrixActive')}"><option value="all" ${matrixState.mode==='all'?'selected':''}>${t('matrixAll')}</option><option value="paper" ${matrixState.mode==='paper'?'selected':''}>Match all · same paper</option><option value="any" ${matrixState.mode==='any'?'selected':''}>${t('matrixAny')}</option></select><label class="matrix-only"><input id="matrix-only" type="checkbox" ${matrixState.only?'checked':''}>${t('matrixOnly')}</label></div><div class="matrix-selection" id="matrix-selection">${matrixSelectionChips()}</div><div class="matrix-guide"><p>${t('matrixHelp')}</p><div class="matrix-legend"><span><i class="matrix-legend-dot"></i>${t('matrixRecorded')}</span><span><i class="matrix-legend-empty"></i>${t('matrixUnrecorded')}</span></div></div><div class="matrix-statusbar"><span id="matrix-status" aria-live="polite"></span><span>${cols.length} ${t('matrixColumns')} · ${t('matrixShortcut')}</span></div><div class="matrix-frame"><div id="matrix-scroll" class="matrix-scroll" tabindex="0" aria-label="${t('matrix')}" aria-describedby="matrix-help"><table class="coding-matrix" id="coding-matrix"><caption class="sr-only">${t('matrix')} · ${data.papers.length} ${t('results')}</caption><colgroup><col class="matrix-paper-col">${cols.map(()=>'<col class="matrix-code-col">').join('')}</colgroup><thead><tr><th class="matrix-corner" rowspan="3" scope="col"><div><strong>${t('paper')}</strong><span>${data.papers.length} ${t('results')}</span><small>${t('matrixFocusPaper')} · ID</small></div></th>${sectionHeaders}</tr><tr>${groupHeaders}</tr><tr>${cols.map(({group,code})=>`<th scope="col" class="matrix-code-heading" data-matrix-column="${code}" style="--group:${matrixColors[group]}"><button data-matrix-action="code" data-matrix-preview-code="${code}" data-code="${code}" aria-label="${t('matrixColumn')}: ${code} ${h(label(code))}" aria-pressed="${matrixState.selected.has(code)}" title="${code} · ${h(label(code))}"><span class="matrix-code-id">${code}</span><span class="matrix-vertical">${h(label(code))}</span><span class="matrix-column-count">${data.counts[group][code]||0}</span></button></th>`).join('')}</tr></thead><tbody>${data.papers.map(p=>`<tr data-matrix-row="${p.id}"><th scope="row" class="matrix-row-title"><div><button class="matrix-row-id" data-matrix-action="pin" data-matrix-preview-row="${p.id}" data-id="${p.id}" aria-label="${t('matrixFocusPaper')}: ${p.id}" aria-pressed="${matrixState.pinned===p.id}">${p.id}</button><button class="matrix-paper-name" data-action="detail" data-id="${p.id}" title="${h(title(p))}">${h(p.title||t('matrixPending'))}${p.year?`<small>${h(p.year)}</small>`:''}</button></div></th>${cols.map(({group,code})=>{const yes=p.codes[group].includes(code);return `<td class="matrix-cell ${yes?'is-recorded':'is-unrecorded'}" data-matrix-column="${code}" data-matrix-cell-row="${p.id}" data-matrix-cell-code="${code}" data-matrix-cell-group="${group}" data-recorded="${yes}" style="--group:${matrixColors[group]}">${yes?`<button class="matrix-dot-button" data-matrix-action="cell" data-id="${p.id}" data-group="${group}" data-code="${code}" aria-label="${p.id} · ${code} ${h(label(code))} · ${t('matrixRecorded')}. ${t('matrixOpen')}"><span class="matrix-dot"></span></button>`:`<span class="matrix-empty"></span>`}</td>`}).join('')}</tr>`).join('')}</tbody><tfoot><tr><th class="matrix-row-title">${t('recordedPapers')}</th>${cols.map(({group,code})=>`<td style="--group:${matrixColors[group]}" data-matrix-column="${code}">${data.counts[group][code]||0}</td>`).join('')}</tr></tfoot></table></div><div class="matrix-pan" aria-hidden="true" tabindex="-1" hidden><div></div></div></div><div id="matrix-hint" role="tooltip" hidden></div><div class="matrix-bottom"><p id="matrix-help">${t('matrixScroll')}<br>${t('matrixKeyboard')}</p><div id="matrix-inspector" aria-live="polite"><span>${t('matrixCell')}</span><p>${t('matrixIdle')}</p></div></div><p class="small-note matrix-note">${t('coverage')}</p><p class="source-note" id="matrix-empty-notice" hidden>${t('matrixNoMatch')}</p></div>`;
}
function updateMatrixFocus(){
 const table=document.getElementById('coding-matrix');if(!table)return;
 const focused=matrixHasFocus();let matched=0,visible=0;
 const matches=new Map(data.papers.map(p=>[p.id,matrixMatches(p)]));
 table.classList.toggle('has-focus',focused);
 table.querySelectorAll('tbody tr').forEach(row=>{const yes=matches.get(row.dataset.matrixRow);if(yes)matched++;row.classList.toggle('is-dimmed',focused&&!yes);row.classList.toggle('is-highlighted',focused&&yes);row.classList.toggle('is-pinned',row.dataset.matrixRow===matrixState.pinned);row.classList.toggle('is-hover-row',row.dataset.matrixRow===matrixState.hover?.id);row.hidden=matrixState.only&&focused&&!yes;if(!row.hidden)visible++;row.querySelector('.matrix-row-id').setAttribute('aria-pressed',String(row.dataset.matrixRow===matrixState.pinned))});
 table.querySelectorAll('[data-matrix-column]').forEach(cell=>{const code=cell.dataset.matrixColumn;const chosen=matrixState.selected.has(code);cell.classList.toggle('is-selected-column',chosen);cell.classList.toggle('is-hover-column',code===matrixState.preview?.code||code===matrixState.hover?.code);if(cell.tagName==='TH'){cell.classList.toggle('is-dimmed-heading',(matrixState.selected.size>0||!!matrixState.preview?.code)&&!chosen&&code!==matrixState.preview?.code);cell.querySelector('button')?.setAttribute('aria-pressed',String(chosen))}});
 document.getElementById('matrix-status').innerHTML=`<b>${visible}</b> ${t('matrixRows')} <span>·</span> <b>${matched}</b> ${t('matrixHighlighted')}${matrixState.preview?` <span class="matrix-preview-label">${t('matrixPreview')}</span>`:''}`;
 document.getElementById('matrix-empty-notice').hidden=matched>0;
 document.getElementById('matrix-selection').innerHTML=matrixSelectionChips();
}
function matrixInspect(item){const box=document.getElementById('matrix-inspector');if(!box)return;if(!item){box.innerHTML=`<span>${t('matrixCell')}</span><p>${t('matrixIdle')}</p>`;return}const d=defs[item.code],p=data.papers.find(p=>p.id===item.id);box.innerHTML=`<span>${p?h(p.id)+' · ':''}${h(item.code)} · ${h(label(item.code))}</span><p>${p?h(p.title||t('matrixPending'))+'<br>':''}${item.recorded===undefined?h(d?.include||''):item.recorded?t('matrixRecorded'):t('matrixUnrecorded')}</p>`}
function rerenderMatrix(){render();document.getElementById('matrix-scroll').scrollLeft=0}
function resetMatrix(){hideCellHint();matrixState.selected.clear();matrixState.query='';matrixState.pinned=null;matrixState.preview=null;matrixState.hover=null;matrixState.only=false;const inp=document.getElementById('matrix-search');if(inp)inp.value='';const only=document.getElementById('matrix-only');if(only)only.checked=false;updateMatrixFocus();matrixInspect(null)}
function exportMatrix(){const columns=matrixColumnList();const fields=['Paper_ID','Title','Year',...columns.map(c=>c.code)];const rows=data.papers.filter(matrixMatches).map(p=>[p.id,p.title||'',p.year||'',...columns.map(({group,code})=>p.codes[group].includes(code)?'recorded':'unrecorded')]);const cell=value=>'"'+String(value).replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';const csv='\uFEFF'+[fields,...rows].map(r=>r.map(cell).join(',')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='coding-matrix.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
document.getElementById('app').addEventListener('click',event=>{const el=event.target.closest('[data-matrix-action]');if(!el)return;const act=el.dataset.matrixAction;matrixState.preview=null;if(act==='code'){const code=el.dataset.code;matrixState.selected.has(code)?matrixState.selected.delete(code):matrixState.selected.add(code);updateMatrixFocus();matrixInspect({code})}if(act==='pin'){matrixState.pinned=matrixState.pinned===el.dataset.id?null:el.dataset.id;updateMatrixFocus()}if(act==='preset'){matrixState.preset=el.dataset.preset;matrixState.hover=null;rerenderMatrix()}if(act==='reset')resetMatrix();if(act==='cell'){hideCellHint();openPaper(el.dataset.id,recordKind(el.dataset.group),el.dataset.code)}if(act==='export')exportMatrix()});
document.getElementById('app').addEventListener('input',event=>{if(event.target.id==='matrix-search'){matrixState.query=event.target.value;matrixState.preview=null;updateMatrixFocus()}});
document.getElementById('app').addEventListener('change',event=>{if(event.target.id==='matrix-mode'){matrixState.mode=event.target.value;updateMatrixFocus()}if(event.target.id==='matrix-only'){matrixState.only=event.target.checked;updateMatrixFocus()}});
// Cell inspection is local to the row and column. It never filters records.
let inspectedCell=null;
function hideCellHint(){
 const hint=document.getElementById('matrix-hint');
 if(hint)hint.hidden=true;
 if(!inspectedCell)return;
 const table=inspectedCell.closest('table');
 inspectedCell.parentElement.classList.remove('is-hover-row');
 table?.querySelectorAll('.is-hover-column').forEach(el=>el.classList.remove('is-hover-column'));
 inspectedCell=null;
 matrixState.hover=null;
}
function inspectCell(cell){
 if(inspectedCell===cell)return;
 hideCellHint();
 const hint=document.getElementById('matrix-hint');
 if(!hint||document.getElementById('detail').open)return;
 const {matrixCellCode:code,matrixCellRow:id,matrixCellGroup:group,recorded}=cell.dataset;
 inspectedCell=cell;
 matrixState.hover={id,code};
 cell.parentElement.classList.add('is-hover-row');
 cell.closest('table').querySelectorAll('[data-matrix-column="'+code+'"]').forEach(el=>el.classList.add('is-hover-column'));
 hint.innerHTML=`<span>${h(id)} · ${sectionFor(group).name} / ${h(t(group))}</span><strong>${h(code)} · ${h(label(code))}</strong>`;
 hint.style.setProperty('--group',matrixColors[group]);
 hint.hidden=false;
 const rect=cell.getBoundingClientRect();
 const x=rect.left+(rect.width-hint.offsetWidth)/2;
 const top=rect.top-hint.offsetHeight-7;
 hint.style.left=Math.max(8,Math.min(x,document.documentElement.clientWidth-hint.offsetWidth-8))+'px';
 hint.style.top=(top>document.querySelector('.site-header').getBoundingClientRect().bottom?top:rect.bottom+7)+'px';
 matrixInspect({id,code,recorded:recorded==='true'});
}
const matrixTargets='[data-matrix-preview-code],[data-matrix-preview-row],[data-matrix-cell-code]';
function matrixPointerIn(event){
 const target=event.target.closest(matrixTargets);
 if(!target||target.contains(event.relatedTarget))return;
 if(target.hasAttribute('data-matrix-cell-code')){
  if(event.pointerType!=='touch')inspectCell(target);
  return;
 }
 hideCellHint();
 const code=target.dataset.matrixPreviewCode;
 const id=target.dataset.matrixPreviewRow;
 matrixState.preview=code?{code}:{id};
 matrixState.hover=id?{id}:null;
 updateMatrixFocus();
 if(code)matrixInspect({code});
}
function matrixPointerOut(event){
 const target=event.target.closest(matrixTargets);
 if(!target||target.contains(event.relatedTarget))return;
 if(target.hasAttribute('data-matrix-cell-code')){
  if(target===inspectedCell)hideCellHint();
 }else{
  matrixState.preview=null;matrixState.hover=null;updateMatrixFocus();
 }
 matrixInspect(null);
}
document.getElementById('app').addEventListener('pointermove',event=>{
 if(event.pointerType==='touch'||inspectedCell)return;
 const cell=event.target.closest('[data-matrix-cell-code]');
 if(cell)inspectCell(cell);
});
document.getElementById('app').addEventListener('pointerover',matrixPointerIn);
document.getElementById('app').addEventListener('pointerout',matrixPointerOut);
document.getElementById('app').addEventListener('focusin',matrixPointerIn);
document.getElementById('app').addEventListener('focusout',matrixPointerOut);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&location.hash==='#matrix'&&!document.getElementById('detail').open)resetMatrix()});


// Only the horizontal scrollbar is synchronized. The header scrolls with the document.
let unmountMatrixScroll;
function mountMatrixScroll(){
 unmountMatrixScroll?.();
 unmountMatrixScroll=null;
 const scroller=document.getElementById('matrix-scroll');
 if(!scroller)return;
 const frame=scroller.parentElement,pan=frame.querySelector('.matrix-pan');
 const table=scroller.querySelector('table');
 const listeners=new AbortController();
 const passive={passive:true,signal:listeners.signal};
 function measure(){
  hideCellHint();
  const overflow=scroller.scrollWidth-scroller.clientWidth;
  pan.hidden=overflow<=0;
  frame.classList.toggle('has-pan',overflow>0);
  if(overflow>0){
   pan.firstElementChild.style.width=(overflow+pan.clientWidth)+'px';
   pan.scrollLeft=scroller.scrollLeft;
  }

 }
 function sync(source,destination){
  if(Math.abs(source.scrollLeft-destination.scrollLeft)>.5)destination.scrollLeft=source.scrollLeft;
 }
 scroller.addEventListener('scroll',()=>sync(scroller,pan),passive);
 pan.addEventListener('scroll',()=>sync(pan,scroller),passive);
 window.addEventListener('scroll',hideCellHint,passive);
 scroller.addEventListener('scroll',hideCellHint,passive);
 window.addEventListener('blur',hideCellHint,passive);
 window.addEventListener('resize',measure,passive);
 const observer=new ResizeObserver(measure);
 for(const el of [table,scroller])observer.observe(el);
 measure();
 unmountMatrixScroll=()=>{hideCellHint();listeners.abort();observer.disconnect()};
}
