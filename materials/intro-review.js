// Only navigation and unsent text live here. Both documents belong to the kit.
const IntroReview=(()=>{
  let tab,index,editing,draft
  function reset(){tab=0;index=0;editing=false;draft=''}
  const active=()=>MaterialStudio.inReview()
  const editable=()=>active()&&MaterialStudio.writable()
  const act=(label,fn,icon='',cls='btn compact')=>btn(label,'IntroReview.'+fn,icon,cls)
  const action=(label,fn,icon='',cls='btn compact')=>btn(label,'MaterialStudio.'+fn,icon,cls)
  const part=i=>i===0?'封面':pro().kit.intro.slides[i][2]
  function show(k,i=0){
    if(!active()||![0,1].includes(k)||!pro().kit.intro.slides[i])return
    tab=k;index=i;editing=false;render()
  }
  function toggle(){
    if(!editable())return
    editing=!editing;render()
    if(editing)$('.mi-editor textarea')?.focus({preventScroll:true})
  }
  function edit(i,field,el){
    if(!editable()||!editing)return
    if(CourseIntroAgent.revise(pro().kit.intro,tab,i,field,el.value))save()
  }
  function restore(i,field,el){
    if(!active()||el.value.trim())return
    el.value=(tab?pro().kit.intro.overview:pro().kit.intro.slides)[i][field]
  }
  function input(label,i,field,value,limit){
    const rows=Math.min(9,Math.max(1,value.split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/42)),0)))
    return `<label>${esc(label)}<textarea aria-label="${esc(label)}" rows="${rows}" maxlength="${Math.max(limit,value.length)}"
      oninput="IntroReview.edit(${i},${field},this)" onblur="IntroReview.restore(${i},${field},this)">${esc(value)}</textarea></label>`
  }
  function content(s,file){
    if(tab)return `<div class="mi-paper ${editing?'mi-editor':''}">
      <h2>${esc(s.title)}</h2>
      ${file.blocks.map(([h,b],i)=>editing?input(h,i,1,b,3000):`<section><h3>${esc(h)}</h3><p>${esc(b)}</p></section>`).join('')}
    </div>`
    const b=file.blocks[index]
    const slide=editing?`<div class="mi-editor">${input('标题',index,0,b[0],70)}${input('正文',index,1,b[1],180)}
      ${b[3]?input('补充说明',index,3,b[3],128):''}${input('讲师备注',index,4,b[4],500)}</div>`:
      `<div class="mi-slide">${DesignSlides.art(file,index)}</div>`
    return `<div class="mi-deck">${slide}
      <div class="mi-strip" role="group" aria-label="导学课幻灯片">${file.blocks.map((_,i)=>
        `<button aria-pressed="${index===i}" aria-label="第 ${i+1} 页 ${part(i)}" onclick="IntroReview.show(0,${i})">
          ${DesignSlides.art(file,i)}<span>${num(i+1)}　${part(i)}</span></button>`).join('')}</div></div>`
  }
  function agent(s,canAsk){
    const {slides,chat}=s.intro
    const context=agentTaskContext({way:3,title:s.title,ask:s.request,goal:s.intro.overview[2][1],
      audience:s.facts.audience,evidence:s.lessons.map(l=>l.title).join(' ')})
    return `<section class="panel mi-side">
      <div class="mi-agent">${bot}<h2>导学课 Agent</h2>${action('查看大纲','original()','list','text sm')}</div>
      <div class="mi-feed" aria-live="polite">
        <p>我根据大纲中的 ${s.lessons.length} 节课整理了课程概述，并用「${esc(DesignSlides.themes[s.theme][0])}」制作了 ${slides.length} 页导学课 PPT。</p>
        <p>建议先看${act('学习路线','show(0,3)','','text')}，再试试${act('体验任务','show(0,4)','','text')}，看看是否适合这批学员。</p>
        ${context?`<details><summary>制课指令与参考记忆</summary><p>${esc(context.trim())}</p></details>`:''}
        ${chat.map(([q,a])=>`<p class="mi-request">${esc(q)}</p><p>${esc(a)}</p>`).join('')}
      </div>
      ${canAsk?`<div class="mi-tools">
        ${['开场提问','学习目标','课前准备'].map((v,i)=>act('改'+v,`suggest(${i})`,'','mi-suggest')).join('')}
      </div>
      <div class="mi-compose">
        <textarea rows="2" maxlength="180" id="miInput" aria-label="告诉导学课 Agent 如何修改" placeholder="例如，把学习目标改为…"
          oninput="IntroReview.type(this.value)" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();IntroReview.reply()}">${esc(draft)}</textarea>
        <div class="between"><small>${tab?'课程概述':'第 '+(index+1)+' 页 · '+part(index)}</small>
          <button aria-label="发送给导学课 Agent" onclick="IntroReview.reply()">${I('up',17)}</button></div>
      </div>`:''}
      <div class="mi-next">
        ${s.created?action('返回教学材料','finishIntro()','chev','primary'):
          `<small class="ell">下一步　第一节 · ${esc(s.lessons[0].title)}</small>
          ${action('开始制作第一节','finishIntro()','spark','primary')}`}
      </div>
    </section>`
  }
  function screen(s,write,canAsk){
    const file=CourseIntroAgent.pack(s).files[tab]
    queueMicrotask(()=>{
      const feed=$('.mi-feed')
      if(feed&&s.intro.chat.length)feed.scrollTop=feed.scrollHeight
    })
    return `<div class="mi-layout">
      <section class="panel mi-main">
        <div class="mi-head between wrap">
          <div class="mi-tabs" role="group" aria-label="概述与导学材料">
            ${['导学课 PPT','课程概述'].map((name,i)=>`<button aria-pressed="${tab===i}" onclick="IntroReview.show(${i})">${I(i?'book':'ppt',17)}${name}</button>`).join('')}
          </div>
          <div class="row wrap">
            ${!tab&&write?action('更换模板','selectTemplate()','layers','text sm'):''}
            ${write?act(editing?'完成编辑':tab?'编辑概述':'编辑本页','toggle()',editing?'check':'pen',editing?'gentle compact':'btn compact'):''}
            ${action(tab?'下载 DOCX':'下载 PPTX',`download(${tab})`,'download')}
          </div>
        </div>
        ${content(s,file)}
      </section>
      ${agent(s,canAsk)}
    </div>`
  }
  const prompts=['把开场提问改为','把学习目标改为','把课前准备改为']
  function suggest(i){
    if(!editable())return
    const el=$('#miInput')
    el.value=draft=prompts[i];el.focus()
  }
  function type(v){draft=v}
  function reply(){
    if(!editable()||!can(0,'agent'))return
    const q=draft.trim()
    if(!q||prompts.includes(q))return toast('请写下希望替换成的内容')
    const intro=pro().kit.intro
    const match=q.match(/^(?:请|帮我|请帮我)?(?:把|将)?(开场问题|开场提问|学习目标|课程目标|课前准备|适合谁学|课程简介|体验任务|本页标题|本页正文|讲师备注)\s*(?:改为|改成|换成|调整为|[：:])\s*([\s\S]+)$/)
    let answer='请告诉我要替换哪段文字，例如「把开场提问改为你上一次遇到这个问题是什么时候？」。也可以直接点编辑按钮修改。'
    if(match){
      const [,key,value]=match
      const targets={'开场问题':[0,1,1],'开场提问':[0,1,1],'学习目标':[1,2,1],'课程目标':[1,2,1],
        '课前准备':[1,4,1],'适合谁学':[1,1,1],'课程简介':[1,0,1],'体验任务':[0,4,1]}
      const target=targets[key]||(!tab&&[0,index,{'本页标题':0,'本页正文':1,'讲师备注':4}[key]])
      if(target&&CourseIntroAgent.revise(intro,...target,value.trim())){
        const [kind,i]=target
        tab=kind;index=kind?0:i;editing=key==='讲师备注'
        answer='已修改「'+key+'」。'+(kind&&[1,2,4].includes(i)?'导学课 PPT 中的对应内容也已更新。':'')
      }
    }
    intro.chat=[...intro.chat.slice(-7),[q,answer]]
    draft='';save();render()
  }
  return {reset,screen,show,toggle,edit,restore,suggest,type,reply}
})()
