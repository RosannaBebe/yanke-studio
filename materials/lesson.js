const LessonBuilder=(()=>{
  const {clip,matches,detect}=MaterialPlan
  const profiles=[
    [/RAG|向量|检索|知识库|召回|重排/i,{
      case:'知识库明明有答案，为什么回答仍然缺少依据？',
      concept:'检索先找证据，再提供给模型。Top K 决定取回多少条候选，不能保证每条都相关。',
      demo:'给出问题「退货期限是多久？」。按排名展示 A 运费、B 发货、C 签收后 7 天内可退货。只读第一条时，请学员判断能否作答。',
      task:'固定问题和候选顺序，分别取 Top 1 和 Top 3。记录每次取回的编号、是否包含直接证据，再写一句有依据的回答。',
      expected:'Top 1 只有 A，应说明证据不足。Top 3 包含 C，可引用 C 回答「签收后 7 天内」。',
      transfer:'把正确证据移到第 4 位，保留 K 为 3。定位漏检原因，再尝试调大 K 或重排，记录变化。',
      lab:['证据召回实验','返回条数 K',['A　退货运费由商家承担','B　一般在两天内发货','C　签收后 7 天内可退货','D　请保留原包装'],3]
    }],
    [/Agent|智能体|LangGraph|MCP|工具调用/i,{
      case:'查询工具没有找到记录，智能体会把空结果当成成功吗？',
      concept:'让工具返回明确状态。路由依据状态决定继续作答还是请求补充，避免把空值交给下一节点。',
      demo:'画出「接收订单号 → 查询 → 核验」三个节点。演示 A01 命中、X99 未命中两次轨迹，在核验前暂停。',
      task:'用模拟订单库运行两次查询，记录输入、工具返回值和最终路由。将未命中分支改成请求补充订单号，再复测。',
      expected:'A01 返回已发货并结束。X99 应提示核对编号，不能编造物流状态。',
      transfer:'增加一条已取消订单，为它设计独立分支，用三组输入验证各分支互不冲突。',
      lab:['工具路由实验','选择订单',['A01 · 已发货','X99 · 无记录','B02 · 已取消'],0]
    }],
    [/模型|AI|提示词|生成式|LLM|GPT/i,{
      case:'同一个需求有多种输出，如何判断哪一份可交付？',
      concept:'先写出输入事实、输出结构和验收条件，再做对照实验。结构正确的内容仍要核对来源。',
      demo:'把「小林订了两份餐点，未留电话」变成订单。对照自由摘要和限定字段的结果，逐项标出缺失或虚构信息。',
      task:'使用课堂工具或样本对照两次输出。第二次限定顾客、数量和电话三个字段，明确缺失值写 null。逐项核实并计算正确字段数。',
      expected:'姓名为小林，数量为 2，电话为 null。不能补写不存在的号码。',
      transfer:'换成缺少数量的样本，保留相同的验收标准，展示修订前后结果。',
      lab:['结构化输出核验','选择样本',['小林，餐点两份，电话 123456','{"顾客":"小林","数量":2,"电话":null}','{"顾客":"小林","数量":2}'],0]
    }],
    [/Python|编程|Java|开发|数据分析|代码|接口/i,{
      case:'示例能运行，换一组输入还能得到正确结果吗？',
      concept:'先写出输入、预期输出和边界条件，再执行程序。用第一次出现差异的位置定位问题。',
      demo:'用两条订单 12 元和 8 元演示汇总，再加入一条空记录，比较预期值和实际输出。',
      task:'实现并运行一段汇总程序，对正常、空值和重复输入各测一次。保留报错或异常输出，修正后重新测试。',
      expected:'正常输入应得到 20。明确空值和重复项的处理规则，能从干净环境复现测试结果。',
      transfer:'替换为一批包含退货的记录，补充一条失败用例和修复说明。'
    }]
  ]
  function profile(subject){
    return profiles.find(([re])=>re.test(subject))?.[1]
  }
  // The preview uses only the confirmed outline. No materials or activities are created here.
  function opening(d,index){
    const lesson=d.lessons[index],topic=clip(lesson.title,70)
    const objective=clip((index===0&&d.facts.detail)||lesson.goal||lesson.detail||'完成「'+topic+'」的示范任务，并独立复现关键步骤。',280)
    const subtitle=lesson.title===d.title?lesson.chapter||'测 · 学 · 练 · 评':d.title
    return [[topic,clip(subtitle,80),'第 '+(index+1)+' 节'],['学完这节课，你能做什么？',objective,'本节目标']]
  }
  function make(d,index){
    const lesson=d.lessons[index],f=d.facts,refs=matches(d,index),name=lesson.title
    const subject=name+' '+lesson.detail
    const mode=profile(subject)||profile(d.title)
    const first=opening(d,index),topic=first[0][0],objective=first[1][1]
    const example=refs[0]?.body||lesson.detail||objective
    const content={...(mode||{
      case:'怎样判断「'+topic+'」的成果符合要求？',
      concept:'从「'+clip(example,100)+'」中标出对象、关键操作和成功条件，区分必要步骤和可选步骤。',
      demo:'展示一个「'+topic+'」的完整案例，边做边标记关键决策。刻意省略一个条件，让学员指出对结果的影响。',
      task:'参照本节目标完成一次任务，交换作品，依据关键条件指出一处差异，修订并保存第二版。',
      expected:'两版成果可对照，能指出修改依据。由同伴按步骤独立复现并记录结论。',
      transfer:'换一个真实场景，独立完成「'+topic+'」，附上修改前后的作品和依据。'
    })}
    const extract=re=>lesson.detail.split(/\n|；/).find(t=>re.test(t))?.replace(re,'').trim()
    const knowledge=extract(/^(?:知识点|概念|教学重点|核心内容)[:：]\s*/)
    const practice=extract(/^(?:技能点|课堂训练|实操|训练方式|实训|练习|任务)[:：]\s*/)
    const demo=extract(/^(?:演示|讲解|教授方式)[:：]\s*/)
    const check=extract(/^(?:评价|评估|验收标准|验收)[:：]\s*/)
    if(knowledge)content.concept=knowledge
    if(practice)content.task=practice+'。请保存操作过程和结果，并与第二次尝试对比。'
    if(demo)content.demo=demo
    if(check)content.expected=check
    // Keep a short approved lesson short, even when an individual activity lists a different duration.
    const planned=index===0?f.minutes:lesson.minutes||detect(subject).minutes||f.minutes
    const minutes=Math.max(lesson.minutes?1:4,Number(planned)||45)
    const lengths=[.12,.42,.85,1].map((p,i)=>minutes<4?Math.round(p*minutes):Math.max(i+1,Math.min(minutes-3+i,Math.round(p*minutes))))
    const durations=lengths.map((v,i)=>v-(lengths[i-1]||0))
    const novice=/零基础|刚入门|没有|初次|初学|没做/.test(f.base||'')
    const setup=f.environment||'按可使用电脑准备，无法运行时使用演示记录'
    const intro=novice?'先展示一份完成样例，带做第一轮，再让学员撤掉提示独立操作。':'先让学员独立尝试，再对照教师演示，标记首次出现偏差的步骤。'
    const local=/手机|无电脑|不能安装|仅可使用浏览器|离线/.test(setup)
    const run=content.lab?'打开配套的离线实验页，至少运行两个不同条件。':local?'用案例记录逐步推演，再由同伴复现。':'在课堂环境实际操作，保留运行记录。'
    const lines=refs.map(x=>'《'+x.source+'》\n'+x.body)
    const link=refs.length?'结合《'+refs[0].source+'》做迁移。'+clip(example,130)+'\n找出与本节目标有关的条件，替换示范中的一个输入，再操作一次。':'结合本章任务「'+clip(objective,115)+'」再换一组输入，验证结论是否仍然成立。'
    const rubric=[
      ['操作过程 · 30 分','提供输入、环境和完整操作记录，另一位学员能重复操作。'],
      ['结果证据 · 30 分','保留至少两轮输出，逐条核对结果与原始依据，指出关键差异。'],
      ['排查与修订 · 25 分','定位一个问题，修改一个条件，复测并解释改善或局限。'],
      ['迁移说明 · 15 分','在新情境独立完成任务，说明仍然适用的条件。']
    ]
    const deck=[
      ['测','先预测，再验证',content.case+'\n写下你的判断和依据，指出需要哪一份证据。'],
      ['学','拆解关键原理',content.concept],
      ...(!knowledge&&lesson.detail&&lesson.detail!==objective?[['学','大纲要点',clip(lesson.detail,160)]]:[]),
      ...refs.map(r=>['资料研读',clip(r.source,46),clip(r.body,150)+'\n请圈出与本节任务有关的事实和操作条件。']),
      ['学','教师演示',content.demo],
      ['练','动手完成两轮实验',run+'\n'+content.task],
      ['评','对照结果，说明差异',content.expected+'\n两人交换记录，检查对方能否复现。'],
      ['课后作业','把方法用到新情境',content.transfer+'\n提交原始输入、两轮成果与一份修改说明。']
    ]
    const stages=[
      ['测','起点诊断','讨论','写出预测、依据和验证方法。'+content.case],
      ['学','教师演示','直播课程',content.demo+' '+intro],
      ['练','独立实操','实战演练',run+' '+content.task],
      ['评','复现与反馈','练习','同伴按照量表复现并评分。根据反馈再修订一次，说明改动依据。']
    ].map(([label,title,type,task],i)=>({label,title,type,task,minutes:durations[i]}))
    const files=[
      {title:'授课课件',kind:0,stage:1,blocks:first.concat(deck.map(([phase,h,b])=>[h,b,phase]))},
      {title:'课程讲义',kind:7,stage:1,blocks:[
        ['本节目标',objective],['学习准备',[f.audience,f.base,setup].filter(Boolean).join(' · ')+'\n'+intro+'\n'+stages.map(x=>x.label+' · '+x.minutes+' 分钟').join('　')],
        ['核心概念',content.concept],...(lesson.detail?[['大纲要点',lesson.detail]]:[]),
        ...lines.map((s,i)=>['资料摘录 '+(i+1),s]),['观察演示',content.demo],['跟做与独立实践',run+'\n'+content.task],
        ['核对结果',content.expected],['回到本课',link],['课后挑战',content.transfer]]},
      {title:'课前诊断单',kind:7,stage:0,blocks:[['起点任务',content.case],['提交方式','先独立写下判断和可能遗漏的条件，再画出准备验证的步骤。'],['预测记录','我的预期结果  __________\n依据  __________\n最想验证的一步  __________']]},
      {title:'实操任务单',kind:7,stage:2,blocks:[['准备环境',setup+'\n'+run],['任务一 · 复现',content.task],['任务二 · 迁移',link],['记录两次结果','A 组　输入 ______　输出 ______　依据 ______\nB 组　输入 ______　输出 ______　依据 ______\n改变的条件 ______　首次出现差异的位置 ______'],['提交要求','提交过程截图或运行日志、输出文件、修订前后的对照记录。']]},
      {title:'评价量表',kind:7,stage:3,blocks:[['教师参考',content.expected],...rubric,['反馈记录','实得分 ____ / 100　可复现的步骤 ____　需改进 ____　复测结果 ____']]},
      {title:'课后实操作业',kind:6,stage:3,blocks:[['独立完成 · 100 分',content.transfer+'\n'+link+'\n提交可复现的作品、操作记录、失败原因与修改说明。评分按操作、证据、排查、迁移四项执行。']]}
    ]
    return {name,minutes,objective,stages,refs,files,lab:content.lab,setup}
  }
  function activitiesFor(pack){
    return pack.stages.map((x,i)=>({name:x.label+' · '+x.title,type:x.type,task:x.task,duration:x.minutes,must:true,
      sco:pack.files.filter(file=>file.stage===i).map(f=>({kind:f.kind,name:pack.name+' · '+f.title,
        parts:f.blocks.map(([name,body])=>({name,body,kind:f.kind===6?1:2,...(f.kind===6?{score:100}:{})}))}))}))
  }
  return {opening,make,activitiesFor,profile}
})()
