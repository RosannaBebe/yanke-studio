// Private introductory lesson drafts. Selecting a course reads its outline only.
const IntroStudio=(()=>{
  const plan=IntroPlan
  let d,preview=false,busy=false,saved=true
  const key=()=>'xingzhi.intro.'+accountId+'.'+activeRoleId+'.'
  const allowed=(item=d)=>!!item&&can(0,'agent')&&canDevelop()&&item.actor===accountId&&item.role===activeRoleId&&
    item.sources.every(s=>s.plan?can('outline')&&canAccessProject(state.projs[s.project]):!s.id||assetList().some(a=>a.id===s.id))
  const active=()=>page===15&&allowed()
  const act=(name,action,icon='',kind='btn')=>btn(name,'IntroStudio.'+action,icon,kind)
  const status=()=>saved?'已保存到本机':'仅本次有效，请及时导出'
  function persist(){
    d.edited=Date.now()
    try{localStorage.setItem(key()+d.id,JSON.stringify(d));saved=true}catch{saved=false}
    if($('#igStatus'))$('#igStatus').textContent=status()
  }
  function read(id){
    if(!/^R[a-z0-9]+$/.test(id))return
    try{
      const item=JSON.parse(localStorage.getItem(key()+id))
      if(item?.id===id&&allowed(item))return item
    }catch{}
  }
  function recents(){
    const list=[]
    try{
      for(const k of Object.keys(localStorage)){
        if(!k.startsWith(key()))continue
        const item=read(k.slice(key().length))
        if(item)list.push(item)
      }
    }catch{}
    if(!list.length)return ''
    return `<details class="ds-recent ig-recent"><summary>${I('book',16)} 继续制作导学课 <span>${list.length}</span>${I('down',14)}</summary>
      <div>${list.sort((a,b)=>b.edited-a.edited).map(x=>`<button onclick="IntroStudio.open('${x.id}')">${I('book',17)}
        <b>${esc(x.name||x.request)}</b><small>${x.name?plan.duration(x.seconds):'待选课程'}</small>${I('chev',15)}</button>`).join('')}</div></details>`
  }
  function enter(push){
    preview=false;busy=false
    if(push)history.pushState({introFromHome:true},'','#intro-'+d.id)
    go(15)
  }
  function open(id,push=true){
    const item=read(id)
    if(!item)return false
    d=item;saved=true;enter(push)
    return true
  }
  function route(){
    const id=location.hash.match(/^#intro-(R[a-z0-9]+)$/)?.[1]
    return !!id&&open(id,false)
  }
  function leave(){
    if(location.hash.startsWith('#intro-'))history.replaceState(null,'',location.pathname+location.search)
  }
  function home(){
    if(history.state?.introFromHome)history.back()
    else go(0)
  }
  function options(){
    if(!mayOpenProject()||!can('outline'))return []
    return permittedProjects().flatMap(p=>p.units.map((u,i)=>({id:p.id,i,name:u.title,project:p.name})))
  }
  function useCourse(p,i){
    const c=plan.course(p,i)
    d.name=c.name;d.topics=c.topics;d.source=c.source
    d.goal||=c.goal;d.audience||=c.audience
    d.sources.push({plan:true,project:p.id})
  }
  function ready(){
    return '《'+d.name+'》的导学课讲稿已写好，预计 '+plan.duration(d.seconds)+'。'+(d.topics.length?'我按课程目录安排了学习路线。':'')+
      '你可以直接编辑，也可以告诉我想改哪段。'
  }
  function start(task,docs,sources){
    if(!StudioHome.active())return deny()
    d={...plan.init(task,docs),id:newId(),actor:accountId,role:activeRoleId,pages:task.pages,
      sources:sources.map(({plan,project,id})=>({plan,project,id}))}
    if(!allowed())return deny()
    const matches=options().filter(x=>x.name===d.name)
    if(!docs.length&&matches.length===1){
      useCourse(state.projs[matches[0].id],matches[0].i)
      d.script=plan.make(d)
    }
    d.chat.push([d.request,d.name?ready():'我先按 '+plan.duration(d.seconds)+' 安排了导学课结构。要介绍哪门课程？你可以发来课名或大纲，'+(options().length?'也可以直接选一门已有课程。':'我会接着写讲稿。')])
    persist();enter(true)
    if(d.name&&d.requested.includes('ppt'))slides()
  }
  function header(){
    return `<div class="ig-head"><div>${ic('chev','返回首页','IntroStudio.home()')}<h1>制作导学课</h1><small id="igStatus">${status()}</small></div>
      ${d.name?`<div class="ig-actions">${canWriteAsset(4,-1)?act(d.stored?'已存入资源中心':'存入资源中心','store()','folder','ig-store'):''}
        ${act('导出讲稿','download(this)','download')+act('生成课件','slides()','ppt','primary')}</div>`:''}</div>`
  }
  function canvas(){
    return `<section class="ig-sheet">
      <div class="ig-title"><div><div class="ig-meta">${I('clock',15)} ${d.name?'导学课讲稿':'建议时长'}　${plan.duration(d.seconds)} <i></i> 5 个环节</div>
        <h2>${d.name?esc(d.name):'导学课结构'}</h2></div>
        ${d.name?act(preview?'继续编辑':'预览','toggle()',preview?'pen':'eye','btn compact'):''}</div>
      ${!d.name?'<p class="ig-note">确定课程后，我会把每个环节写成可以直接讲的内容。</p>':
        `<p class="ig-note">${esc([d.audience,d.source].filter(Boolean).join('　·　')||'可在对话中调整听众和时长')}</p>`}
      <ol class="ig-steps">${plan.structure.map(([title,detail],i)=>`<li>
        <div><b>${title}</b><time>${plan.time(d.seconds,i)}</time></div>
        ${!d.name||preview?`<p>${esc(d.name?d.script[i]:detail)}</p>`:`<textarea aria-label="${title}讲稿" rows="2" oninput="IntroStudio.edit(${i},this)">${esc(d.script[i])}</textarea>`}</li>`).join('')}</ol>
    </section>`
  }
  const choice=x=>`<button class="ig-pick" onclick="IntroStudio.pick(${x.id},${x.i})">${I('folder',17)}<span>${esc(x.name)}</span>${I('chev',14)}</button>`
  function picker(){
    const list=options()
    if(!list.length)return ''
    const recent=StudioHome.recents().map(r=>list.find(x=>x.id===r.id&&x.i===r.i)).filter(Boolean)
    return `<div class="ig-options"><div class="between"><small>${recent.length?'最近编辑的课程':'已有课程'}</small>
      ${act('全部课程','all()','search','text sm')}</div><div id="igList">${(recent.length?recent:list).slice(0,3).map(choice).join('')}</div></div>`
  }
  function all(){
    if(!active()||d.name)return
    const panel=$('.ig-options')
    panel.innerHTML=`<input type="search" id="igSearch" placeholder="搜索课程或项目" aria-label="搜索课程或项目" oninput="IntroStudio.search()"><div class="ig-results" id="igList"></div>`
    search()
    $('#igSearch').focus()
  }
  function search(){
    if(!active()||d.name)return
    const q=val('igSearch').toLowerCase()
    $('#igList').innerHTML=options().filter(x=>(x.name+x.project).toLowerCase().includes(q)).map(choice).join('')||'<p>没有匹配的课程，可以直接在对话里告诉我课名。</p>'
  }
  function conversation(){
    const context=agentTaskContext({way:d.source?3:0,title:d.name,ask:d.request,goal:d.goal,audience:d.audience,evidence:d.topics.join(' ')})
    return `<section class="ig-agent">
      <div class="ig-agent-title">${bot}<b>课程制作 Agent</b><small>本地模拟</small></div>
      <div class="ig-chat" aria-live="polite">
        ${d.chat.map(([msg,reply])=>`<p class="ig-user">${esc(msg)}</p><p>${esc(reply)}</p>`).join('')}
        ${d.name?context?`<details><summary>查看制课指令与参考记忆</summary><p>${esc(context.trim())}</p></details>`:'':picker()}
      </div>
      <div class="ig-compose">
        <textarea id="igReply" rows="2" aria-label="回复课程制作 Agent" placeholder="${d.name?'例如，改成 3 分钟，面向大一新生':'输入课程名，或粘贴一份课程大纲…'}"
          onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();IntroStudio.reply()}"></textarea>
        <div class="between"><input hidden id="igFile" type="file" accept="${MaterialFiles.accept}" onchange="IntroStudio.upload(this)">
          ${btn('上传大纲',"$('#igFile').click()",'paper','ig-upload')}
          <button id="igSend" aria-label="发送给课程制作 Agent" onclick="IntroStudio.reply()">${I('up',18)}</button>
        </div>
      </div>
    </section>`
  }
  function grow(el){el.style.height='auto';el.style.height=el.scrollHeight+3+'px'}
  function resize(){if(active())document.querySelectorAll('.ig-steps textarea').forEach(grow)}
  window.addEventListener('resize',resize)
  function screen(){
    queueMicrotask(()=>{
      resize()
      const chat=$('.ig-chat')
      if(chat&&d.chat.length>1)chat.scrollTop=chat.scrollHeight
    })
    return `<div class="ig-grid">${canvas()}${conversation()}</div>`
  }
  function edit(i,el){
    if(!active())return
    d.script[i]=el.value;d.custom[i]=true;d.stored=false
    const b=$('.ig-store')
    if(b){b.disabled=false;b.innerHTML=I('folder',17)+'存入资源中心'}
    grow(el);persist()
  }
  function toggle(){
    if(!active())return
    preview=!preview
    $('.ig-sheet').outerHTML=canvas()
    resize()
  }
  function finish(message,answer,changed=false){
    if(changed){d.stored=false;preview=false}
    d.chat.push([message,answer]);persist();render()
    if(changed&&d.name&&d.requested.includes('ppt'))slides()
  }
  function pick(id,i){
    const p=state.projs[id]
    if(busy||!active()||d.name||!can('outline')||!canAccessProject(p)||!p.units[i])return
    useCourse(p,i)
    d.script=plan.make(d)
    finish(d.name,ready(),true)
  }
  function answer(msg,docs=[]){
    const wasReady=!!d.name
    const update=msg.match(/(?:第\s*([1-5一二三四五])\s*段|(开场(?:引入)?|学习收获|学习路线|体验任务|第一步))(?:的?讲稿)?\s*(?:(?:改为|改成|换成|写成)\s*[：:]?|[：:])\s*([\s\S]+)/)
    if(wasReady&&update){
      const k=update[1]?(Number(update[1])||'一二三四五'.indexOf(update[1])+1)-1:plan.structure.findIndex(([s])=>s.startsWith(update[2]))
      if(k>=0&&update[3].trim()){
        d.script[k]=update[3].trim();d.custom[k]=true
        return finish(msg,'已修改「'+plan.structure[k][0]+'」，其他段落保持原样。',true)
      }
    }
    const raw=docs.length?'':msg
    const info=plan.facts(raw),from=plan.source(raw,docs)
    const timed=QuickPlan.secondsFor(raw.split('\n').filter(s=>!/^\s*第[一二三四五六七八九十\d]+[讲章节课]/.test(s)).join(' '))
    if(wasReady&&/(?:做|生成|制作|转成|导出).{0,8}(ppt|幻灯片|课件)/i.test(raw))return slides()
    const choice=raw.match(/^(?:选|就选|用|就用)?第?([123一二三])(?:个|门|个课程|门课|个吧|个课程吧|门课程)?[。！]?$/)
    if(!wasReady&&choice){
      const i=Number(choice[1])||'一二三'.indexOf(choice[1])+1
      const item=document.querySelectorAll('#igList .ig-pick')[i-1]
      if(item)return item.click()
      return finish(msg,'没有找到对应的课程。请直接告诉我课名，或从课程列表里选一门。')
    }
    if(timed)d.seconds=timed
    if(info.audience||from.audience)d.audience=info.audience||from.audience
    if(info.goal||from.goal)d.goal=info.goal||from.goal
    if(from.source){
      d.source=from.source;d.topics=from.topics
    }
    if(!wasReady){
      const title=QuickPlan.introName(raw)||from.name
      const matches=options().filter(x=>x.name===title)
      if(matches.length===1&&!from.source)useCourse(state.projs[matches[0].id],matches[0].i)
      else d.name=title||''
      if(!d.name)return finish(msg,'已保留这次补充。还需要一个课程名，例如「Python 数据分析入门」，也可以直接选择一门课程。')
    }else if(!timed&&!info.audience&&!info.goal&&!from.source){
      return finish(msg,'可以告诉我新的时长和听众，或直接指定改哪一段。例如「第一段改为：大家见过这样的情况吗？」')
    }
    if(!wasReady||info.audience||info.goal||from.source){
      const suggestions=plan.make(d)
      d.script=suggestions.map((s,i)=>d.custom[i]?d.script[i]:s)
    }
    const notes=[timed?'时长调整为 '+plan.duration(d.seconds):'',info.audience?'听众改为'+info.audience:'',info.goal?'已更新学习收获':'',from.source?'已按大纲更新学习路线':'']
    finish(msg,wasReady?notes.filter(Boolean).join('，')+'。'+(Object.keys(d.custom).length?'已保留你改过的段落。':''):ready(),true)
  }
  function reply(){
    if(!active()||busy)return
    const msg=val('igReply')
    if(!msg)return $('#igReply').focus()
    answer(msg)
  }
  async function upload(el){
    if(!active()||!el.files.length||busy)return
    const owner=d
    busy=true;$('#igSend').disabled=true;el.disabled=true
    const note=$('.ig-upload')
    note.textContent='正在读取…'
    try{
      const {docs,warnings}=await MaterialFiles.readAll(Array.from(el.files),1)
      if(!active()||owner!==d)return
      if(warnings.length)toast(warnings.join(' '))
      if(docs.length){
        const text=$('#igReply').value
        answer('上传了《'+docs[0].name+'》',docs)
        if($('#igReply'))$('#igReply').value=text
      }
    }finally{
      if(owner===d)busy=false
      el.disabled=false;el.value='';note.innerHTML=I('paper',17)+'上传大纲'
      if($('#igSend'))$('#igSend').disabled=false
    }
  }
  function valid(){
    if(!active()||!d.name||!d.script.length)return false
    const i=d.script.findIndex(s=>!s.trim())
    if(i<0)return true
    if(preview)toggle()
    document.querySelectorAll('.ig-steps textarea')[i].focus()
    toast('请先补上「'+plan.structure[i][0]+'」的讲稿')
    return false
  }
  function slides(){
    if(!valid())return
    d.requested=[];persist()
    SlideStudio.fromIntro(d,plan.pack(d))
  }
  function store(){
    if(!valid()||d.stored)return
    if(!canWriteAsset(4,-1))return deny()
    if(pendingStudioState)return toast('其他标签页有更新，请刷新后再存入。')
    const body=plan.pack(d).files[0].blocks.map(([h,b])=>h+'\n'+b).join('\n\n')
    addToLibrary({name:d.name+' · 导学课',kind:3,body})
    save();d.stored=true;persist()
    $('.ig-store').textContent='已存入资源中心'
    toast('导学课已存入资源中心')
  }
  async function download(button){
    if(!valid()||button.disabled)return
    button.disabled=true
    try{await MaterialExport.exportPack(plan.pack(d),0)}
    catch(e){console.error(e);toast('导出失败，请稍后重试')}
    finally{button.disabled=false}
  }
  return {active,allowed,open,start,route,leave,home,recents,header,screen,pick,all,search,reply,upload,edit,toggle,slides,store,download}
})()
