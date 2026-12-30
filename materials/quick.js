// The home composer resolves the requested outcome, never a tool chosen by the teacher.
// In this offline demo, routing and subject examples are deterministic and editable.
const QuickPlan=(()=>{
  const examples=[
    '用一页 PPT 给新生讲清楚 Python 列表的下标。',
    '写一份 RAG 检索讲义，用退货政策举例。',
    '给零基础学员做一节 5 分钟的 AI 智能体导学课。',
    '出一道 Python 循环的上机练习，让学生自己跑一遍。',
    '写一段 60 秒的短视频脚本，演示怎么改进提示词。',
    '为有编程基础的大学生生成一份 6 小时的 RAG 课程大纲。'
  ]
  const outputs={
    ppt:/pptx?|幻灯片|课件|演示文稿/i,
    handout:/讲义|讲稿|学习手册|学案|知识卡片?/,
    script:/视频脚本|口播稿|解说词|分镜|视频文案|逐字稿|脚本/,
    exercise:/上机练习|上机题|实操题|实训练习|练习(?:题|单)?|作业|实操单|实操任务|随堂题|训练题/,
    code:/示例代码|代码示例|一段代码|代码片段|样例代码/,
    diagram:/图解|流程图|示意图|思维导图/,
    hook:/导入语|引入语|开场白|开场问题|导入问题/,
    exam:/试卷|考卷|测验卷/
  }
  const labels={ppt:'PPT 课件',handout:'讲义',intro:'导学课',script:'视频脚本',exercise:'实操练习',code:'示例代码',diagram:'图解',hook:'课堂开场白',exam:'试卷'}
  const amount=/(\d+|[一二两三四五六七八九十]+)\s*(页|张|分钟|分半|秒钟?|小时)/g
  const number=s=>{
    const digit=n=>'零一二三四五六七八九'.indexOf(n.replace('两','二'))
    if(/^\d+$/.test(s))return +s
    const [a,b]=s.split('十')
    return b==null?digit(a):(a?digit(a):1)*10+digit(b)
  }
  const introRE=/先导课(?:程)?|导学课(?:程)?|课程导学|导入课|课程导览|课程介绍(?:课|视频)?/
  const outputWords=new RegExp(Object.values(outputs).map(re=>re.source).join('|'),'gi')
  const exclude=/(?:不需要|不必|不用|不要|别|不想|无需|跳过|没有|不做|不含)(?:再|先|给我|提供|做|生成|写|准备|制作|走|优化|课程|完整|的|任何|\s)*(?:课程大纲|大纲|pptx?|课件|讲义|导学课|先导课|作业|练习|视频|试卷)(?:\s*(?:和|或|及|、)\s*(?:大纲|课件|pptx?|讲义|练习|作业|试卷))*/gi
  function subject(text,docs){
    const quoted=text.match(/[《「“]([^》」”\n]+)[》」”]/)?.[1]
    if(quoted&&!/^(课程)?(大纲|教案|讲义|课件)$/.test(quoted))return quoted
    const parts=text.replace(/以[^，,]{1,20}为例[，,]?|用[^，,]{1,20}举例|[《》「」“”]/g,'').replace(amount,'').replace(/(?:我手里|一句话|有个想法|有个思路|我?想要?|我?只需要?|[1一][份个期]|改为|依据|教案|短(?=视频脚本)|讲下|引入为什么要学|第[一二三四五六七八九十\d]+[节讲章]|课堂实操|独立|一期)/g,' ').replace(/(?:发|传|给|面向|帮|为|针对)(?:我|我们|老师|零基础的?(?:小白|新生|学生|学员|同学)?|初学者|新生|小白|(?:大[一二三四]|初中|小学|高中|大学|中职)?(?:新生|学员|学生|生|同学))/g,'')
      .replace(/(?:请问|请|麻烦|可以|能不能|可以吗|帮忙|我想要?|我需要|我要|就行|就好|即可|不需要|不用|只要|只需|单独|仅需|直接|快速|简单|完整|基于|根据|按照|利用|上传的?|这[份个些]|附件|资料|文档|原?大纲|生成(?!式)|制作|设计|准备|整理|撰写|编写|做个?|写|绘制|画|来|出(?=一[道份])|一[个份道段节张套门页]|关于|主题[是为]?|内容[是为]|介绍|讲清楚?|讲解|解释|讲讲|讲授|演示一下|演示怎么|什么是|只做|给我|搭配|包含|包括|适合|零基础|课程导学|课程介绍|导学课|先导课|导入课|课程导览)/g,' ')
      .replace(outputWords,' ')
      .split(/[\n，。！？：,;；:！?]/).map(s=>s.replace(/\s+/g,' ').replace(/^[\s的和与及、给用把让讲从份按就只]+|[的吧呢吗啊及和与、\s]+$/g,'')).filter(s=>s&&!/^(?:老师|学员|学生|同学|这样|只需|这个|需要|材料|新手|第.+[课节]|和|再|个|配套|教学|课堂|课程|一个|一|张|段|代码|视频|实操|带答案|这个主题|有|单页|入门级|一小节|我|已|现有|现成|手里|原文|做成|转换成|转成)$/.test(s))
    if(parts[0])return parts[0]
    const source=docs[0]
    const heading=source?.body&&MaterialPlan.parse(source.body).lessons[0]?.title
    return heading||source?.name.replace(/\.[a-z0-9]+$/i,'')||''
  }
  // A course introduction is a task even when the teacher hasn't named a course yet.
  function introName(text){
    const explicit=text.match(/[《「“]([^》」”\n]+)[》」”]/)?.[1]||
      text.match(/(?:课程名称|课程名|课名|课程主题|主题|课程)(?:叫做?|是|为|改为|[：:])\s*([^，。！？,；;\n]+)/)?.[1]
    if(explicit&&!introRE.test(explicit))return explicit.trim()
    if(/第[一二三四五六七八九十\d]+[章节讲]/.test(text))return ''
    const clean=text
      .replace(/(?:学习目标|教学目标|学完后?|目标|希望学生|希望学员)[^，。！？；\n]*/g,'')
      .replace(/(?:面向|给|针对|适合|为)(?:[^，。；\n]{0,18}?(?:大学生|中学生|高中生|新生|学生|学员|新人|小白|初学者|同学|职场人|开发者|工程师|老师|入门者|零基础(?:人群|大学生|学员|学生|同学|小白|新生)?))(?:看|听)?的?/g,'')
      .replace(/(?:帮我|我要|请|我想|需要)?(?:做|制作|设计|准备|生成|写)(?:成|一下|个)?(?:一[堂节个门份段次期])?/g,'')
      .replace(/(?:我|咱们)?(?:已有|现有|原来|刚才|之前|当前|上面|最近|这个|这门|一门|某个|某门|这份|一个|我的|我们)?(?:课程|课)(?=的?(?:导学课|先导课|导入课|课程导学))/g,'')
      .replace(/(?:第[一二三四五六七八九十\d]+[门个]|课程时长|要求|时长|控制在|改为|改成|调整为|换成|就做|想做|左右|大约|大概|这是|的课$)/g,'')
    const name=subject(clean,[]).replace(/\s*(?:这门课|这门课程|课程)$/,'').trim()
    const specific=name.replace(/现有|已有|现在|之前|刚才|上面|最近|当前|课程?|参考|资料|基于|自己|零基础|新人|大学生|小白|新生|导学|独立|需要|样例|时间|分钟|[这那一个某门节整堂些份本原此新的成来好先为我要\s]/g,'')
    return !specific||/^[一二三四五六七八九十\d]+$/.test(name)?'':limit(name,90)
  }
  function secondsFor(raw){
    let seconds
    for(const [,n,unit] of raw.matchAll(amount)){
      if(unit==='页'||unit==='张')continue
      seconds=number(n)*(unit==='小时'?3600:unit.startsWith('秒')?1:60)+(unit==='分半'?30:0)
    }
    return seconds>=5&&seconds<=86400?seconds:undefined
  }
  function infer(text,docs=[]){
    const raw=text.trim()
    const line=raw.replace(/不想要/g,'不要').replace(exclude,'').replace(/(\S)(?:改成|换成|改为)/g,'$1，改为')
    // Ignore material names inside a pasted syllabus unless the teacher specifies an output.
    const chapters=line.split(/\n/).filter(x=>/^\s*第[一二三四五六七八九十\d]+[讲课节章]/.test(x))
    const requestLine=chapters.length?line.split('\n').filter(x=>!chapters.includes(x)).join('\n'):line
    if(chapters.length>1&&!introRE.test(requestLine)&&!/(?:帮我|只要|单独|根据|请).{0,32}(?:课件|导学课|先导课|讲义|ppt)/i.test(line))return {route:'kit'}
    const intent=line.replace(/(?:根据|参考|基于|按照|把|将|从|用|给)(?:已有的?|这[份个张页]|上传的?|我的|现有的?|\s)*(?:pptx?|课件|讲义|作业|练习|试卷)(?=.{0,24}(?:生成|做|写|出|转|改|整理|画|配|设计|制作|提炼))/gi,'')
    const last=intent.match(/(?:只要|只需|只做|仅需|单独(?:生成|做|写)?|改为|换成)([^。！？\n]+)/)?.[1]
    const ask=last||intent
    const intro=introRE.test(requestLine)&&(introRE.test(ask)||introRE.test(intent)&&!!secondsFor(ask))&&!/(?:包括|包含|含有|涵盖|其中有|其中包括)[^。！？]{0,12}(?:先导课|导学课)/.test(ask)
    const targets=Object.keys(outputs).filter(k=>outputs[k].test(ask))
    const outline=/(?:[生制]成|写|做|列|规划|拟|设计|出|要|制定|优化|编写|给|分解|拆)[^，。\n]{0,32}(?:大纲|课程目录)|(?:大纲|课程目录)(?:$|[，。！：]|怎么写)/.test(line)
    const fromPlan=/(?:已有|这份|我的|沿用|按|根据|上传|基于|参考|照着|原|用).{0,12}(?:大纲|目录)|第[一二三四五六七八九十\d]+[章讲课节]/.test(line)
    const kit=/按大纲生成材料|(?:整套|成套|全套|一套).{0,6}(?:资料|材料|资源)|材料包|配套材料|教学材料|首课材料|制课(?!件)/.test(ask)
    // A deliverable mentioned as part of a whole course isn't a stand-alone request.
    const course=/[一整]门|(?:制作|研发|做|生成|开发|设计|开设|规划|想开|准备|搭建|打造|创建|新建)[^。！？\n]{0,96}(?:课程|培训课)|课程规划|完整课程|系列课|课程[。！]?$|^Topic\s*[:：][\s\S]*?(?:Student|Goal)\s*[:：]/i.test(line)
    const part=last||intro||/(?:课程|门课)(?:的)?\s*(?:ppt|讲义|课件|作业|教案|教学设计|试卷)|(?:为|给|针对)[^。]{0,50}(?:课|课程).{0,6}(?:做|准备|生成|编写|设计).{0,12}(?:课件|讲义|ppt|练习|作业|教学活动)|一[份页张道段].{0,24}(?:ppt|课件|讲义|脚本|试卷)/i.test(ask)
    const hasPlan=docs.some(d=>d.plan||/大纲|纲要|目录|syllabus|outline/i.test(d.name)||/^\s*第[一二三四五六七八九十\d]+[章课讲节]/m.test(d.body||''))||
      chapters.length||/(?:已有|已经有|我有|有了|有一份|提供了?|给你|沿用|按|根据|上传|基于|参考|照着|原|用).{0,10}(?:大纲|目录)|大纲.{0,5}(?:已定|定稿|敲定|已确认|通过审核|有了)/.test(line)
    const planRequest=/(?:生成|重写|优化|修改|调整|重做|设计|规划|编写|列出|制定).{0,12}大纲/.test(line)&&!/(?:根据|按|用|基于|参考|沿用).{0,8}大纲/.test(line)
    if(course&&!part&&!/教案|教学设计/.test(ask)){
      if(hasPlan&&!planRequest)return {route:'kit'}
      return {route:'outline'}
    }
    if(!intro&&outline&&!fromPlan&&(!last||/大纲/.test(last))&&!kit&&!/大纲.{0,10}(?:做|生成|转|写|制作)/.test(line))return {route:'outline'}
    const fullSet=!last&&(kit||fromPlan&&targets.length>1)
    const implicitKit=!targets.length&&(fromPlan||docs.length&&!raw||/课[程堂]材料|制作材料|生成材料|^大纲[：:]/.test(line))
    if(!intro&&(fullSet||implicitKit))return {route:'kit'}
    if(intro||targets.length){
      let kinds=targets
      // In "用一页 PPT 讲解练习" or "给课件配一道练习", distinguish the output from its subject.
      const explicit=ask.match(/(?:做|生成|来|写|画|出|编写|配|设计|转成|用|整理成|只要|制作|改成|做成)\s*(?:一[份段个道节套]|[\d一二三四五六七八九十]+\s*[页张])?\s*(pptx?|课件|讲义|视频脚本|示例代码|练习|实操题|作业|图解|试卷)/i)
      if(targets.length>1&&explicit&&!/(和|与|及|、|还有|以及|再|[+＋]|各一)/.test(ask))kinds=targets.filter(k=>outputs[k].test(explicit[1]))
      if(intro&&!kinds.length)kinds=['intro']
      const topic=intro?introName(line):limit(subject(line,docs),100)
      const request={route:'quick',kinds,intro,topic,text:raw,pages:0,seconds:secondsFor(intro?requestLine:raw)||(intro?300:60)}
      for(const [,n,unit] of raw.matchAll(amount)){
        if(unit==='页'||unit==='张')request.pages=number(n)||-1
      }
      if(intro&&(!topic||kinds.length===1&&['intro','handout','script'].includes(kinds[0])))return {...request,route:'intro'}
      if(!topic)return {...request,question:'这份'+(kinds[0]==='ppt'?'课件':labels[kinds[0]])+'想讲什么主题？说一个知识点就好。'}
      if(kinds.includes('ppt')&&(request.pages>12||request.pages<0))return {...request,unit:'页',question:'单次可以做 1 到 12 页。先做几页？'}
      return request
    }
    if(outline||/一门|课程规划|课程主题|小时|课时|周的课程/.test(line))return {route:'outline'}
    if(/教案|教学设计|教学活动|教学流程|怎么教|设计一节|安排一节|课堂设计/.test(line))return {route:'design'}
    return {route:'ask',question:'你想用这个主题做什么？比如「用一页 PPT 讲给新生听」，也可以直接说你的想法。'}
  }

  const summary=r=>r.question?'':r.route==='quick'?'将生成 '+(r.intro&&r.kinds[0]!=='intro'?'导学课的':'')+r.kinds.map(k=>(k==='ppt'&&r.pages?r.pages+' 页 ':'')+labels[k]).join('和'):
    ({intro:'交给课程制作 Agent，开始制作导学课',outline:'先确认学员起点和目标，再生成课程大纲',design:'将设计一节课的教学活动',kit:'将先核对大纲，再准备首课材料'})[r.route]||''
  const limit=(s,n)=>MaterialPlan.clip(s,n)
  const pythonList={
    case:'名单上第一个人是小林，为什么读第 1 项却得到小周？',
    concept:'Python 列表按顺序保存元素，下标从 0 开始。第 n 个元素的下标是 n − 1，负下标从末尾向前数。',
    demo:"names = ['小林', '小周', '小雨']\nprint(names[0], names[1], names[-1])  # 小林 小周 小雨",
    task:'先预测 names[2] 和 names[3] 的结果，再分别运行。向列表末尾追加小夏后，复测两个下标。',
    expected:'追加前下标 2 对应小雨，下标 3 越界。追加后下标 2 仍是小雨，3 对应小夏。',
    transfer:'调换前两名同学的顺序，再按下标打印。讨论为什么按位置查找和按姓名查找会得到不同结果。'
  }
  const pythonLoop={
    case:'三笔订单分别为 12、8 和 5 元。订单数每天都不同，怎样一次算出总额？',
    concept:'for 每次取出一项，循环体内更新累计值。把初值写在循环外，才能保留上一次的计算结果。',
    demo:'total = 0\nfor price in [12, 8, 5]:\n    total += price\nprint(total)  # 25',
    task:'运行示例，增加一笔 3 元订单。把 total = 0 移到循环体开头，观察每次迭代的 total，再修正。',
    expected:'加入订单后总额为 28。每轮重置时只剩最后一笔 3，移回循环前即可恢复。',
    transfer:'若订单中包含退款，用负数表示，再用空列表测试总额是否为 0。'
  }
  function lesson(r,ref){
    if(/列表|下标|索引取值/.test(r.topic))return pythonList
    if(/循环|遍历/.test(r.topic))return pythonLoop
    if(/变量|赋值/.test(r.topic))return {
      case:'单价改了，之前算好的总价会自动变化吗？',
      concept:'赋值时先计算等号右边的值，再把左边的名字绑定到结果。改变单价不会自动重算总价。',
      demo:'price = 5\ncost = price * 2\nprice = 8\nprint(cost)  # 10',
      task:'先运行示例，再把计算总价的语句放到修改单价之后，比较两次结果。',
      expected:'第一次得到 10，第二次得到 16。决定结果的是计算当时的单价。',
      transfer:'增加数量变量，把数量从 2 改成 3，再检查总价。'
    }
    if(/机器学习|分类模型/.test(r.topic))return {
      case:'给你几封标好「垃圾邮件」的样本，怎样识别下一封邮件？',
      concept:'机器学习用样本来学习规律，再对没见过的数据做预测。用独立的测试样本，才能观察模型遇到新数据时的表现。',
      demo:'把 10 封已标注邮件留出 3 封。用其余 7 封归纳规律，例如可疑网址和催促付款。依次预测留出的 3 封，再揭开标签。',
      task:'逐封记录预测和真实标签，计算判断正确的比例。检查一封判断错误的邮件，找出误判的线索。',
      expected:'若判断对 2 封，测试准确率就是 2/3。不能用这 3 封反复调规则后继续把它们当作新样本。',
      transfer:'换一组带有相同特征的正常邮件，检查模型的误报。'
    }
    if(/^python\s*(?:入门|基础|零基础|编程|基础入门|课程)?$/i.test(r.topic))return pythonLoop
    const known=LessonBuilder.profile(r.topic.replace(/人工智能/,'AI'))
    if(known)return known
    const t=limit(r.topic,50)
    return {
      framework:!ref,
      case:'如果只能给同伴看一个例子，你会怎样讲清「'+t+'」？',
      concept:ref||'先说说你在哪个场景遇到过「'+t+'」，再用自己的话说明它解决了什么问题。',
      demo:'用「'+t+'」做一张对照卡。左边记录原来的做法和结果，右边记录改变一个条件后的结果，把差别圈出来。',
      task:'选一个身边的场景，用「'+t+'」解释它。再换一个条件，让同伴判断原来的结论是否仍然成立。',
      expected:'核对场景、依据和结论。请同伴独立复述，补充他没能复现的关键一步。',
      transfer:'换一个场景，只保留最关键的条件，试着用一句话讲给第一次接触它的人听。'
    }
  }
  function timed(items,seconds){
    const time=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
    const cut=i=>time(Math.round(i*seconds/items.length))
    return items.map(([name,body],i)=>[cut(i)+' – '+cut(i+1)+'　'+name,body,'导学'])
  }
  function build(r,docs){
    const name=limit(r.topic,68)
    const refs=MaterialPlan.matches({title:name,lessons:[{title:name,detail:''}],facts:{},docs,primary:-1,ignored:{},pins:{}},0)
    if(!refs.length&&docs.length===1&&docs[0].name.includes(name))refs.push({source:docs[0].name,body:limit(docs[0].body.trim(),200)})
    const note=r.text.match(/(?:重点(?:是|讲)?|核心内容|关键点|我的想法|要点|思路)[：:]\s*([^\n]+)/)?.[1]
    const ref=note?limit(note,150):refs[0]&&limit(refs[0].body,150)
    const l=lesson(r,ref)
    const topic=limit(name,42)
    const idea=l.concept+(ref&&l.concept!==ref?(note?'\n教学重点　':'\n资料摘录　')+ref:'')
    const steps=[
      ['带着问题开始',l.case,'测'],['关键原理',idea,'学'],['跟着做一次',l.demo,'学'],
      ['自己动手',l.task,'练'],['对照结果',l.expected,'评'],['换个场景',l.transfer,'练']
    ]
    const introPath=/智能体|agent/i.test(r.topic)?'识别任务、调用工具、检查返回结果，最后搭一个会处理异常的查询助手':
      /RAG|检索/i.test(r.topic)?'准备文档、找出相关片段、标注答案来源，最后做一个能引用证据的问答助手':
      /Python|列表|循环|变量/i.test(r.topic)?'读懂代码、预测结果、自己运行，再改写成解决日常问题的小程序':
      '认识关键概念、拆解真实案例，再独立完成一次实践'
    const intro=timed([
      ['开场提问','欢迎来到《'+topic+'》。'+l.case+' 先记下你的猜想。'],
      ['这门课能学到什么','我们会一起'+introPath+'。今天先记住一点。'+idea],
      ['看一次演示',l.demo+'\n把你看到的结果和刚才的猜想对照一下。'],
      ['试一小步','用刚才看到的例子做个预测。'+l.task.split(/[。；]/)[0]+'。'],
      ['下一步','核对一下刚才的预测。'+l.expected+' 下次课请带来一次尝试记录和一个想追问的问题。']
    ],r.seconds)
    const slides=()=>{
      const all=r.intro?intro:steps,n=r.pages||all.length
      if(n===1)return [[topic,(r.intro?l.case+'\n':'')+idea+'\n'+l.demo,r.intro?'导学':'学']]
      if(n===2&&!r.intro)return [[topic,l.case+'\n'+idea,'学'],['试一试',l.demo+'\n'+l.task,'练']]
      if(r.intro&&n<all.length){
        const cuts={2:[0,3,5],3:[0,2,4,5],4:[0,1,2,4,5]}[n]
        return cuts.slice(0,n).map((start,i)=>[intro[start][0].replace(/^.*　/,''),intro.slice(start,cuts[i+1]).map(b=>b[1]).join('\n'),'导学'])
      }
      if(n<all.length){
        const middle=steps.slice(2,n-1)
        return [[topic,l.case,'测'],['核心思路',idea,'学'],...middle.slice(0,n-3),[n===5?'对照结果':'动手验证',n===3?l.demo+'\n'+l.task:n===5?l.expected:l.task,'练']]
      }
      const extra=[
        ['先做预测','不看演示，先写下你的答案和理由。\n'+l.case,'测'],
        ['标注关键条件','读一遍刚才的示例，找出改变结果的关键条件。\n'+l.concept,'学'],
        ['记录两次尝试','第一次和第二次分别用了哪些输入？记录预期与实际结果，圈出第一次出现差异的位置。','练'],
        ['同伴互查','交换记录，按同伴的步骤独立复现。给出一条可以直接操作的改进建议。','评'],
        ['纠错复盘','对照参考结果，指出自己的假设在哪一步出现偏差。\n'+l.expected,'评'],
        ['一分钟总结','用一句话解释「'+topic+'」，再写出一个它不能解决的问题。','评'],
        ['课后挑战','把你的操作过程录成 30 秒演示，分别展示一次成功和一次失败。','练']
      ]
      const blocks=all.map(b=>b.slice())
      for(let i=0;blocks.length<n;i++)blocks.splice([1,3,5,7,9,11,12][i],0,extra[i])
      if(!r.intro)blocks[0][0]=topic
      return blocks
    }
    const files=r.kinds.map(key=>{
      const file={key,kind:key==='ppt'?0:7,title:(r.intro&&key!=='intro'?'导学课':'')+labels[key]}
      if(key==='ppt')file.blocks=slides()
      else if(key==='hook')file.blocks=[['开场白',l.case+' 先别急着回答，想想你会怎样验证自己的猜想。']]
      else if(r.intro&&['intro','script','handout'].includes(key))file.blocks=intro.map(b=>b.slice())
      else if(key==='script')file.blocks=timed([['开场',l.case],['画面与旁白',idea],['演示特写',l.demo],['结尾互动',l.task]],r.seconds)
      else if(key==='exercise')file.blocks=[['情境',l.case],['实操任务',l.task],['提交要求','提交操作步骤、两次结果和差异说明。'],['教师参考',l.expected]]
      else if(key==='exam')file.blocks=[['情境分析 · 20 分',l.case+' 写下判断依据。'],['操作验证 · 50 分',l.task],['迁移应用 · 30 分',l.transfer],['教师参考',l.concept+'\n'+l.expected]]
      else if(key==='diagram')file.blocks=[['问题',l.case],['方法',idea],['演示',l.demo],['验证',l.expected]]
      else if(key==='code'){
        const snippet=l.demo.includes('print(')?l.demo:l.lab?.[0]==='证据召回实验'?'docs = ["运费", "发货", "签收后 7 天内可退货"]\nfor k in [1, 3]:\n    print(k, [text for text in docs[:k] if "退货" in text])':l.lab?.[0]==='工具路由实验'?'orders = {"A01": "已发货"}\nfor key in ["A01", "X99"]:\n    print(orders.get(key, "请核对订单号"))':'def total(prices):\n    return sum(p for p in prices if p is not None)\n\nprint(total([12, 8, None]))'
        file.blocks=[['Python 示例',snippet]]
      }
      else file.blocks=steps.map(b=>b.slice())
      return file
    })
    return {name,sample:l,framework:l.framework,unmatched:docs.length>0&&!refs.length,objective:l.concept,duration:r.intro||r.kinds.includes('script')?(r.seconds%60?r.seconds+' 秒':r.seconds/60+' 分钟'):'',caption:r.intro?'课程导学':'课堂演示',files,refs}
  }
  return {examples,infer,summary,build,labels,introName,secondsFor}
})()

