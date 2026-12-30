// Standalone presentations are private drafts, independent of course approval.
const SlideStudio=(()=>{
  let draft,undo=[],redo=[],pendingEdit='',message='',presenting=false,saved=true
  const prefix=()=>`xingzhi.ppt.${accountId}.${activeRoleId}.`
  const canCreate=()=>can(0,'agent')&&canDevelop()
  const permitted=d=>canCreate()&&d?.actor===accountId&&d.role===activeRoleId&&
    d.sources.every(s=>s.plan?can('outline')&&canAccessProject(state.projs[s.project]):!s.id||state.lib.some(a=>a.id===s.id&&permittedAsset(a)))
  const allowed=()=>permitted(draft)
  const active=()=>page===14&&allowed()
  const ppt=()=>draft.pack.files.find(f=>f.key==='ppt')
  const pages=()=>ppt().blocks
  const current=()=>pages()[draft.index]
  const act=(label,fn,icon='',cl='btn')=>btn(label,'SlideStudio.'+fn,icon,cl)
  const tool=(name,label,fn,disabled=false)=>`<button class="icon" title="${label}" aria-label="${label}" onclick="SlideStudio.${fn}" ${disabled?'disabled':''}>${I(name,18)}</button>`
  function read(id){
    if(!/^R[a-z0-9]+$/.test(id))return
    try{
      const item=JSON.parse(localStorage.getItem(prefix()+id))
      if(item?.id===id&&permitted(item)&&item.pack?.files?.find(f=>f.key==='ppt')?.blocks?.[item.index])return item
    }catch{}
  }
  function persist(){
    draft.edited=Date.now()
    try{localStorage.setItem(prefix()+draft.id,JSON.stringify(draft));saved=true}catch{saved=false}
    const el=$('#dsStatus')
    if(el){el.textContent=status();el.classList.toggle('warn',!saved)}
  }
  const status=()=>saved?'已保存到本机':'仅本次有效，请及时导出'
  function recents(){
    if(!canCreate())return ''
    const list=[]
    try{
      for(const key of Object.keys(localStorage)){
        if(!key.startsWith(prefix()))continue
        const d=read(key.slice(prefix().length))
        if(d)list.push(d)
      }
    }catch{}
    if(!list.length)return ''
    list.sort((a,b)=>b.edited-a.edited)
    return `<details class="ds-recent"><summary>${I('ppt',16)} 继续编辑课件 <span>${list.length}</span>${I('down',14)}</summary>
      <div>${list.map(d=>`<button onclick="SlideStudio.open('${d.id}')">${I('ppt',17)}<b>${esc(d.pack.name||'未命名课件')}</b>
        <small>${d.pack.files.find(f=>f.key==='ppt').blocks.length} 页</small>${I('chev',15)}</button>`).join('')}</div></details>`
  }
  function start(task,docs,sources){
    if(!StudioHome.active())return deny()
    const pack=QuickPlan.build(task,docs),file=pack.files.find(f=>f.key==='ppt')
    SlideLayout.prepare(file,pack.sample)
    draft={id:newId(),actor:accountId,role:activeRoleId,pack,index:0,request:task.text,
      sources:sources.map(({id,plan,project})=>({id,plan,project})),log:[]}
    draft.firstReply=introduction()
    persist()
    enter(true)
  }
  function fromIntro(info,script){
    if(!IntroStudio.active())return deny()
    const task={text:info.request,topic:info.name,seconds:info.seconds,intro:true,kinds:['ppt'],pages:info.pages>0&&info.pages<=12?info.pages:5}
    const pack=QuickPlan.build(task,[]),file=pack.files[0]
    const parts=script.files[0].blocks
    // Keep the teacher's edits even when several sections share a single slide.
    const sections=parts.map(([h,b,phase])=>[h.split('　').at(-1),b,phase])
    if(task.pages<=sections.length){
      file.blocks=Array.from({length:task.pages},(_,i)=>{
        const group=sections.slice(Math.floor(i*sections.length/task.pages),Math.floor((i+1)*sections.length/task.pages))
        return [task.pages===1?info.name:group[0][0],group.map(s=>s[1]).join('\n'),'导学']
      })
    }else{
      let i=0
      file.blocks=file.blocks.map(b=>/^\d+:\d+/.test(b[0])?sections[i++]:b)
    }
    pack.framework=false
    SlideLayout.prepare(file,pack.sample)
    draft={id:newId(),actor:accountId,role:activeRoleId,pack,index:0,request:'把《'+info.name+'》导学课做成课件',
      sources:copy(info.sources),log:[]}
    draft.firstReply=introduction()
    persist();enter(true)
  }
  function open(id,push=true){
    const found=read(id)
    if(!found)return false
    draft=found;saved=true
    enter(push)
    return true
  }
  function enter(push){
    undo=[];redo=[];pendingEdit='';message='';presenting=false
    if(push)history.pushState({pptFromHome:true},'','#ppt-'+draft.id)
    go(14)
  }
  function home(){
    if(history.state?.pptFromHome)history.back()
    else{history.replaceState(null,'',location.pathname+location.search);go(0)}
  }
  function route(){
    const id=location.hash.match(/^#ppt-(R[a-z0-9]+)$/)?.[1]
    if(id&&open(id,false))return true
    if(page===14)go(0)
    return false
  }
  function leave(){
    presenting=false
    $('#dsShow')?.remove()
    if(document.fullscreenElement?.id==='dsShow')document.exitFullscreen().catch(()=>{})
    if(location.hash.startsWith('#ppt-'))history.replaceState(null,'',location.pathname+location.search)
  }
  function header(){
    return `<header class="ds-top"><div class="ds-identity">
      ${tool('chev','返回首页','home()')}<span class="ds-icon">${I('ppt',19)}</span>
      <input id="dsName" aria-label="课件名称" maxlength="100" value="${esc(draft.pack.name)}" oninput="SlideStudio.edit(-1,this.value)" onblur="SlideStudio.finishEdit()">
      <small id="dsStatus" class="${saved?'':'warn'}">${status()}</small></div>
      <div class="ds-actions">${canWriteAsset(2,-1)?act(ppt().saved?'已存入资源中心':'存入资源中心','store()','folder','ds-store'):''}
      ${act('导出 PPTX','download(this)','download','btn ds-export')}
      ${act('放映','play()','play','primary')}</div></header>`
  }
  function art(i,editable=false){
    const pieces=SlideLayout.layout(ppt(),i)
    return `<div class="ds-art">${pieces.map(o=>{
      const pos=`left:${o.x/12.8}%;top:${o.y/7.2}%;width:${o.w/12.8}%;height:${o.h/7.2}%;`
      if(o.shape)return `<span style="${pos}background:#${o.color};${o.shape==='roundRect'?'border-radius:1.25cqw':''}"></span>`
      const style=pos+`color:#${o.color};font-size:${o.size/12.8}cqw;font-weight:${o.bold?660:400};text-align:${o.center?'center':'left'};${o.mono?'font-family:Consolas,Menlo,monospace':''}`
      if(editable&&o.field>=0){
        const name=['标题','正文','','示例'][o.field]
        return `<textarea style="${style}" data-field="${o.field}" aria-label="第 ${i+1} 页${name}" placeholder="点击输入${name}" spellcheck="false"
          oninput="SlideStudio.edit(${o.field},this.value)" onblur="SlideStudio.finishEdit()">${esc(o.value)}</textarea>`
      }
      return `<span style="${style}">${esc(o.value)}</span>`
    }).join('')}</div>`
  }
  function thumbnails(){
    return pages().map((b,i)=>`<button class="ds-thumb" aria-label="第 ${i+1} 页 · ${esc(b[0])}" aria-current="${draft.index===i}" onclick="SlideStudio.select(${i})">
      <small>${i+1}</small>${art(i)}</button>`).join('')
  }
  function toolbar(){
    const i=draft.index,n=pages().length
    return `<div class="ds-tools">
      ${tool('reset','撤销','historyStep(false)',!undo.length)}${tool('reset','重做','historyStep(true)',!redo.length)}
      <i></i>${tool('up','前移一页','move(-1)',!i)}${tool('down','后移一页','move(1)',i===n-1)}
      ${tool('layers','复制此页',"insert('copy')",n>=12)}
      ${tool('trash','删除此页','drop()',n===1)}
      <div class="ds-colors" role="group" aria-label="配色">${SlideLayout.themes.map(([name,color],k)=>`<button style="background:#${color}" title="${name}" aria-label="${name}" aria-pressed="${ppt().theme===k}" onclick="SlideStudio.theme(${k})">${ppt().theme===k?I('check',13):''}</button>`).join('')}</div></div>`
  }
  function introduction(){
    if(draft.pack.framework)return '已按主题排出教学框架。请补充专业内容。'
    const n=pages().length
    return n===1&&SlideLayout.diagramFor(pages()[0][3])
      ?'我把每个名字的正负下标放在一起，方便学生对照下面的代码。改动代码中的名单，图示也会更新。'
      :n===1?'已排好这一页。点击文字就能修改，也可以告诉我怎么改。':`已排好 ${n} 页课件。点击缩略图切换页面，直接在画布上修改文字。`
  }
  function log(){
    return `<p class="ds-user">${esc(draft.request)}</p>
      <p>${esc(draft.firstReply||introduction())}</p>
      ${draft.pack.unmatched?'<small>没找到匹配的资料段落，本次未引用。</small>':''}
      ${draft.pack.refs.length?`<details><summary>引用资料 · ${draft.pack.refs.length}</summary>${draft.pack.refs.map(r=>`<p><b>${esc(r.source)}</b><br>${esc(r.body)}</p>`).join('')}</details>`:''}
      ${draft.pack.files.map((f,i)=>f.key==='ppt'?'':act('查看配套'+f.title,`extra(${i})`,'file','text')).join('')}
      ${draft.log.map(([ask,reply])=>`<p class="ds-user">${esc(ask)}</p><p>${esc(reply)}</p>`).join('')}`
  }
  function screen(){
    queueMicrotask(syncScroll)
    return `<div class="ds-work">
      <section class="ds-rail" aria-label="幻灯片列表">
        <div class="ds-railhead"><b>幻灯片</b><small>${pages().length} 页</small></div>
        <div class="ds-thumbs">${thumbnails()}</div>
        ${act('新建页','insert()','plus','btn ds-new')}
      </section>
      <section class="ds-center" aria-label="课件画布">
        ${toolbar()}<div class="ds-space"><div id="dsCanvas">${art(draft.index,true)}</div></div>
        <div class="ds-foot"><span>第 ${draft.index+1} / ${pages().length} 页</span><span>16 ∶ 9</span></div>
      </section>
      <section class="ds-agent">
        <div class="ds-label">${bot}<b>星知 Agent</b><small>本地模拟</small></div>
        <div class="ds-log" aria-live="polite">${log()}</div>
        <div class="ds-ask">
          <div class="ds-chips">${['精简本页','加一页示例','加一页练习'].map(s=>act(s,`ask('${s}')`,'','')).join('')}</div>
          <div class="ds-compose"><textarea id="dsPrompt" rows="2" aria-label="告诉星知怎么修改课件" placeholder="例如，标题改为「${draft.pack.name.includes('列表')?'从 0 开始数':'带着问题开始'}」" oninput="SlideStudio.write(this.value)" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();SlideStudio.ask()}">${esc(message)}</textarea>
          <button aria-label="发送修改要求" onclick="SlideStudio.ask()">${I('up',18)}</button></div>
        </div>
      </section></div>`
  }
  function syncScroll(){
    const chat=$('.ds-log')
    if(chat)chat.scrollTop=chat.scrollHeight
    const storeButton=$('.ds-store')
    if(storeButton)storeButton.disabled=!!ppt().saved
    const rail=$('.ds-thumbs'),sel=$('.ds-thumb[aria-current=true]')
    if(!rail||!sel)return
    for(const [start,end,scroll] of [['top','bottom','scrollTop'],['left','right','scrollLeft']]){
      const a=rail.getBoundingClientRect(),b=sel.getBoundingClientRect()
      if(b[start]<a[start])rail[scroll]+=b[start]-a[start]
      else if(b[end]>a[end])rail[scroll]+=b[end]-a[end]
    }
  }
  function changed(){
    ppt().saved=false
    persist()
    const b=$('.ds-store')
    if(b){b.disabled=false;b.innerHTML=I('folder',17)+'存入资源中心'}
  }
  const snapshot=()=>copy({name:draft.pack.name,blocks:pages(),theme:ppt().theme,index:draft.index})
  function remember(){
    undo.push(snapshot())
    if(undo.length>40)undo.shift()
    redo=[]
  }
  function historyStep(forward){
    const from=forward?redo:undo,to=forward?undo:redo
    if(!active()||!from.length)return
    to.push(snapshot())
    const {name,blocks,theme,index}=from.pop()
    Object.assign(ppt(),{blocks,theme})
    draft.pack.name=name;draft.index=index
    changed();render()
  }
  function finishEdit(){pendingEdit=''}
  function edit(field,value){
    if(!active())return
    if(field===-1&&draft.pack.name===value)return
    const key=draft.index+'/'+field
    if(pendingEdit!==key){remember();pendingEdit=key;$('.ds-tools').outerHTML=toolbar()}
    if(field===-1)draft.pack.name=value
    else{
      current()[field]=value
      // Preserve the live textarea (caret, selection and IME) while redrawing the diagram.
      const canvas=$('#dsCanvas'),editing=canvas.querySelector('[data-field="'+field+'"]')
      const temp=document.createElement('template')
      temp.innerHTML=art(draft.index,true)
      const fresh=temp.content.querySelector('[data-field="'+field+'"]')
      editing.style.cssText=fresh.style.cssText
      for(const el of [...canvas.firstElementChild.children])if(el!==editing)el.remove()
      for(const el of [...temp.content.firstElementChild.children])if(el!==fresh)canvas.firstElementChild.append(el)
      const thumb=$('.ds-thumb[aria-current=true]')
      thumb.setAttribute('aria-label',`第 ${draft.index+1} 页 · ${current()[0]}`)
      thumb.querySelector('.ds-art').outerHTML=art(draft.index)
    }
    changed()
  }
  function select(i){
    if(!active()||!pages()[i])return
    draft.index=i;finishEdit();persist()
    if(presenting)showSlide()
    else render()
  }
  function insert(mode){
    if(!active())return
    if(pages().length>=12)return toast('每份课件最多 12 页')
    remember()
    pages().splice(draft.index+1,0,mode==='copy'?copy(current()):['','','学'])
    draft.index++
    changed();render()
    if(!mode)$('#dsCanvas textarea[data-field="0"]').focus()
  }
  function drop(){
    if(!active()||pages().length<2)return
    remember();pages().splice(draft.index,1);draft.index=Math.min(draft.index,pages().length-1)
    changed();render()
  }
  function move(dir){
    if(!active())return
    const i=draft.index
    if(!pages()[i+dir])return
    remember()
    pages().splice(i+dir,0,...pages().splice(i,1))
    draft.index+=dir;changed();render()
  }
  function theme(i){
    if(!active()||ppt().theme===i||!SlideLayout.themes[i])return
    remember();ppt().theme=i;changed();render()
  }
  function write(value){message=value}
  function ask(prompt){
    if(!active())return
    const msg=prompt||val('dsPrompt')
    if(!msg)return $('#dsPrompt').focus()
    if(!prompt)message=''
    const block=current(),sample=draft.pack.sample
    const set=msg.match(/(?:本页|这页)?(标题|正文|内容|示例)(?:文字)?(?:改成|改为|换成|替换为|设置为|[：:])\s*([\s\S]+)/)
    const swap=msg.match(/(?:把|将)(.+?)(?:改成|改为|换成|替换为)(.+)/)
    const clean=s=>s.trim().replace(/[。！]$/,'').replace(/^[「“《"]|[」”》"]$/g,'').trim()
    let reply='',next
    if(set&&clean(set[2])){
      next=block.slice()
      next[set[1]==='标题'?0:set[1]==='示例'?3:1]=clean(set[2])
      reply='已修改第 '+(draft.index+1)+' 页的'+set[1]+'。'
    }else if(swap&&clean(swap[1])&&clean(swap[2])){
      next=block.map((s,k)=>k===2?s:s.split(clean(swap[1])).join(clean(swap[2])))
      reply=next.some((v,k)=>v!==block[k])?'已替换本页中的文字。':'本页没找到这段文字，请核对原文。'
    }else if(/精简|简短|缩短|简洁/.test(msg)){
      const short=block[1].split('\n')[0].match(/^.*?[。！？]/)?.[0]||block[1].split('\n')[0]
      if(short&&short!==block[1]){
        next=block.slice();next[1]=short;reply='已保留正文第一句。可以用撤销恢复原文。'
      }else reply='本页正文已是一句话。也可以直接告诉我「正文改为……」。'
    }else if(/加|补|插入|新增|再来/.test(msg)&&/练习|实操|例子|示例|案例|提问|问题|答案|结果|总结/.test(msg)){
      if(pages().length>=12)reply='课件已有 12 页，请先移除一页。'
      else{
        const exercise=/练习|实操/.test(msg)
        const page=exercise?['动手试一试',sample.task,'练']:/提问|问题/.test(msg)?['想一想',sample.case,'测']:
          /答案|结果/.test(msg)?['对照结果',sample.expected,'评']:/总结/.test(msg)?['要点回顾',sample.concept,'学']:
          SlideLayout.diagramFor(sample.demo)?
            ['从末尾取值','最后一位同学的下标既可以写成 2，也可以写成 -1。试试两种写法会得到什么。','学',
             "names = ['小安', '小乔', '小宇']\nprint(names[2], names[-1])  # 小宇 小宇"]:
          ['课堂示例',sample.demo,'学']
        remember();pages().splice(++draft.index,0,page);changed()
        reply='已插入第 '+(draft.index+1)+' 页「'+page[0]+'」。'
      }
    }else reply='我可以改标题和正文、替换文字，或补一页示例和练习。试试「把小林换成小明」。'
    if(next&&next.some((v,k)=>v!==block[k])){
      remember();pages()[draft.index]=next;changed()
    }
    draft.log.push([msg,reply])
    persist();render()
  }
  function valid(){
    if(!active())return false
    if(!draft.pack.name.trim()){$('#dsName').focus();toast('请给课件起个名字');return false}
    const missing=pages().findIndex(b=>!b[0].trim()||!b[1].trim()||(b[3]!=null&&!b[3].trim()))
    if(missing!==-1){
      select(missing)
      ;[...document.querySelectorAll('#dsCanvas textarea')].find(el=>!el.value.trim())?.focus()
      toast('请补全第 '+(missing+1)+' 页的内容');return false
    }
    return true
  }
  function store(){
    if(!valid()||ppt().saved)return
    if(!canWriteAsset(2,-1))return deny()
    if(pendingStudioState)return toast('其他标签页已更新资源，请刷新后再存入。')
    addToLibrary({name:draft.pack.name,kind:0,body:'',parts:pages().map(([name,body,,demo])=>({kind:2,name,body:[body,demo].filter(Boolean).join('\n')}))})
    save();ppt().saved=true;persist();render()
    toast('课件已存入资源中心')
  }
  async function download(button){
    if(!valid()||button.disabled)return
    button.disabled=true
    try{await MaterialExport.exportPack(copy(draft.pack),draft.pack.files.indexOf(ppt()))}
    catch(e){console.error(e);toast('导出失败，请稍后再试')}
    finally{button.disabled=false}
  }
  function extra(i){
    if(!active()||draft.pack.files[i]?.key==='ppt')return
    QuickDraft.companion(draft.pack,i,persist)
  }
  function play(){
    if(!valid())return
    presenting=true
    const show=document.createElement('div')
    show.id='dsShow';show.tabIndex=-1
    document.body.append(show);show.focus();showSlide()
    show.requestFullscreen?.().catch(()=>{})
  }
  function showSlide(){
    const i=draft.index
    $('#dsShow').innerHTML=`<div class="ds-projection">${art(i)}</div>
      <div>${tool('chev','上一页',`select(${i-1})`,!i)}${i+1} / ${pages().length}
      ${tool('chev','下一页',`select(${i+1})`,i===pages().length-1)}
      ${act('退出放映','stop()','x','')}</div>`
  }
  function stop(){
    if(!presenting)return
    presenting=false
    if(document.fullscreenElement?.id==='dsShow')document.exitFullscreen().catch(()=>{})
    $('#dsShow')?.remove()
    if(active())render()
  }
  document.addEventListener('fullscreenchange',()=>{if(presenting&&!document.fullscreenElement)stop()})
  document.addEventListener('keydown',e=>{
    if(page!==14||$('#modal').open||e.isComposing)return
    if(e.key==='Escape'&&presenting){e.preventDefault();stop();return}
    if(e.target.matches('textarea,input'))return
    if(!presenting&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
      e.preventDefault();historyStep(e.shiftKey)
    }
    if(presenting&&['ArrowLeft','ArrowRight','PageUp','PageDown',' '].includes(e.key)){
      e.preventDefault()
      select(draft.index+(['ArrowLeft','PageUp'].includes(e.key)?-1:1))
    }
  })
  return {start,fromIntro,open,route,home,leave,allowed,recents,header,screen,select,edit,finishEdit,historyStep,move,drop,insert,theme,
    write,ask,play,stop,extra,download,store}
})()
