// A course introduction connects the learner's first question to the course outcome.
// Keep time allocation independent of the script so retiming never drops an edit.
const IntroPlan=(()=>{
  const {clip}=MaterialPlan
  const structure=[
    ['开场引入','从学员可能遇到的一个问题切入。'],
    ['学习收获','展示学完这门课能独立完成的任务。'],
    ['学习路线','串起课程里的关键步骤，说明为什么这样学。'],
    ['体验任务','给学员一次可以马上尝试的小挑战。'],
    ['第一步','告诉学员如何准备，以及从哪里开始。']
  ]
  const duration=s=>s%60?Math.floor(s/60)?Math.floor(s/60)+' 分 '+s%60+' 秒':s+' 秒':s/60+' 分钟'
  const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
  function time(s,i){
    const at=k=>clock(k===4?Math.min(s-1,Math.round(s*.9)):Math.round(s*[0,.10,.30,.60,.90,1][k]))
    return at(i)+' – '+at(i+1)
  }
  function facts(raw){
    const audience=raw.match(/(?:面向|适合|针对|讲给|(?:授课对象|学员|学生|受众|对象)(?:是|为|[：:]))\s*([^，。！？；\n]{1,30}?)(?=看|听|做|设计|制作|准备|写|生成|[，。！？；\n]|$)/)?.[1]?.replace(/的$/,'')||
      raw.match(/(?:给|为)(?!我)([^《，。！？；\n]{0,18}?(?:大学生|中学生|新生|学生|学员|新人|小白|初学者|同学|开发者|工程师|老师|零基础(?:人群|大学生|学员|学生|同学|小白|新生)?))/)?.[1]
    const goal=raw.match(/(?:教学目标|学习目标|目标|学完后?|希望学员|希望学生)(?:这门课)?(?:能|是|为|[：:])?\s*([^。！？；\n]{2,94})/)?.[1]
    return {audience:audience||'',goal:goal||''}
  }
  function source(raw,docs){
    const isOutline=s=>/第\s*[一二三四五六七八九十\d]+\s*[章讲节课]|课程名称[：:]|课程名[：:]/.test(s)
    const doc=docs.find(d=>d.plan||/大纲|目录|outline/i.test(d.name)||isOutline(d.body))||docs[0]
    const body=isOutline(raw)&&(!doc||/第\s*[一二三四五六七八九十\d]+\s*[章讲节课]/.test(raw))?raw:doc?.body||''
    if(!body)return {}
    const outline=MaterialPlan.parse(body)
    const file=doc?.name.replace(/\.[^.]+$/,'').replace(/\s*(?:·\s*)?(?:课程)?(?:已审)?大纲$/,'').trim()
    const named=body.match(/(?:课程名(?:称)?|课程|课程主题)[：:]\s*([^\n，。]+)/)?.[1]||body.match(/《([^》\n]+)》/)?.[1]
    const lead=outline.title!==outline.lessons[0]?.title&&!/导学课|先导课|课程导学/.test(outline.title)?outline.title:''
    const name=named||lead||(!/^(?:资料|附件|教案|课件|讲义|大纲|目录|文档|课程)$/.test(file)?file:'')
    const topics=isOutline(body)?outline.lessons.map(l=>clip(l.title,40)).slice(0,12):[]
    return {name:clip(name||'',85),topics,...facts(body),source:doc?.name||'对话中的大纲'}
  }
  function course(p,i){
    const u=p.units[i],s=p.syllabus,k=p.kit
    const topics=s?.chapters?.length?s.chapters.map(c=>c.title):k?.lessons?.length?k.lessons.map(l=>l.title):u.pts||[]
    return {name:s?.profile?.topic||k?.title||u.title,audience:s?.profile?.audience||k?.facts?.audience||p.audience||'',
      goal:s?.profile?.goal||k?.facts?.detail||u.desc||p.goal||'',topics:topics.filter(t=>typeof t==='string').slice(0,12),
      source:p.name,project:p.id,unit:i}
  }
  function compose(d){
    const {name,goal,audience,topics=[]}=d
    const task={text:d.request,topic:name,kinds:['intro'],intro:true,seconds:d.seconds}
    const pack=QuickPlan.build(task,[])
    const sample=pack.sample, example=pack.files[0].blocks
    const group=audience?'这门课是为'+audience+'准备的。':''
    const aim=goal?'这门课的目标很具体。'+goal.replace(/[。！]+$/,'')+'。':example[1][1]
    const a=topics[0],z=topics.at(-1)
    const roadmap=topics.length>1?
      '先从「'+a+'」开始，'+(topics.length>2?'接着学习「'+topics.slice(1,-1).slice(0,2).join('」和「')+'」，':'')+'最后走到「'+z+'」。每完成一步，留下一份可以带到下一步的成果。':
      a?'先学「'+a+'」，跟着做一次，再换一个场景独立试一遍。':
      sample.framework?'先从一个真实场景出发，观察示范、独立尝试，再和同伴核对结果。':example[1][1].split('。')[0]+'。跟着示范做一遍，再独立完成自己的版本。'
    const first=a?'进入「'+a+'」之前，写下你最想解决的一个问题。完成第一次练习后，再回来对照你的答案。':'请把刚才的猜想记下来，带到第一节课。课后再用自己的成果验证一次，看看哪些想法变了。'
    let question=sample.case
    const script=[
      '先想一想，'+question+'不用急着回答，先记下你的猜想。',
      goal||sample.framework?aim:'这门课会带你完成一次实践。'+sample.concept+'学完后，你可以用自己的例子演示，并解释结果。',
      roadmap,
      sample.framework&&a?'假设你要向同伴解释「'+a+'」会用在哪里。请举一个具体例子，写出你准备怎么做，以及怎样判断做对了。':sample.demo+'\n'+sample.task,
      first
    ]
    if(/智能体|Agent|LangGraph/i.test(name)){
      script[0]=question='你问智能客服「我的订单发货了吗」，它查不到记录，却说「已经发货」。怎样让它在证据不足时停下来？'
      if(!goal)script[1]='学完这门课，你会搭出一个能查询订单的助手。它可以查到发货状态，也能在没有记录时，请用户核对订单号。'
      script[3]='现在换你来当助手。订单表里只有一条记录，A01 已发货。小林问 A01 的进度，小周问 X99 的进度。请分别写一句回复，想想哪些信息能从表里查到，哪些还需要追问。'
    }
    if(/RAG|检索|知识库/i.test(name)){
      if(!goal)script[1]='学完这门课，你将能搭出一个问答助手。它能找到相关原文、给出有出处的回答，并在证据不足时提醒你补充资料。'
      script[3]='用户问「签收多久还能退货？」第一段写运费，第二段写发货时间，第三段写签收后 7 天内可退。只看第一段，你能给出答案吗？现在看完三段，试着给出答案并标明出处。'
    }
    if(/JavaWeb/i.test(name)&&/订单/.test(goal)){
      script[0]=question='你点了一份外卖，页面显示「下单成功」，后台却查不到订单。你会先查哪里？'
      script[3]='假设你收到了订单号 A01。画出从页面发出查询到后台返回结果的过程。再想一想，要是订单号不存在，页面应该给出什么提示？'
    }
    if(/Python/i.test(name)&&/表格|CSV/i.test(goal+topics.join(''))){
      script[0]=question='拿到一张有空行和重复记录的销售表，你敢直接把总额交给同事吗？'
      if(/从 Python 基础语法开始/.test(goal))script[1]='学完这门课，你能用 Python 清洗这张销售表，算出订单总额，再请 AI 写一段摘要。最后，我们会逐项核对摘要里的数字。'
      script[3]='三行订单的金额分别是 12 元、空白和 8 元。先猜猜直接相加会怎样。空白代表没消费，还是数据丢了？写下你想先向同事确认的问题。'
    }
    script[0]='欢迎来到《'+name+'》。'+group+script[0]
    return {question,script}
  }
  const make=d=>compose(d).script
  function init(task,docs){
    const from=source(task.text,docs),given=facts(task.text)
    const d={request:task.text,seconds:task.seconds,name:task.topic||from.name||'',source:from.source||'',
      audience:given.audience||from.audience||'',goal:given.goal||from.goal||'',topics:from.topics||[],
      script:[],chat:[],custom:{},requested:task.kinds}
    if(d.name)d.script=make(d)
    return d
  }
  function pack(d){
    return {name:d.name,duration:duration(d.seconds),refs:[],files:[{key:'intro',kind:7,title:'导学课讲稿',
      blocks:d.script.map((body,i)=>[time(d.seconds,i)+'　'+structure[i][0],body,'导学'])}]}
  }
  return {structure,init,make,compose,time,duration,course,source,facts,pack}
})()
