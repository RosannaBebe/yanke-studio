// Structure confirmation and sequential, interruptible lesson design.
function createOutlineEditor({current,editor,options,button,title,bar,summary,mark,refresh,pointView}){
  const model=OutlineLessons,engine=OutlineEngine
  const editing=()=>editor()&&current().step===2
  const arranging=()=>editing()&&!current().designMode
  const designing=()=>editing()&&current().designMode
  const total=s=>model.total(s.chapters)
  const count=s=>s.chapters.length+' 章 · '+model.entries(s).length+' 节'
  const label=(i,j)=>'第 '+(i+1)+' 章 · 第 '+(j+1)+' 节'
  let job=null
  const running=s=>job?.s===s
  function leave(){
    if(job)clearTimeout(job.timer)
    job=null
  }
  function controls(i,j,n){
    const index=j<0?i:j
    const act=(icon,text,method)=>ic(icon,text,'CoursePlan.'+method)
    return `<div class="oa-tools">
      ${index?act('up','上移','move('+i+','+j+',-1)'):''}
      ${index<n-1?act('down','下移','move('+i+','+j+',1)'):''}
      ${act('pen',j<0?'编辑章':'编辑课节','structureForm('+i+','+j+')')}
      ${n>1?act('trash',j<0?'删除章':'删除课节','removeStructure('+i+','+j+')'):''}</div>`
  }
  function arrangement(s){
    const minutes=engine.minutes(s.profile),diff=minutes-total(s)
    return `<section class="panel sy-box oa-arrange">
      ${title('确认章节安排','先核对章、节的顺序和课时。确认后，星知将从第一节开始逐节设计。',button('添加章','structureForm(-1,-1)','plus','gentle'))}
      <div class="oa-totals"><b>${count(s)}</b><span class="${diff?'sy-error':''}">${total(s)} / ${minutes} 分钟${diff?' · '+(diff>0?'剩余':'超出')+Math.abs(diff)+' 分钟':''}</span>
        ${button('重新分配课时','balance()','','text sm')}</div>
      ${s.chapters.map((c,i)=>`<div class="oa-group" data-chapter="${i}">
        <div class="oa-row oa-parent">
          <button class="oa-expand" aria-expanded="true" onclick="CoursePlan.fold(this)">${I('down',16)}<span>第 ${i+1} 章</span><b>${esc(c.title)}</b></button>
          ${button('添加课节',`structureForm(${i},-2)`,'plus','text sm')}
          <small>${c.lessons.length} 节</small><span>${c.mins} 分钟</span>${controls(i,-1,s.chapters.length)}
        </div>
        <div>${c.lessons.map((l,j)=>`<div class="oa-row oa-child">
          <button class="oa-name" title="编辑课节" onclick="CoursePlan.structureForm(${i},${j})"><span>${i+1}.${j+1}</span>${esc(l.title)}</button>
          <small>${model.modes[l.mode]}</small><span>${l.mins} 分钟</span>${controls(i,j,c.lessons.length)}</div>`).join('')}</div></div>`).join('')}
      </section>
      ${bar('back(1)','确认并开始设计','startDesign()','spark',diff?'请先核对总时长':count(s)+' · '+minutes+' 分钟')}`
  }
  function fold(b){
    const box=b.parentNode.nextElementSibling
    box.hidden=!box.hidden
    b.setAttribute('aria-expanded',String(!box.hidden))
  }
  function changed(){
    current().confirmed=false
    const folded=[...document.querySelectorAll('.oa-expand[aria-expanded="false"]')].map(b=>b.closest('.oa-group').dataset.chapter)
    closeModal();mark();render()
    for(const i of folded){
      const button=$('.oa-group[data-chapter="'+i+'"] .oa-expand')
      if(button)fold(button)
    }
  }
  function move(i,j,dir){
    if(!arranging())return
    const list=j<0?current().chapters:current().chapters[i].lessons
    const k=j<0?i:j
    if(!list[k+dir])return
    list.splice(k+dir,0,...list.splice(k,1))
    changed()
  }
  function balance(){
    if(!arranging())return
    const s=current()
    if(!model.distribute(s,engine.minutes(s.profile)))return toast('每节至少需要 1 分钟，请减少课节或增加总时长')
    changed();toast('已根据难度、结课要求和课节类型重新分配时长')
  }
  function structureForm(i,j){
    if(!arranging())return
    const s=current(),c=s.chapters[i],chapter=j===-1
    const item=chapter?c:c.lessons[j],name=chapter?'章':'课节'
    const minutes=item?.mins??(engine.minutes(s.profile)>total(s)?engine.minutes(s.profile)-total(s):45)
    modal((item?'编辑':'添加')+name,input('syName',name+'名称',item?.title)+
      (chapter?input('syGoal','教学目标',c?.goal,2):`<label class="field" for="syMode">课节类型</label><select id="syMode">${options(model.modes,item?.mode??1)}</select>
        <label class="field">关联要点</label>${c.points.map((p,k)=>`<label class="sy-check"><input type="checkbox" name="oaPoint" value="${k}" ${!item||item.ids.includes(k)?'checked':''}>${p.kind}点 · ${esc(p.name)}</label>`).join('')}`)+
      `<label class="field" for="syMinutes">时长（分钟）</label><input type="number" min="${chapter&&item?item.lessons.length:1}" max="9007199254740991" required id="syMinutes" value="${minutes}">
      <p class="note">${chapter?'调整章时长时，章内各节按原时长比例分配。':'课节时长计入本章。每个教学要点至少关联一节课。'}</p>`,
      confirmBtn('保存',`CoursePlan.structureSave(${i},${j})`))
  }
  function structureSave(i,j){
    if(!arranging())return
    const s=current(),c=s.chapters[i],mins=+val('syMinutes'),name=val('syName')
    if(!name)return invalid('syName')
    if(!Number.isSafeInteger(mins)||!$('#syMinutes').checkValidity())return $('#syMinutes').reportValidity()
    if(j===-1){
      if(!val('syGoal'))return invalid('syGoal')
      const chapter={title:name,goal:val('syGoal'),mins}
      if(c){
        if(mins!==c.mins){
          for(const l of c.lessons)l.weight=l.mins
          engine.allocate(c.lessons,mins)
        }
        Object.assign(c,chapter)
      }else{
        chapter.points=[];model.seed(chapter);s.chapters.push(chapter)
      }
    }else{
      const ids=[...document.querySelectorAll('#modal input[name=oaPoint]:checked')].map(el=>+el.value)
      if(!ids.length)return toast('请至少关联一个教学要点')
      const missing=c.points.find((p,k)=>!ids.includes(k)&&!c.lessons.some((l,n)=>n!==j&&l.ids.includes(k)))
      if(missing)return toast('请先为「'+missing.name+'」关联其他课节')
      const lesson={title:name,mins,mode:+val('syMode'),ids}
      if(j<0)c.lessons.push(lesson)
      else c.lessons[j]=lesson
      c.mins=model.total(c.lessons)
    }
    changed()
    if(i<0||j===-2){
      const group=$('.oa-group[data-chapter="'+(i<0?s.chapters.length-1:i)+'"]')
      const toggle=group.querySelector('.oa-expand')
      if(toggle.getAttribute('aria-expanded')==='false')fold(toggle)
      group.lastElementChild.lastElementChild.scrollIntoView({block:'center'})
    }
  }
  function removeStructure(i,j,ok=false){
    if(!arranging())return
    const s=current(),c=s.chapters[i],list=j<0?s.chapters:c.lessons
    if(list.length<=1)return
    if(!ok)return modal('确认删除',j<0?`删除「${esc(c.title)}」及该章的全部课节和要点？`:
      `删除「${esc(c.lessons[j].title)}」？仅在本节出现的要点会移到相邻课节。`,confirmBtn('删除',`CoursePlan.removeStructure(${i},${j},true)`))
    if(j<0)s.chapters.splice(i,1)
    else model.removeLesson(c,j)
    changed()
  }

  function tree(s,next){
    const list=model.entries(s),done=list.filter(x=>x.l.design).length
    const selected=(i,j)=>s.selected?.i===i&&s.selected.j===j
    const node=(i,j,enabled,content)=>`<button class="${j<0?'oa-chapter':'oa-lesson'}" aria-pressed="${selected(i,j)}" ${enabled?`onclick="CoursePlan.focus(${i},${j})"`:'disabled'}>${content}</button>`
    const active=running(s)
    return `<section class="panel sy-chapters">
      <div class="between"><h2>章节目录</h2><small>${count(s)}</small></div>
      <div class="oa-progress"><span>${active?'正在设计':next?'设计已停止':'设计完成'}</span><span>${done} / ${list.length} 节</span></div>
      <div class="sy-meter"><span style="width:${100*done/list.length}%"></span></div>
      <div class="oa-actions">${next?(active?button('停止设计','stopDesign()','','btn compact'):button('继续设计','startDesign()','play','gentle')):''}
        ${button('重置设计','resetDesign()','reset','text sm')}</div>
      <nav class="oa-tree" aria-label="章节目录">${s.chapters.map((c,i)=>`<div class="oa-branch">
        <div><button class="oa-expand" aria-expanded="true" onclick="CoursePlan.fold(this)" aria-label="展开或折叠第 ${i+1} 章">${I('down',16)}</button>
        ${node(i,-1,model.ready(c),`<b>第 ${i+1} 章　${esc(c.title)}</b><small>${c.mins} 分钟</small>`)}</div>
        <div>${c.lessons.map((l,j)=>node(i,j,!!l.design,`<span>${i+1}.${j+1}</span><b>${esc(l.title)}</b>
          ${l.design?I('check',15):active&&l===next?.l?'<i class="oa-spinner"></i>':'<small>待设计</small>'}`)).join('')}</div>
        </div>`).join('')}</nav></section>`
  }
  function blocks(l){
    return `<div class="oa-blocks">${l.design.map(b=>`<div class="oa-block">
      <span class="oa-step" data-label="${esc(b.label)}">${esc(b.label)}</span>
      <div><div class="between"><b>${esc(b.title)}</b><small>${b.mins} 分钟</small></div>
      <div class="oa-task">${esc(b.task)}</div><p><b>设计思路</b>　${esc(b.why)}</p></div></div>`).join('')}</div>`
  }
  function content(s){
    if(!s.selected)return ''
    const {i,j}=s.selected,c=s.chapters[i],l=c?.lessons[j]
    if(j===-1&&model.ready(c))return `<section class="panel sy-box oa-detail">
      ${title('第 '+(i+1)+' 章　'+c.title,c.lessons.length+' 节 · '+c.mins+' 分钟')}
      <h3>章节简介</h3><p>${esc(model.overview(c))}</p><h3>教学目标</h3><p>${esc(c.goal)}</p></section>`
    if(!l?.design)return ''
    const edit=!running(s)
    return `<section class="panel sy-box oa-detail">
      <div class="oa-kicker">${label(i,j)}　·　${model.modes[l.mode]}　·　${l.mins} 分钟</div>
      <div class="between"><h2>${esc(l.title)}</h2>${edit?button('编辑环节','editBlocks()','pen','text sm'):''}</div>
      ${blocks(l)}
      <details class="oa-points"><summary>教学要点与材料建议 · ${l.ids.length} 项</summary>
        ${l.ids.map(k=>pointView(c.points[k],i,k,edit)).join('')}
        ${edit?`<div class="row wrap mt">${button('添加知识点',`pointForm(${i},-1)`,'plus','btn compact')+
          button('添加技能点',`pointForm(${i},-2)`,'plus','btn compact')}</div>`:''}
      </details></section>`
  }
  function stage(s){
    const next=model.next(s),active=running(s)
    const progress=next?`<div class="panel oa-loading" role="status">
        ${active?'<i class="oa-spinner"></i>':I('clock',19)}
        <div><b>${active?'正在设计':'下一节'}　${label(next.i,next.j)}</b><p>${esc(next.l.title)}</p></div>
        ${active&&!job.follow?button('跟随进度','follow()','','text sm'):''}</div>`:''
    return `<div class="sy-columns sy-outline">${tree(s,next)}
      <div class="sy-side">${content(s)}${progress}</div></div>
      ${bar('back(1)','新知新技扫描',next?'':'finish()','chev',next?'完成全部课节后可进入新知新技扫描':'全部课节已设计完成')}`
  }
  function outline(s){
    for(const c of s.chapters)model.seed(c)
    if(!s.designMode)return summary(s.profile)+arrangement(s)
    return summary(s.profile)+`<div id="oaStudio">${stage(s)}</div>`
  }
  function redraw(reveal=false){
    const root=$('#oaStudio')
    if(!root)return
    const old=root.querySelector('.oa-tree'),y=old.scrollTop
    const hidden=[...old.querySelectorAll('.oa-expand')].map(b=>b.getAttribute('aria-expanded')==='false')
    const expanded=root.querySelector('.oa-points')?.open
    root.innerHTML=stage(current())
    const list=root.querySelector('.oa-tree')
    const selected=list.querySelector('[aria-pressed=true]')
    list.querySelectorAll('.oa-expand').forEach((b,k)=>{
      if(hidden[k]&&!(reveal&&b.closest('.oa-branch').contains(selected)))fold(b)
    })
    list.scrollTop=y
    if(reveal&&selected){
      const item=selected.getBoundingClientRect(),box=list.getBoundingClientRect()
      if(item.top<box.top||item.bottom>box.bottom)list.scrollTop+=item.top-box.top-box.height/2
    }else if(!reveal&&expanded&&root.querySelector('.oa-points'))root.querySelector('.oa-points').open=true
  }
  function focus(i,j){
    if(!designing())return
    const s=current(),c=s.chapters[i]
    if(!c||(j===-1?!model.ready(c):!c.lessons[j]?.design))return
    if(running(s))job.follow=false
    s.selected={i,j};save();redraw(true)
  }
  function follow(){
    if(!designing()||!running(current()))return
    job.follow=true
    const last=model.entries(job.s).filter(x=>x.l.design).at(-1)
    if(last)job.s.selected={i:last.i,j:last.j}
    redraw(true)
  }
  function startDesign(){
    if(!editing()||job)return
    if(pendingStudioState)return toast('另一标签页有更新，请返回工作台同步后再设计')
    const s=current()
    if(total(s)!==engine.minutes(s.profile))return toast('请先核对总时长，或点击「重新分配课时」')
    if(!model.next(s))return
    s.designMode=true
    const run=job={s,follow:true}
    mark();refresh()
    const advance=()=>{
      if(job!==run)return
      if(!designing()||current()!==s||pendingStudioState){
        leave();if(current()===s&&designing())redraw();return
      }
      const x=model.next(s)
      if(!x){leave();redraw();return}
      model.design(x.c,x.l,s.profile)
      if(run.follow)s.selected={i:x.i,j:x.j}
      mark()
      if(!model.next(s))leave()
      else run.timer=setTimeout(advance,1600)
      redraw(run.follow)
    }
    run.timer=setTimeout(advance,1450)
  }
  function stopDesign(){
    if(!designing()||!running(current()))return
    leave();redraw()
  }
  function resetDesign(ok=false){
    if(!designing())return
    stopDesign()
    if(!ok)return modal('重置课节设计','重置后返回章节安排，保留章、节、课时和教学要点，清除已生成及手动编辑的教学环节。',confirmBtn('确认重置','CoursePlan.resetDesign(true)'))
    model.reset(current());mark();refresh()
  }
  function editBlocks(){
    if(!designing()||job)return
    const s=current(),{i,j}=s.selected,l=s.chapters[i].lessons[j]
    if(!l?.design)return
    modal('编辑教学环节',`<div class="sy">本节共 ${l.mins} 分钟，请保持各环节时长之和不变。
      ${l.design.map((b,n)=>`<div class="oa-edit"><div class="sy-grid">
        <label>${b.label} · 环节名称<input id="oaTitle${n}" value="${esc(b.title)}"></label>
        <label>分钟<input type="number" id="oaMin${n}" min="1" value="${b.mins}" required></label></div>
        ${input('oaTask'+n,'教学安排',b.task,2)+input('oaWhy'+n,'设计思路',b.why,2)}</div>`).join('')}</div>`,
      confirmBtn('保存设计','CoursePlan.saveBlocks()'),620)
  }
  function saveBlocks(){
    if(!designing()||job)return
    const s=current(),{i,j}=s.selected,l=s.chapters[i].lessons[j]
    const blocks=l.design.map((b,n)=>({...b,title:val('oaTitle'+n),mins:+val('oaMin'+n),task:val('oaTask'+n),why:val('oaWhy'+n)}))
    for(const [n,b] of blocks.entries()){
      for(const id of ['oaTitle','oaTask','oaWhy'])if(!val(id+n))return invalid(id+n)
      if(!Number.isSafeInteger(b.mins)||b.mins<1)return $('#oaMin'+n).reportValidity()
    }
    if(model.total(blocks)!==l.mins)return toast('环节时长之和应为 '+l.mins+' 分钟')
    l.design=blocks;l.edited=true;mark();closeModal();redraw()
  }
  return {outline,move,balance,fold,structureForm,structureSave,removeStructure,focus,follow,blocks,
    startDesign,stopDesign,resetDesign,editBlocks,saveBlocks,leave,running}
}
