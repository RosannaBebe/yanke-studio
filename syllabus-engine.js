// Transparent offline suggestions. A teacher confirms both the diagnostic estimates
// and the novelty of each point. Novelty never implies the teacher is unprepared.
const OutlineEngine = (() => {
  const levels=['零基础','了解基本概念','能跟做示例','能独立完成项目']
  const ages=['小学阶段（6–12 岁）','中学阶段（13–17 岁）','青年（18–24 岁）','成人（25 岁及以上）','混合年龄']
  const experience=['未做过相关练习','做过跟随练习','独立完成过相关任务','有实际项目经验']
  const minutes=f=>Math.round(+f.duration*(+f.unit))
  function parse(text){
    const d=text.match(/(\d+(?:\.\d+)?)\s*(小时|分钟|课时|天)/)
    const topic=(text.match(/《([^》]+)》/)?.[1]||text.split(/[，。\n；]/).find(x=>/课程|设计|实战|入门/.test(x))||text.split(/[，。\n；]/)[0])
      .replace(/^(?:帮我|请|想要|我想|我要|请帮我)?(?:设计|制作|生成|开发|规划|开设)(?:一门|一节|一个)?/,'')
      .replace(/^(?:面向|针对|给).{1,18}?(?:学生|学员|生|员工|工程师|教师)的?/,'')
      .replace(/(?:共|总时长|时长|为期)?\s*\d+(?:\.\d+)?\s*(小时|分钟|课时|天)的?/,'').replace(/(的?课程大纲|的大纲|课。?)$/,'').trim()
    const age=+text.match(/(\d+)\s*岁/)?.[1]
    return {topic:(topic||text).trim().slice(0,120),goal:'',audience:text.match(/小学生|初中生|高中生|中学生|大学生|大一新生|在校生|研究生|在职人员|工程师|新员工|教师/)?.[0]||'',
      age:age?age<13?0:age<18?1:age<25?2:3:/小学/.test(text)?0:/中学|高中|初中/.test(text)?1:/在职|员工|工程师/.test(text)?3:2,
      level:/零基础|无基础/.test(text)?0:/独立开发|熟练/.test(text)?3:/能跟|会用|会写/.test(text)?2:1,
      exp:/有项目经验|有实战经验/.test(text)?3:/独立完成/.test(text)?2:/跟做|跟随/.test(text)?1:0,
      detail:'',duration:d?d[1]:6,unit:d?({'小时':60,'分钟':1,'课时':45,'天':360})[d[2]]:60}
  }
  // Each row pairs a concept with a directly observable skill.
  const libraries=[
    [/LangGraph|多\s*Agent|智能体|MCP/i,[
      ['任务边界','函数的输入与返回值','把用户请求拆成输入、处理和结果','标注一次查询中每个函数接收和返回的字段'],
      ['状态建模','共享状态与消息更新','定义 LangGraph 状态与更新节点','执行两次更新并对照状态快照'],
      ['编排协作','多 Agent 条件路由','连接检索与核验节点','用通过与驳回两组输入验证分支路径'],
      ['工具接入','MCP 工具描述与参数约束','接入 MCP 查询工具','分别传入有效和缺失参数并记录响应'],
      ['异常处理','中断与恢复机制','用检查点恢复中断的任务','模拟工具超时并确认不会重复执行'],
      ['项目验证','智能体轨迹评估','对比多 Agent 任务轨迹','检查三次执行的节点顺序与最终答案']
    ]],
    [/\bRAG\b|知识库|向量|检索/i,[
      ['认识检索','关键词与相关性','从原文中定位证据','给三段材料标注问题与正确段落'],
      ['文档入库','切片边界与向量表示','完成文档切片与索引','用两种长度切分同一段产品说明，记录断句位置'],
      ['召回验证','Top K 与召回率','运行向量检索并对照命中结果','对同一问题比较 Top 1 和 Top 3 的证据命中情况'],
      ['生成答案','RAG 上下文与引用约束','搭建带来源的 RAG 问答链','用有答案和无答案的问题验证引用和拒答'],
      ['检索优化','混合检索与重排','接入重排并比较证据排名','加入同义词干扰，记录重排前后的名次'],
      ['项目验收','RAG 忠实度评估','构建 RAG 回归评测集','抽取五组问答，逐句核对答案来源并计算命中率']
    ]],
    [/大语言模型|大模型基础|生成式\s*AI|提示词|AIGC|AI\s*入门/i,[
      ['理解生成','上下文与生成结果','比较同一问题的多次回答','固定问题并标出三次回答中的事实差异'],
      ['明确任务','提示词的角色与约束','撰写结构化提示词','补齐受众、任务和格式，再对照输出'],
      ['示例引导','少样本提示与格式约束','加入正反例并检查输出','替换两条样例并记录格式合规率'],
      ['事实核验','大模型的幻觉与证据','对照材料核验大模型回答','逐句标注有来源和缺少支持的断言'],
      ['改进输出','生成式 AI 评估量表','设计提示词对比实验','固定五个问题，按同一量表评分'],
      ['任务交付','人工复核的边界','交付可复用的提示词模板','请另一位学员独立复现并记录失败案例']
    ]],
    [/Python|数据分析|数据清洗/i,[
      ['读懂数据','变量与数据类型','读取并转换字段','将三条文本订单中的数量转成整数'],
      ['组织数据','列表与字典的索引规则','筛选并遍历订单','筛选已付款的订单并输出编号'],
      ['封装计算','函数参数与返回值','编写金额汇总函数','用空列表和多条订单分别调用函数'],
      ['清洗数据','缺失值与重复值','清洗 CSV 并核对行数','对照去重前后的行数和订单总额'],
      ['表达结论','分类统计的口径','绘制分组对比图','按品类统计销售额并解释图中差异'],
      ['交付报告','统计结论的证据','生成可复核的销售报告','替换数据源再运行一次并核对数字']
    ]],
    [/Java|FastAPI|Web开发|接口开发/i,[
      ['请求与响应','HTTP 方法与状态码','发送查询请求','分别查询存在和不存在的订单'],
      ['定义接口','路由与参数绑定','编写订单查询接口','替换路径参数并核对返回字段'],
      ['校验输入','字段类型与约束','实现请求校验','分别提交缺失和超长字段并核对响应'],
      ['持久化','事务的一致性','写入与查询订单','创建订单后再次查询并比对字段'],
      ['错误处理','异常与业务错误的映射','统一处理异常响应','模拟数据缺失与服务超时，核对错误码'],
      ['联调验收','接口契约','编写自动化回归用例','独立执行创建、查询、取消订单流程']
    ]]
  ]
  function syllabus(f,evidence){
    const t=f.topic.trim()
    const find=s=>libraries.find(([pattern])=>pattern.test(s))?.[1]
    let rows=find(t)||find(f.goal)||find(evidence)
    if(!rows)return [
      ['认识主题',t+'的核心概念','识别'+t+'的适用场景','从三个实例中选出适用情境，说明理由'],
      ['拆解案例',t+'的关键条件','拆解示范案例','标出案例的目标、限制和可用资源'],
      ['跟随练习',t+'的操作顺序','按步骤完成'+t+'基础任务','还原打乱的步骤并跟做，保留中间结果'],
      ['独立应用',t+'的判断标准','独立完成'+t+'应用任务','更换案例条件，记录做法及选择依据'],
      ['纠错改进',t+'的常见误区','定位并修正错误','对照两份结果，找出首个偏差并修正'],
      ['成果验收',t+'的质量标准','展示并复盘成果',f.goal||'用新案例检验成果，提交作品与改进说明']
    ]
    rows=rows.map(r=>r.slice())
    if(/AI|大模型|生成式/i.test(t)&&/Python|Java|Web|接口开发/i.test(t)&&!libraries.slice(0,3).some(([pattern])=>pattern.test(t))){
      rows[4]=['模型辅助','大模型结构化输出','调用大模型生成结构化结果','对同一份输入比较自由输出与指定字段输出']
      rows[5]=['任务验收','生成式 AI 的事实核验','核对大模型输出与原始记录','逐字段标出缺失和虚构的内容并修正']
    }
    return rows
  }
  function diagnose(f,evidence){
    const rows=syllabus(f,evidence)
    const known=+f.level, done=+f.exp
    // Only explicit statements about a prerequisite override the broad estimate.
    function estimate(name,base){
      const keywords=name.split(/与|和|的|并/).filter(x=>x.length>=2)
      for(const part of f.detail.split(/[，。；,\n]/)){
        if(!keywords.some(x=>part.includes(x)))continue
        if(/不会|未学|没做过|未接触|不懂|零基础|没接触|不熟/.test(part))return 0
        if(/熟练|独立完成|掌握|精通/.test(part))return 2
        if(/学过|了解|跟做/.test(part))return 1
      }
      return Math.min(2,Math.max(0,base))
    }
    return [0,1].flatMap(i=>{
      const [,k,s,exercise]=rows[i]
      return [
        {kind:'知识',name:k,probe:'不看讲义，举例解释「'+k+'」，再说一个反例。',score:estimate(k,known-i)},
        {kind:'技能',name:s,probe:exercise+'。',score:estimate(s,done-i)}
      ]
    })
  }
  function classify(name){
    if(/MCP|大模型|生成式|提示词|少样本|智能体|多\s*Agent|LangGraph|RAG|重排|混合检索|共享状态与消息/i.test(name))
      return [1,'涉及模型或智能体工具链，接口和实践仍在变化，请对照实际版本核实。']
    if(/HTTP|函数|列表|参数|变量|索引|字段|语法|关键词|定位证据|向量检索|切片边界|向量表示|事务|CSV|订单|统计|状态码|Top K|数据类型|路由|接口契约/i.test(name))
      return [0,'属于通用基础或常用操作。']
    return [2,'现有资料不足以判断，请结合课程更新记录和行业实践核实。']
  }
  const demonstrations={
    '切片边界与向量表示':['把一条跨段的退款规则用两种方式切片，标出条件和结论是否同时保留。','从两组切片中选出能完整回答问题的一组，说明原因。','原文、切片对照图、检索问题卡'],
    'Top K 与召回率':['把正确段落排在第 3 位，逐步展开检索列表。','分别圈出 K 为 1 和 3 时能看到的证据，解释为什么漏检。','检索结果排序图、召回记录表'],
    'RAG 上下文与引用约束':['对比同一问题在有证据和无证据时的两次回答，逐句连回原文。','标出缺少支持的断言，改写成有引用的回答或拒答。','带段落编号的文档、回答对照课件'],
    '多 Agent 条件路由':['用一张流程图演示核验失败时任务如何回到检索节点。','给定三组状态，画出下一跳并说明停止条件。','路由图、状态卡、轨迹记录表'],
    'MCP 工具描述与参数约束':['并排展示工具定义和两份请求，逐字段解释约束。','找出错误的参数类型，预测调用结果。','工具描述、请求样例、响应对照表'],
    '列表与字典的索引规则':['用三张订单卡片，对照讲解位置索引和字段名。','判断四种取值表达式的结果，标注越界或缺失的键。','订单卡片、代码演示、判断题'],
    '大模型的幻觉与证据':['把模型摘要拆成独立断言，与来源逐项连线。','区分有直接依据的结论、推测和虚构信息。','示例摘要、原文、证据标注表']
  }
  function point(kind,name,exercise,context,scaffold){
    const skill=kind==='技能'
    const [trend,reason]=classify(name)
    const result={kind,name,trend,reason,
      teach:skill?'分步演示「'+name+'」，在关键步骤暂停，请学员预测结果。':'用'+context+'对照正反例，解释「'+name+'」的适用条件。',
      train:skill?(scaffold?'先照步骤单跟做，再撤掉提示。':'独立完成。')+exercise+'。':'围绕「'+name+'」给出两个新情境，请学员分类并解释依据。',
      material:skill?(scaffold?'操作录屏、分步任务单、练习样例':'实操任务书、独立练习样例、验收表'):'概念图、正反例对照课件、随堂判断题',
      check:skill?'提交操作记录与结果，独立复现并解释一次差异。':'能准确区分两个情境，并说出判断条件。',
      prep:skill?'先实操一遍，保存示范结果并复现一个常见错误。':'查阅最新资料，准备一个准确的正例和反例。',
      readiness:trend===1?(skill?2:1):0}
    if(!skill&&Object.hasOwn(demonstrations,name)){
      const [teach,train,material]=demonstrations[name]
      Object.assign(result,{teach,train,material,check:'不看讲义完成判断，并说明依据。'})
    }
    if(trend===1)result.prep=skill?'课前试做。'+exercise+'，保存样例和一次失败记录。':'核对「'+name+'」的最新说明，准备一个能说明边界的反例。'
    return result
  }
  function allocate(chapters,total){
    const weights=chapters.map(c=>c.weight||1), sum=weights.reduce((a,b)=>a+b,0)
    const interval=total>=chapters.length*10?5:1
    let left=Math.floor(total/interval)-chapters.length,acc=0
    if(left<0)return false
    chapters.forEach((c,i)=>{
      const before=Math.round(left*acc/sum)
      acc+=weights[i]
      c.mins=(1+Math.round(left*acc/sum)-before)*interval+(i===chapters.length-1?total%interval:0)
    })
    return true
  }
  function generate(f,diagnosis,evidence){
    const all=syllabus(f,evidence), total=minutes(f)
    const short=total<90, gaps=diagnosis.filter(d=>d.score<2)
    const foundation=gaps.some(d=>d.score===0)
    const context=+f.age<2?'校园生活案例':+f.age===3?'岗位任务':'课程项目'
    const rows=foundation?all:all.slice(1)
    const n=Math.min(rows.length,total<30?1:short?2:total<180?3:total<300?4:total<480?5:6)
    // Preserve the core application even for compressed courses.
    const target=/MCP/i.test(f.topic)?3:/重排|混合检索/.test(f.topic)?4:/评估|评测/.test(f.topic)?5:
      /Python|Java|Web/i.test(f.topic)&&/AI/i.test(f.topic)?4:/入门|基础/.test(f.topic)&&!libraries[1][0].test(f.topic)?1:3
    const sequence=n<=rows.indexOf(all[target])?rows.slice(0,n-1).concat([all[target]]):rows.slice(0,n)
    const chapters=sequence.map(([title,k,s,ex],i)=>{
      const recovery=gaps.filter(d=>d.name===k||d.name===s)
      const scaffold=+f.age<2||recovery.length>0||(+f.exp<2&&gaps.length>0)
      const knowledge=point('知识',k,ex,context,scaffold),skill=point('技能',s,ex,context,scaffold)
      if(+f.age<2)skill.train='拆成短轮次，两人轮流操作与讲解。'+skill.train
      if(i===n-1&&f.goal)skill.check+=' 对照课程目标验收。'+f.goal
      return {title,goal:ex+'。',weight:4+recovery.reduce((a,d)=>a+2-d.score,0)+(i===n-1?2:0),
        points:[knowledge,skill]}
    })
    // In short lessons include only prerequisite gaps relevant to the first steps.
    for(const gap of gaps.slice(0,short?2:gaps.length).reverse()){
      if(chapters.some(c=>c.points.some(p=>p.name===gap.name)))continue
      chapters[0].points.unshift(point(gap.kind,gap.name,gap.probe.replace(/。$/,''),context,true))
      chapters[0].weight++
    }
    allocate(chapters,total)
    return chapters
  }
  return {levels,ages,experience,minutes,parse,diagnose,generate,allocate,classify,point}
})()
