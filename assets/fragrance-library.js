(() => {
  'use strict';
  const names = {"woody":"우디","green":"그린","floral":"플로럴","musk":"머스크","amber":"앰버","powdery":"파우더리","citrus":"시트러스","fruity":"프루티","aquatic":"아쿠아틱","gourmand":"구르망","incense":"인센스","tea":"티"};
  const key = 'illvii.fragrancePreference.v1';
  const isLibrary = document.body.classList.contains('fl-page');
  const clean = values => Array.isArray(values) ? [...new Set(values.filter(v=>typeof v==='string'&&Object.hasOwn(names,v)))].slice(0,3) : [];
  const read = () => {try {return clean(JSON.parse(sessionStorage.getItem(key)||'[]'));} catch {return [];}};
  const persist = values => {try {sessionStorage.setItem(key,JSON.stringify(values));} catch {}};
  let selected=read();
  if(!isLibrary){
    const url=new URL(location.href);
    if(url.searchParams.has('notes')){
      selected=clean((url.searchParams.get('notes')||'').split(','));
      persist(selected);url.searchParams.delete('notes');
      history.replaceState(history.state,'',url.pathname+url.search+url.hash);
    }
  }
  const same=(a,b)=>a.length===b.length&&a.every(v=>b.includes(v));
  const setStatus=message=>document.querySelectorAll('[data-fl-status]').forEach(el=>el.textContent=message);
  const render=(message)=>{
    document.querySelectorAll('[data-fl-note]').forEach(btn=>{
      const active=selected.includes(btn.dataset.flNote);
      btn.setAttribute('aria-pressed',String(active));btn.querySelector('.fl-mark').textContent=active?'✓':'+';
    });
    document.querySelectorAll('[data-fl-combo]').forEach(btn=>{
      const active=same(selected,clean(btn.dataset.flCombo.split(',')));
      btn.setAttribute('aria-pressed',String(active));btn.querySelector('.fl-combo-action').textContent=active?'선택됨 ✓':'이 조합으로 변경 +';
    });
    document.querySelectorAll('[data-fl-selected]').forEach(root=>{
      root.replaceChildren(...selected.map(id=>{
        const b=document.createElement('button');b.type='button';b.className='fl-token';b.dataset.flRemove=id;b.setAttribute('aria-label',names[id]+' 선택 해제');
        b.textContent=names[id];const cross=document.createElement('span');cross.setAttribute('aria-hidden','true');cross.textContent='×';b.append(cross);return b;
      }));
    });
    document.querySelectorAll('[data-fl-count]').forEach(el=>el.textContent=selected.length+' / 3');
    document.querySelectorAll('[data-fl-clear]').forEach(btn=>btn.disabled=!selected.length);
    document.querySelectorAll('[data-fl-continue]').forEach(link=>{
      link.textContent=selected.length?'이 향조로 개발 상담하기 '+(isLibrary?'→':'↓'):'향조 선택 없이 상담하기 '+(isLibrary?'→':'↓');
      if(isLibrary)link.href='/'+(selected.length?'?notes='+selected.join(','):'?notes=')+'#brief';
    });
    document.querySelectorAll('[data-fl-brief-empty]').forEach(el=>el.hidden=selected.length>0);
    const notes=document.getElementById('notes'),required=document.getElementById('flNotesRequired'),hint=document.getElementById('flNotesHint');
    if(notes){notes.required=!selected.length;if(required)required.textContent=selected.length?' (선택)':' *';if(hint)hint.textContent=selected.length?'선택 향조 외 추가 요청 또는 피하고 싶은 향 · 최대 500자':'필수 입력 · 최대 500자';}
    setStatus(message||(selected.length===3?'3가지 향조를 선택했습니다. 선택을 해제하면 변경할 수 있습니다.':selected.length?'선택한 향조가 개발 상담에 반영됩니다.':'원하는 향조를 최대 3개까지 선택하세요.'));
  };
  const commit=(values,message)=>{selected=clean(values);persist(selected);render(message);};
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-fl-note],[data-fl-combo],[data-fl-remove],[data-fl-clear]');
    if(!btn)return;
    if(btn.matches('[data-fl-note]')){
      const id=btn.dataset.flNote;
      if(selected.includes(id))commit(selected.filter(v=>v!==id));
      else if(selected.length>=3)setStatus('최대 3가지까지 선택할 수 있습니다. 기존 향조를 먼저 해제해 주세요.');
      else commit([...selected,id]);
    }else if(btn.matches('[data-fl-combo]')){
      const ids=clean(btn.dataset.flCombo.split(','));
      commit(ids,'선택한 조합으로 향조를 변경했습니다.');
    }else if(btn.matches('[data-fl-remove]')){
      const root=btn.parentElement,id=btn.dataset.flRemove;
      commit(selected.filter(v=>v!==id));
      (root.querySelector('button')||document.querySelector('[data-fl-note="'+id+'"]')||document.querySelector('[data-fl-clear]:not(:disabled)')||document.querySelector('[data-fl-note]'))?.focus({preventScroll:true});
    }else commit([],'향조 선택을 초기화했습니다.');
  });
  const updateCount=id=>{const field=document.getElementById(id),count=document.getElementById(id+'Count');if(!field||!count)return;const update=()=>count.textContent=field.value.length+' / 500';field.addEventListener('input',update);update();};
  updateCount('notes');updateCount('purpose');
  window.addEventListener('pageshow',e=>{if(e.persisted){selected=read();render();}});
  window.illviiFragrance = {
    direction: text => [selected.length?'선택 향조: '+selected.map(id=>names[id]).join(' · '):'',String(text||'').trim()].filter(Boolean).join('\n'),
    clear:()=>commit([])
  };
  render();
})();