const QuickDraft=(()=>{
  let pack,selected,owner,onChange
  const file=()=>pack.files[selected]
  const active=()=>(onChange?page===14&&SlideStudio.allowed():StudioHome.active())&&owner?.actor===accountId&&owner?.role===activeRoleId&&$('#modal[open] #quickDraft')
  const types={handout:2,intro:3,script:4,diagram:5,hook:2,exercise:2,code:2,exam:6}
  const kind=()=>types[file().key]
  const ext=()=>({diagram:'SVG',code:'PY'})[file().key]||'DOCX'
  const writable=()=>canWriteAsset(resourcePage({kind:kind()}),-1)
  function open(request,docs){
    if(!StudioHome.active()||request.kinds.includes('ppt'))return deny()
    owner={actor:accountId,role:activeRoleId}
    onChange=null
    pack=QuickPlan.build(request,docs)
    selected=0
    draw()
  }
  function companion(source,i,persist){
    if(page!==14||!SlideStudio.allowed()||!source.files[i]||source.files[i].key==='ppt')return deny()
    owner={actor:accountId,role:activeRoleId}
    selected=0
    pack={...source,files:[source.files[i]]}
    onChange=persist
    draw()
  }
  function draw(){
    const f=file()
    const guidance=pack.framework?'本地模拟 · 通用教学框架，请补充专业内容':'本地模拟生成，文字可直接修改'
    const tabs=pack.files.length>1?`<div class="qd-tabs">${pack.files.map((x,i)=>`<button aria-pressed="${i===selected}" onclick="QuickDraft.select(${i})">${esc(x.title)}</button>`).join('')}</div>`:''
    const body=`<section id="quickDraft">
      ${tabs}
      <div class="qd-lead">${I('spark',18)}<span>${guidance}</span></div>
      ${pack.unmatched?'<p class="qd-ref">资料中未匹配到相关段落，本次未引用。</p>':''}
      ${onChange?'':`<input class="qd-name" aria-label="素材题目" value="${esc(pack.name)}" oninput="QuickDraft.edit(-1,0,this.value)">`}
      ${pack.refs.length?`<details class="qd-ref"><summary>参考资料 · ${esc(pack.refs[0].source)}</summary>${pack.refs.map(r=>`<p><b>${esc(r.source)}</b><br>${esc(r.body)}</p>`).join('')}</details>`:''}
      <div class="qd-blocks ${f.key}">${f.blocks.map(([h,b],i)=>`<div class="qd-card"><div class="qd-title"><span>${num(i+1)}</span>
        <input aria-label="第 ${i+1} 段标题" value="${esc(h)}" oninput="QuickDraft.edit(${i},0,this.value)"></div>
        <textarea aria-label="第 ${i+1} 段内容" rows="${Math.max(2,b.split('\n').length)}" oninput="QuickDraft.edit(${i},1,this.value);QuickDraft.grow(this)">${esc(b)}</textarea></div>`).join('')}</div>
      </section>`
    const saveBtn=writable()?btn('存入资源中心','QuickDraft.store()','folder','btn qd-save'):''
    const foot=(onChange?btn('返回课件','closeModal()','','text'):btn('调整需求','QuickDraft.back()','','text'))+saveBtn+btn('下载 '+ext(),'QuickDraft.download(this)','download','primary qd-download')
    modal(f.title+'草稿',body,foot,755)
    $('#quickDraft').querySelectorAll('textarea').forEach(grow)
    if(f.saved)markSaved()
    $('#modal').scrollTop=0
  }
  function grow(el){
    el.style.height='auto'
    el.style.height=el.scrollHeight+3+'px'
  }
  function select(i){if(active()){selected=i;draw()}}
  function back(){closeModal();$('#request')?.focus()}
  function markSaved(){
    const b=$('.qd-save')
    if(b){b.textContent='已存入资源中心';b.disabled=true}
  }
  function edit(i,j,value){
    if(!active())return
    if(i<0){
      pack.name=value
      for(const f of pack.files)f.saved=false
    }
    else{file().blocks[i][j]=value;file().saved=false}
    onChange?.()
    const b=$('.qd-save')
    if(b?.disabled){b.disabled=false;b.textContent='另存为新素材'}
  }
  function valid(){
    if(!active())return false
    const empty=[...$('#quickDraft').querySelectorAll('input,textarea')].find(el=>!el.value.trim())
    if(empty){empty.focus();toast('请补全标题和内容');return false}
    return true
  }
  function store(){
    if(!valid()||file().saved)return
    if(!writable())return deny()
    if(pendingStudioState)return toast('其他标签页有更新，请下载草稿后刷新页面。')
    const f=file()
    const a={kind:kind(),name:pack.name+' · '+f.title,body:f.blocks.map(([h,b])=>h+'\n'+b).join('\n\n')}
    if(a.kind===6){
      a.body=f.blocks.at(-1)[1]
      a.parts=f.blocks.slice(0,-1).map(([name,body],i)=>({kind:1,name,body,qt:'实操题',score:[20,50,30][i]}))
    }
    addToLibrary(a)
    save()
    f.saved=true
    onChange?.()
    markSaved()
  }
  function diagramSVG(data,blocks){
    // Text nodes only. User text cannot inject external references or active SVG content.
    let y=96
    const nodes=blocks.map(([h,b],i)=>{
      const lines=b.split('\n').flatMap(line=>line.match(/.{1,28}/gu)||[''])
      const height=86+lines.length*31
      const node=`<g transform="translate(40 ${y})"><rect width="880" height="${height}" rx="18" fill="white"/>
        <text x="30" y="42" font-size="25" font-weight="bold" fill="#3855d8">${num(i+1)}　${esc(h)}</text>
        ${lines.map((line,n)=>`<text x="30" y="${83+n*31}">${esc(line)}</text>`).join('')}
        ${i===blocks.length-1?'':`<path fill="none" stroke="#4662ed" stroke-width="3" d="M440 ${height+5}v29l-9 -9m9 9l9 -9"/>`}</g>`
      y+=height+40
      return node
    }).join('')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${y}" font-size="21" font-family="sans-serif" fill="#243454"><rect width="100%" height="100%" fill="#f0f4ff"/><text x="55" y="62" font-size="31" font-weight="bold">${esc(MaterialPlan.clip(data,27))}</text>${nodes}</svg>`
  }
  async function download(button){
    if(!valid()||button.disabled)return
    button.disabled=true
    try{
      const f=file()
      if(f.key==='code')MaterialExport.download(new Blob([f.blocks[0][1]],{type:'text/plain'}),pack.name+'.py')
      else if(f.key==='diagram')MaterialExport.download(new Blob([diagramSVG(pack.name,f.blocks)],{type:'image/svg+xml'}),pack.name+'.svg')
      else await MaterialExport.exportPack(copy(pack),selected)
    }catch(e){console.error(e);toast('下载失败，草稿仍在，请重试')}
    finally{button.disabled=false}
  }
  return {open,edit,store,select,download,back,grow,companion}
})()
