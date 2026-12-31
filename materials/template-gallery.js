// Both course editors use the same facets and live slide previews. Filters are
// local to the open picker, separate from the course's saved template choice.
const TemplateGallery=(()=>{
  const {subjects,scenes,entries,filter}=TemplateLibrary
  const dimensions={subject:['学科',subjects],scene:['场景',scenes]}
  let state
  function gallery(owner,selected,fileFor,action,heading,caption){
    const old=$('.tpl-cards')
    const keep=old&&state?.owner===owner
    const top=keep?old.scrollTop:0
    if(!keep)state={owner,subject:'',scene:'',query:'',page:0}
    Object.assign(state,{selected,fileFor,action})
    queueMicrotask(()=>{
      const area=$('.tpl-cards')
      if(!area)return
      area.scrollTop=top
      const active=area.querySelector('[aria-pressed=true]')
      if(active){
        const r=active.getBoundingClientRect(),bounds=area.getBoundingClientRect()
        if(r.top<bounds.top||r.bottom>bounds.bottom)area.scrollTop+=r.top-bounds.top-6
      }
    })
    return `<div class="tpl-picker">
      <div class="tpl-head">
        <div><div class="row"><h2>${heading}</h2><span class="tpl-count" aria-live="polite">${filter(state).length} 套</span></div><p>${caption}</p></div>
        <div class="tpl-tools">
          <label class="tpl-search">${I('search',17)}<input type="search" maxlength="60" aria-label="搜索模板" placeholder="搜索模板、配色或风格" value="${esc(state.query)}" oninput="TemplateGallery.search(this.value)"></label>
          <button class="text sm" onclick="TemplateGallery.clear()">${I('reset',15)}重置筛选</button>
        </div>
      </div>
      <div class="mk-gallery tpl-region">${region()}</div>
    </div>`
  }
  function facet(key){
    const [label,names]=dimensions[key]
    return `<div class="tpl-facet tpl-${key}" role="group" aria-label="按${label}筛选">
      <h3>${label}</h3>
      <div class="tpl-list">${['',...names].map((name,i)=>
        `<button aria-pressed="${state[key]===name}" onclick="TemplateGallery.set('${key}',${i})">${name||'全部'}</button>`
      ).join('')}</div>
    </div>`
  }
  function region(){
    const results=filter(state)
    const {selected,fileFor,action}=state
    const cards=results.length?DesignSlides.options(selected,fileFor,action,results):
      `<div class="tpl-empty">${I('search',24)}<b>没有匹配的模板</b><button class="text sm" onclick="TemplateGallery.clear()">查看全部模板</button></div>`
    return `<div class="tpl-filters">${facet('subject')}${facet('scene')}</div>
      <div class="tpl-cards">${cards}</div>
      <div class="mk-display tpl-preview">${preview()}</div>`
  }
  function preview(){
    const {selected,fileFor}=state,results=filter(state)
    const t=entries[selected]||results[0]
    if(!t)return '<div class="tpl-empty">选择模板后可查看预览</div>'
    const file=fileFor(t.id)
    const sample=file.blocks.length>1?state.page:0
    const palette=t.colors?.slice(0,3)||DesignSlides.themes[t.id].slice(2,5)
    return `<div class="between">
        <b>${t.id===selected?'已选模板':'模板预览'}</b>
        ${file.blocks.length>1?`<div class="mk-pages">${['封面','内页'].map((v,i)=>`<button aria-pressed="${sample===i}" onclick="TemplateGallery.page(${i})">${v}</button>`).join('')}</div>`:''}
      </div>
      <button class="tpl-zoom" aria-label="放大预览" title="放大预览" onclick="TemplateGallery.enlarge()">${DesignSlides.art(file,sample)}</button>
      <div class="tpl-meta"><b>${t.name}</b><span>${t.scene}</span><div class="tpl-palette">${palette.map(c=>`<i style="background:#${c}"></i>`).join('')}</div></div>
      <div class="tpl-mood">${t.mood}</div>
      ${selected===t.id&&!results.includes(t)?'<button class="text sm tpl-reveal" onclick="TemplateGallery.clear()">查看已选模板</button>':''}`
  }
  function update(){
    $('.tpl-region').innerHTML=region()
    $('.tpl-count').textContent=filter(state).length+' 套'
  }
  function search(q){state.query=q;update()}
  function set(key,i){
    state[key]=dimensions[key][1][i-1]||''
    update()
    $('.tpl-'+key+' [aria-pressed=true]').focus({preventScroll:true})
  }
  function clear(){
    Object.assign(state,{subject:'',scene:'',query:''})
    $('.tpl-search input').value=''
    update()
    $('.tpl-cards [aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  }
  function page(i){
    state.page=i
    $('.tpl-preview').innerHTML=preview()
    $('.tpl-preview [aria-pressed=true]')?.focus({preventScroll:true})
  }
  function enlarge(){
    const t=entries[state.selected]||filter(state)[0]
    if(!t)return
    const file=state.fileFor(t.id),i=file.blocks.length>1?state.page:0
    modal(t.name+' · '+(i?'内页':'封面'),DesignSlides.art(file,i),'',1000)
  }
  return {gallery,search,set,clear,page,enlarge}
})()
