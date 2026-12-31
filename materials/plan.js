// Deterministic, local interview. Preserve the teacher's source separately
// from inferred lesson boundaries, contextual answers and selected citations.
const MaterialPlan=(()=>{
  const clean=s=>s.replace(/^[\s#>*•·-]+/,'').replace(/\*\*/g,'').trim()
  const heading=/^(?:第\s*[一二三四五六七八九十百零〇两\d]+\s*(?:节课?|课(?:时)?|讲|章|单元|模块)|(?:课时|模块|单元|Lesson|Chapter)\s*[一二三四五六七八九十\d]+|[一二三四五六七八九十]+[、.．]|\d{1,3}[、.．)）](?!\d))/i
  const meta=/^(?:适用|面向|对象|年龄|学员|学生|受众|前置|基础|时长|总时长|授课|实施|环境|教学方式|班型|上课方式|设备|课程名|课程主题|课程大纲|大纲|参考资料|资料[：:])/
  const generic=/^(?:课程[：:]|课件[：:]|大纲|教案|生成(?!式)|制作|帮我|请|按原|沿用|这[个份]|根据|上传|参考|使用|直接|做一|我有)/
  const brief=s=>s.replace(/^[：:、\s.—-]+/,'').trim()
  function parse(raw){
    const lines=raw.replace(/^(?:课程)?大纲[：:]\s*(?=第|\d+\.|[一二三四五六七八九十]+、)/m,'').replace(/[；;]\s*(?=第|\d+[.、]|[一二三四五六七八九十]+、)/g,'\n')
      .replace(/[，。、]\s*(?=第[一二三四五六七八九十\d]+[讲课节章])/g,'\n')
      .split('\n').map(clean).filter(Boolean)
    const lessons=[]
    const segments=lines.filter(x=>heading.test(x))
    const hasLessons=segments.some(x=>/^第\s*[一二三四五六七八九十百零〇两\d]+\s*(?:节|讲|课)|^课时|^Lesson/i.test(x))
    let chapter=''
    const hierarchical=hasLessons||segments.some(x=>/^第[^章]+章/.test(x))
    for(const line of lines){
      if(heading.test(line)&&!(hierarchical&&/^\d+[.、)]/.test(line)&&lessons.length)){
        if(hasLessons&&/^第[^章]+章/.test(line)){chapter=line;continue}
        const title=brief(line.replace(heading,'')).replace(/^(?:主题|标题)[：:]/,'').trim()||line
        const [name,...rest]=title.split(/[|｜　]|[，。]\s*(?=目标|学会|能够|完成|用|认识)/)
        lessons.push({title:name.trim()||title,detail:rest.join(' '),chapter})
      }else if(lessons.length&&!meta.test(line)){
        const l=lessons.at(-1)
        l.detail=(l.detail+'\n'+line).trim()
      }
    }
    const explicit=lines.find(x=>/^(?:课程名称|课程名|课程主题|课程|主题)[:：]/.test(x))?.replace(/^[^:：]+[:：]/,'')
      ||raw.match(/《([^》]{1,80})》/)?.[1]
    const loose=lines.filter(x=>!meta.test(x)&&!heading.test(x)&&!generic.test(x)&&!/^目标|^练习|^作业/.test(x))
    if(!lessons.length){
      const top=explicit||loose[0]||lines.find(x=>/^大纲[：:]/.test(x))?.slice(3)
      if(top){
        const items=top.split(/→|->|、/).map(clean).filter(Boolean)
        const names=items.length>1?items:loose.length>1&&loose.every(x=>x.length<50&&!/[。！？]/.test(x))?loose:[top]
        for(const title of names)lessons.push({title,detail:names.length===1?lines.filter(x=>!meta.test(x)&&x!==top).join('\n'):'',chapter:''})
      }
    }
    const lead=lines.find(x=>!meta.test(x)&&!generic.test(x)&&!heading.test(x)&&x.length<64)
    const title=explicit||(segments.length&&lines.indexOf(lead)<lines.indexOf(segments[0])?lead:'')||lessons[0]?.title||''
    return {title:title?.replace(/课程大纲$/,'').trim()||lessons[0]?.title||'',lessons}
  }
  const probes={
    outline:['先把您定好的大纲发给我吧。','可以上传文档，也可以直接粘贴一段目录。哪怕只有第一节课的标题，也可以从这里开始。',[]],
    detail:['学完第一节课，您希望学员能独立做出什么？','可以从学员最后要交的成果倒推，告诉我一个具体动作就好。',['能独立复现课堂案例，并解释结果','能定位一次失败原因并修正']],
    audience:['这节课是给谁上的？','比如学员的年龄、专业或岗位，这能帮助我选择合适的讲解情境。',['18–22 岁的大学生','转岗中的在职开发者','初中生']],
    base:['学员已经会做哪些事？','说一个做过的项目，或告诉我哪些工具要从头讲。',['零基础，没做过项目','会 Python，做过小项目','有开发经验，首次接触这个主题']],
    minutes:['第一节课有多长时间？','我会据此分配课前诊断、演示、动手练习和反馈的时间。',['45 分钟','90 分钟','2 小时']],
    environment:['学员上课时可以用什么环境练习？','比如是否有电脑、能否联网、有哪些软件。这样可以避开现场无法完成的练习。',['线下机房，可运行 Python','线上直播，学员自带电脑','离线电脑，仅可使用浏览器','只有手机，分组练习']]
  }
  function probe(s,key){
    if(key==='update')return ['想调整哪部分内容？','比如「首课改为 90 分钟，学员会 Python」。',[]]
    if(key!=='detail')return probes[key]
    const t=s.lessons[0]?.title||''
    if(/检索|RAG|向量/i.test(t))return [probes.detail[0],'比如学员能从一次失败的检索中找出问题。您更想检查哪一种能力？',['独立比较两种检索条件，解释漏检原因','搭建检索流程并给答案标注证据']]
    if(/智能体|Agent|MCP|LangGraph/i.test(t))return [probes.detail[0],'可以让学员交一段运行轨迹或一个可复现的工具调用。',['独立跑通工具调用并处理空结果','设计条件路由，验证成功和异常分支']]
    return probes.detail
  }
  const insist=text=>/沿用原|按(?:我|原|现有|自己|老师).{0,8}大纲|不(?:用|要|必|需要)(?:再)?(?:改|优化|调整|补充|追问)|直接(?:生成|制作|制课|用原|进入)|跳过访谈/.test(text)
  function detect(text){
    const fields={},chunks=text.split(/[\n。；，,;]/).map(clean).filter(Boolean)
    const evidence=(k,re)=>{const s=chunks.find(x=>re.test(x));if(s)fields[k]=s.replace(/^(?:学员画像|学员|授课对象|对象|基础|环境|授课方式|教学目标|目标|学习目标|实施方式)[:：]\s*/,'').slice(0,220)}
    evidence('audience',/学员画像|学员[：:]|受众|对象|年级|学生|中学|高中|大学|大[一二三四]|岁|转岗|工程师|程序员|在职|教师|员工|开发者|职校/)
    evidence('base',/基础|学过|会用|熟悉|掌握了|有.{0,8}经验|做过|会\s*(Python|Java|编程)|入门水平|初学者|初次接触/i)
    evidence('environment',/环境[：:]|方式[：:]|机房|远程|直播|网课|线[上下]|面授|电脑|手机|离线|浏览器|装有|可运行|可联网|分组|人手一机|Jupyter|Colab/i)
    evidence('detail',/目标[：:]|学会|能够|能独立|能完成|能搭建|能用|提交|独立完成|交付|掌握|实现/)
    const times=chunks.filter(x=>!/^总|课程总|共\s*\d/.test(x)&&!/第[二三四五六七八九十2-9]/.test(x))
    const d=(times.find(x=>/首课|第一[节讲课]|第1[节讲课]/.test(x)&&/分钟|小时|课时/.test(x))||times.join(' ')).match(/(\d+(?:\.\d+)?)\s*(分钟|小时|课时)/)
    if(d)fields.minutes=Math.round(+d[1]*({'分钟':1,'小时':60,'课时':45})[d[2]])
    return fields
  }
  const next=d=>!d.lessons.length?'outline':Object.keys(probes).slice(1).find(k=>!d.facts[k])
  const clip=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s
  function select(d,index,raw){
    const plan=parse(raw)
    d.primary=index;d.raw=raw;d.lessons=plan.lessons;d.title=clip(plan.title||'待确认的课程大纲',100)
    const first=d.lessons[0]
    const basics=raw.split('\n').filter(l=>meta.test(clean(l))).join('\n')
    const lines=raw.split('\n'),firstHeading=lines.findIndex(x=>heading.test(clean(x)))
    const preface=lines.slice(0,Math.max(0,firstHeading))
    const initial=detect([first?.title,first?.detail,basics,...preface,...(index!==-1?[d.request]:[])].filter(Boolean).join('\n'))
    d.facts={...initial,...d.answers}
    d.pins={};d.ignored={}
  }
  function init(request,docs){
    const d={request,docs,answers:{},conversation:[],phase:'interview',active:0,created:0}
    const typed=parse(request)
    let index=docs.findIndex(a=>a.plan||/大纲|目录|纲要|syllabus|outline/i.test(a.name))
    if(index<0&&!request.split('\n').some(x=>heading.test(clean(x))))index=docs.findIndex(a=>a.body.split('\n').some(x=>heading.test(clean(x))))
    if(index<0&&!typed.lessons.length&&docs.length===1&&!request)index=0
    // A teacher mentioning an existing outline still needs to supply its contents.
    const mention=!/[\n]|第[一二三四五六七八九十\d]+[讲节课章]|大纲[:：]/.test(request)&&/大纲|课程目录/.test(request)
    select(d,index,index>=0?docs[index].body:mention?'':request)
    if(!d.lessons.length&&index>=0&&typed.lessons.length)select(d,-1,request)
    return d
  }
  // Keep the approved structure intact, including numbered titles and per-lesson minutes.
  // Parsing the displayed outline as free text would merge lessons and infer times from activities.
  function fromApproved(p){
    const s=p.syllabus,round=s.rounds?.length||0
    const {profile:f,chapters}=s.rounds?.at(-1)?.snapshot||s
    const d=init('',[])
    d.source={id:p.id,round}
    d.courseGoal=f.goal
    d.title=f.topic||p.name
    const base=[OutlineEngine.levels[f.level],OutlineEngine.experience[f.exp],f.detail].filter(Boolean).join('，')
    const lines=['课程名称：'+d.title,f.audience&&'学员：'+f.audience,base&&'基础：'+base,f.goal&&'课程目标：'+f.goal].filter(Boolean)
    for(const [i,c] of chapters.entries()){
      const chapter=`第 ${i+1} 章　${c.title}`
      const sections=c.lessons?.length?c.lessons:[c]
      lines.push('',chapter)
      for(const [j,l] of sections.entries()){
        const points=(l.ids?OutlineLessons.points(c,l):c.points).filter(Boolean)
        const goal=l.goal||c.goal||f.goal||l.title
        const detail=['目标：'+goal,...points.map(x=>x.kind+'点：'+x.name),
          ...(l.design?.length?[OutlineLessons.text(l)]:points.flatMap(x=>[x.teach,x.train,x.check]))].filter(Boolean).join('\n')
        const minutes=Number(l.mins)
        d.lessons.push({chapter,title:l.title,minutes,goal,detail})
        lines.push(`第 ${j+1} 节　${l.title}（${minutes} 分钟）`,detail)
      }
    }
    d.raw=lines.join('\n')
    d.facts={audience:f.audience,base,minutes:d.lessons[0].minutes,detail:d.lessons[0].goal,environment:f.environment||''}
    d.original=true
    d.phase='template'
    return d
  }
  function answer(d,key,text){
    if(key==='outline'){
      select(d,-1,text)
      if(!d.lessons.length)return '还没有识别到课名。试试写成「第一课 向量检索」。'
      return
    }
    const fields=detect(text)
    if(key&&key!=='update'&&key!=='minutes'&&!fields[key]&&(!Object.keys(fields).length||key==='detail'&&/检索|设计|搭建|复现|操作|独立|定位|构建/.test(text)))fields[key]=text
    if(key==='minutes'&&!fields.minutes&&/^\d+$/.test(text))fields.minutes=+text
    if(key==='minutes'&&(!fields.minutes||fields.minutes<4))return '请告诉我首课的分钟数，例如 45 分钟，方便安排四个环节。'
    if(!Object.keys(fields).length&&key==='update')return '可以说「首课改成 90 分钟」或「学员是零基础」。如果要换大纲，请选择「修改大纲」。'
    for(const [k,v] of Object.entries(fields)){
      if(k!==key&&d.facts[k]&&key!=='update')continue
      d.answers[k]=d.facts[k]=v
    }
  }
  // Rank short excerpts by overlapping domain terms. Unmatched files stay
  // available for manual selection, never presented as a source of a claim.
  function tokens(text){
    const words=new Set()
    for(const [w] of text.toLowerCase().matchAll(/[a-z][\w.+#-]*|[\u4e00-\u9fff]+/g)){
      if(/[a-z]/.test(w))words.add(w)
      else for(let i=1;i<w.length;i++){
        const t=w.slice(i-1,i+1)
        if(!/基础|课程|第.|介绍|操作|项目|实战|练习|目标|能够|掌握|学员|学生|使用|完成|学习/.test(t))words.add(t)
      }
    }
    return words
  }
  function matches(d,index){
    const l=d.lessons[index],terms=tokens(l.title+' '+l.detail+' '+(l.chapter||'')+(index===0?' '+(d.facts.detail||''):''))
    const list=[]
    const context=tokens(d.title)
    for(const [k,doc] of d.docs.entries()){
      if(k===d.primary||(d.ignored[index]||[]).includes(k))continue
      let best=0,body=''
      for(const s of doc.body.split(/[\n。！？；]+/).map(clean)){
        if(s.length<4)continue
        const score=[...tokens(s)].reduce((n,t)=>n+(terms.has(t)?2:context.has(t)&&index===0?0.5:0),0)
        if(score>best){best=score;body=s}
      }
      const pinned=d.pins[index]?.[k]
      if(best||pinned)list.push({k,source:doc.name,body:clip(pinned||body,320),score:pinned?Infinity:best,pinned:!!pinned})
    }
    return list.sort((a,b)=>b.score-a.score).slice(0,4)
  }
  return {parse,init,fromApproved,select,next,probe,answer,matches,insist,detect,clip,clean}
})()
