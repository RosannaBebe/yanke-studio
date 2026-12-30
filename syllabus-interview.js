// A single, editable profile drives both the form and the conversation.
// A turn records the question as asked, even if the next edit changes the plan.
const OutlineInterview=(()=>{
  const engine=OutlineEngine
  const labels={topic:'课程主题',goal:'学习目标',audience:'学员群体',age:'年龄段',level:'知识基础',exp:'实践经历',duration:'学习时长',detail:'已有知识和经验'}
  const required=['topic','audience','goal','level','exp','age','duration']
  const durationText=f=>f.duration+' '+({60:'小时',1:'分钟',45:'课时',360:'天'})[f.unit]
  function missing(f){
    return required.filter(k=>k==='duration'?!(Number.isSafeInteger(engine.minutes(f))&&engine.minutes(f)>0):!String(f[k]??'').trim())
  }
  function topics(f){
    const topic=f.topic
    if(/Java(?!script)/i.test(topic))return {
      subject:'Java',goals:['独立开发并上线一个 CRM 系统','完成电商网站的前后端联调','用 AI 辅助开发并在项目中接入 AI 功能'],
      skill:'学过 Java 语法，还没做过 Web 练习',practice:'独立完成过接口开发',project:'参与过 Web 项目'}
    if(/RAG|知识库|检索/i.test(topic))return {
      subject:'Python',goals:['搭建能引用原文的知识库问答系统','比较两种检索方案，定位漏检原因','独立验证回答是否有依据'],
      skill:'会写 Python，没做过检索项目',practice:'独立完成过文档检索',project:'做过知识库项目'}
    if(/智能体|Agent|LangGraph/i.test(topic))return {
      subject:'Python',goals:['用低代码平台搭建一个智能体','编写并测试会调用工具的智能体','独立部署并验证多智能体应用'],
      skill:'学过 Python，没做过智能体',practice:'独立完成过工具调用',project:'参与过智能体项目'}
    if(/Python|数据分析/i.test(topic))return {
      subject:'Python',goals:['独立清洗一份业务数据','写一个能自动处理表格的程序','独立完成数据分析并解释结果'],
      skill:'会写 Python，没做过项目',practice:'独立完成过表格处理',project:'参与过数据分析项目'}
    return {subject:'',goals:['能用自己的话讲清核心概念','能跟着示范完成一次练习','能独立完成实际任务并解释结果'],
      skill:'学过基础知识，还没做过练习',practice:'独立完成过相关任务',project:'参与过实际项目'}
  }
  function question(f,key){
    const t=topics(f),both=(a,b)=>String(f[a])===''&&String(f[b])===''
    const agePair=both('age','audience')
    const startPair=both('level','exp')
    const long=/全栈|JavaWeb|从零.*上线|企业级|全流程/i.test(f.topic+f.goal)
    const choices=(items,field)=>items.map((text,i)=>[text,{[field]:i}])
    switch(key){
      case 'topic':return ['这门课想讲什么？','告诉我一个主题或暂定课名就可以。',[],'例如，JavaWeb + AI 全栈开发']
      case 'audience':return ['这门课主要教给谁？',agePair?'可以一起说说年龄和专业，我会据此选择合适的案例。':'说说他们的专业、年级或岗位，方便我选择合适的教学案例。',
        [['在校大学生',2],['准备转岗的职场人士',3],['中学生',1]].map(([name,k])=>[name+(agePair?' · '+['','13–17 岁','18–24 岁','25 岁及以上'][k]:''),agePair?{audience:name,age:k}:{audience:name}]),
        '例如，18–22 岁的计算机专业学生']
      case 'goal':return ['学完这门课，学员要能做什么？',t.subject?'可以说一个最终要交付的项目，我会用它来安排实操。':'可以说一个要解决的问题，或一件能独立完成的事。',t.goals.map(goal=>[goal,{goal}]),'说说你期望的学习成果…']
      case 'level':return [t.subject?'学员的 '+t.subject+' 基础怎么样？':'学员对这个主题熟悉到什么程度？',
        startPair?'学过什么、动手做过什么，都可以一起告诉我。':'我会根据他们的起点安排前测，避免重复讲解。',
        startPair?[
          ['完全零基础，还没动手练过',{level:0,exp:0}],
          [t.skill,{level:t.skill.startsWith('会写')?2:1,exp:0,detail:t.skill}],
          ['能独立完成项目，有实战经验',{level:3,exp:3}]
        ]:choices(engine.levels,'level'),'例如，学过语法，跟着做过小练习']
      case 'exp':return ['他们之前动手做过什么？','有了实践经历，我就能判断哪些步骤需要带着做。',choices(['还没做过相关练习','跟着示例做过练习',t.practice,t.project],'exp'),'说说练习或项目经历…']
      case 'age':return ['学员大概多大？','年龄用于选择案例和教学节奏，知识掌握程度会通过前测确认。',choices(engine.ages,'age'),'例如，18 到 22 岁，也可以说年龄不限']
      case 'duration':return ['整门课程一共能安排多长时间？','我会按总时长分配章节。也可以告诉我上几周、每周几小时。',(long?[24,48,120]:[6,12,24]).map(n=>[n+' 小时',{duration:n,unit:60}]),'例如，8 周，每周 6 小时']
    }
  }
  function next(s){
    const remaining=missing(s.profile)
    const key=remaining.includes(s.askNext)?s.askNext:remaining.find(k=>!s.deferred?.includes(k))||s.deferred?.find(k=>remaining.includes(k))
    const {topic,goal}=s.profile
    if(!key&&/AI/i.test(topic)&&/Java|Python|Web|全栈|接口开发/i.test(topic)&&!engine.aiUse(topic+' '+goal)){
      const options=['用 AI 辅助开发','在系统中接入 AI 功能','用 AI 辅助开发，并在系统中接入 AI 功能']
      return {key:'ai',title:'课程里的 AI 用在哪里？',placeholder:'也可以直接说你希望怎么用 AI…',
        options:options.map((x,i)=>[i===2?'两者都要':x,{goal:goal+'，'+x}])}
    }
    if(!key)return {key:'done',options:[],title:'课程信息已齐，准备好做学情诊断了。',placeholder:'还想调整什么？例如，改为 32 课时'}
    const [title,hint,options,placeholder]=question(s.profile,key)
    return {key,title,hint,options,placeholder}
  }
  function answer(s,raw,option){
    const q=next(s),text=raw.trim()
    const match=text.match(/^(?:选|选择|第)\s*([1-5一二三四五])\s*(?:项|个|条)?$/)
    const number=match?(+match[1]||'零一二三四五'.indexOf(match[1])):0
    let choice=q.options[option??(number-1)]||q.options.find(([name])=>name===text)
    if(q.key==='ai'&&!choice&&/^(两者都要|两种都要|都要|二者都要|都需要|两者都需要)[。！]?$/.test(text))choice=q.options[2]
    const reply=choice?.[0]||text
    if(!reply)return
    const change=choice?.[1]||engine.extract(reply,q.key,s.profile)
    if(q.key==='duration'&&/^\d{1,5}(?:\.\d{1,2})?$/.test(reply)&&+reply>0)change.duration=+reply
    if(q.key==='ai'&&!change.goal&&engine.aiUse(reply))change.goal=s.profile.goal+'，'+reply
    const before={},fields=[]
    for(const [k,v] of Object.entries(change)){
      if(v===''||String(s.profile[k])===String(v))continue
      before[k]=s.profile[k];s.profile[k]=v
      if(k!=='unit')fields.push(k)
      else if(!fields.includes('duration'))fields.push('duration')
    }
    const understood=Object.keys(change).length>0
    const hint=q.key==='duration'?'请告诉我总时长，例如 36 课时，或 6 周、每周 4 小时。':'我没听明白，保留了原来的内容。可以换个说法或直接修改课程信息。'
    const status=fields.length?'已更新'+fields.map(k=>labels[k]).join('、'):understood?'这条信息已记录。':hint
    record(s,{key:q.key,prompt:q.key==='done'?'还有想调整的地方吗？':q.title,reply,status,before})
    if(!fields.includes(q.key)&&missing(s.profile).includes(q.key))s.askNext=q.key
  }
  function record(s,turn){
    const list=s.turns??=[]
    if(list.length)delete list.at(-1).before
    list.push(turn)
    delete s.askNext
  }
  function defer(s){
    const q=next(s),left=missing(s.profile)
    if(left.length<2)return
    record(s,{prompt:q.title,reply:'稍后再答',status:''})
    const partner={level:'exp',audience:'age'}[q.key]
    const group=left.length>2&&left.includes(partner)?[q.key,partner]:[q.key]
    s.deferred=[...(s.deferred||[]).filter(k=>!group.includes(k)),...group]
  }
  function undo(s){
    const turn=s.turns?.at(-1)
    if(!turn?.before)return
    Object.assign(s.profile,turn.before)
    s.turns.pop()
    s.askNext=turn.key
    return turn.reply
  }
  return {next,answer,defer,undo,missing,durationText,required,labels}
})()
