// Transparent offline suggestions. A teacher confirms both the diagnostic estimates
// and the novelty of each point. Novelty never implies the teacher is unprepared.
const OutlineEngine = (() => {
  const levels=['零基础','了解基本概念','能跟做示例','能独立完成项目']
  const ages=['小学阶段（6–12 岁）','中学阶段（13–17 岁）','青年（18–24 岁）','成人（25 岁及以上）','混合年龄']
  const experience=['未做过相关练习','做过跟随练习','独立完成过相关任务','有实际项目经验']
  const minutes=f=>Math.round(+f.duration*(+f.unit))
  // Only explicit evidence fills a field. Unknowns stay empty until the interview.
  const units={小时:60,分钟:1,课时:45,学时:45,天:360}
  const timeRE=/(\d{1,8}(?:\.\d{1,4})?|[一二三四五六七八九十两百零]{1,6})\s*个?(小时|分钟|课时|学时|天)/
  const clean=t=>(t||'').trim().replace(/^[，、,：:\s]+|[。！!，,；;\s]+$/g,'')
  function amount(s){
    if(/^\d/.test(s))return +s
    const digit=k=>'零一二三四五六七八九'.indexOf(k.replace('两','二'))
    if(s.includes('百')){
      const [a,b]=s.split('百')
      return digit(a)*100+(b?amount(b.replace(/^零/,'')):0)
    }
    const [a,b]=s.split('十')
    return b===undefined?digit(a):(a?digit(a):1)*10+(b?digit(b):0)
  }
  function duration(text){
    const explicit=text.match(/(?:总(?:学习)?时长|总计|共计|一共|总共|共|改成|改为|调整为|换成)\s*[:：为]?\s*([^，,。\n]{1,15})/)?.[1]
    const t=explicit?.match(timeRE)||text.match(timeRE)
    if(!t)return {}
    let n=amount(t[1]),unit=units[t[2]]
    if(!explicit?.match(timeRE)&&/每[周天]|每天|每[堂节次]/.test(text)){
      const span=text.match(/(\d+|[一二三四五六七八九十两]+)\s*(周|天|节|次|堂)/)
      if(!span||!text.includes('每'+span[2]))return {}
      const per=text.split('每'+span[2])[1].match(timeRE)
      if(!per)return {}
      n=amount(per[1])*amount(span[1]);unit=units[per[2]]
    }
    return n>0&&Number.isSafeInteger(Math.round(n*unit))&&Math.round(n*unit)>0?{duration:n,unit}:{}
  }
  const ageGroup=n=>n<13?0:n<18?1:n<25?2:3
  const range=/(\d{1,2})\s*(?:岁?\s*[-~～—–至到]\s*(\d{1,2}))?\s*岁/
  const people=/(?:转岗(?:中|培训)?的?|在职|在校|应届|计算机(?:专业)?|非计算机(?:专业)?|软件(?:工程|技术)(?:专业)?|[中高]职|高校|大专|本科|高职院校|企业|一线|刚入职的?|新入职的?)*(?:大[一二三四](?:的)?(?:学生|新生|同学|学员|本科生)?|大学生|大学新生|在校生|毕业生|小学生|中学生|初中生|高中生|研究生|本科生|职校生|专科生|中职生|高职生|学生|新生|在职人员|新员工|员工|工程师|开发者|程序员|教师|老师|销售人员|产品经理|职场新人|职场人士|初学者|宝妈|小白)/
  function age(text){
    const a=text.match(range)
    if(a&&+a[1]>0)return a[2]&&ageGroup(+a[1])!==ageGroup(+a[2])?4:ageGroup(+a[1])
    if(/混合年龄|年龄混合|各年龄|年龄不限|全年龄|年龄跨度|不同年龄|不分年龄/.test(text))return 4
    if(/小学[生一二三四五六年]|小学生/.test(text))return 0
    if(/中学生|中学阶段|高中生|初中生/.test(text))return 1
    if(/青年学员|^青年$/.test(text))return 2
    if(/成人|成年人/.test(text))return 3
  }
  function background(text){
    const f={}
    if(/零基础|0基础|无基础|没(?:有)?(?:任何)?(?:相关|编程)?基础|小白|从零(?:学|开始|起步)|完全没接触|没学过|未接触过|从未学过/.test(text))f.level=0
    else if(/熟练|精通|能独立(?:完成|开发|搭建|编写)|独立(?:开发|完成)过/.test(text))f.level=3
    else if(/能跟|会(?:用|写|编程|做)|能写|写过|能用|跟着做过|会\s*[a-z]|掌握了/i.test(text))f.level=2
    else if(/(?:有|具备|懂|学过|了解|知道|接触过|学了|熟悉|学完了|上过).{0,12}(?:基础|语法|概念)|学过|了解|接触过|熟悉|入门水平|略懂|有基础|基础一般|刚入门/.test(text))f.level=1
    if(/没(?:有)?(?:做|写|练|实操|接触|参与|参加|开发)过|未(?:做|实操|参与|练习)过|没有.{0,6}(?:经验|经历)|没.{0,5}(?:经验|经历)|从未(?:练习|实践)|只学过理论|没实践|从未动手/.test(text))f.exp=0
    else if(/跟(?:着|随|做)|照着|仿写|练习过|做过.{0,3}练习/.test(text))f.exp=1
    else if(/项目经验|实战经验|工作经验|做过.{0,8}项目|参与过|上线过|实习过|开发过.{0,8}系统/.test(text))f.exp=3
    else if(/独立(?:做|完成|写|开发|搭建)过|做过|写过|搭过|开发过/.test(text))f.exp=2
    return f
  }
  const labels=/(?:^|[\s，,；;。])(?:课程名称|课程主题|课名|主题|topic|学生|学员(?:画像|群体)?|授课对象|对象|受众|students?|audience|教学目标|课程目标|学习目标|目标|goals?|年龄段?|(?:知识|相关知识)?基础|相关实践经历|实践经历|经验|总学习时长|总时长|时长)\s*[:：]/gi
  function labeled(text){
    const list=Array.from(text.matchAll(labels)),result={}
    list.forEach((m,i)=>{
      const k=clean(m[0]).toLowerCase(),v=clean(text.slice(m.index+m[0].length,list[i+1]?.index))
      if(!v)return
      if(/topic|主题|名称|课名/.test(k))result.topic=v
      else if(/goal|目标/.test(k))result.goal=v
      else if(/学生|学员|对象|受众|student|audience/.test(k))result.audience=v
      else if(!/时长|年龄/.test(k))result.detail=[result.detail,v].filter(Boolean).join('，')
    })
    return result
  }
  const creation=/^(?:请帮我|请|帮我|麻烦|我想要?|我打算|我们想|我要|我需要|想要?|需要|给我|重新|来|一起|先|一份|一门|一套|一节|一个|一堂|完整的?|课程主题(?:是|为)|主题(?:是|为)|关于|研发|开发|制作|做个?|生成(?!式)|规划|开设|开一门|上一门|设计|创建|打造|准备|编写|写|的|讲授?|从零开始|从零|没有大纲|\s)+/
  const generic=/^(?:[一这那]?[套个节门份堂]?(?:完整的?)?(?:课程|课|课程规划|培训课程|大纲|课程大纲|课程目录|培训|课程设计|课程方案|系列课|教案|教学材料|新课)|从零基础开始|没有大纲|还没大纲|未定|还没想好)$/
  function topicOf(text,student){
    const quoted=text.match(/[《「“]([^》」”\n]+)[》」”]/)?.[1]
    if(quoted&&!generic.test(quoted))return quoted.trim()
    for(let part of text.split(/[，,。；;\n]/)){
      part=clean(part)
      if(!part||/^(?:学员|受众|学生|年龄|希望|目标|已有|(?:我)?(?:还)?没(?:有)?(?:课程)?大纲|最后|要求|共计|总共|每周|没做过|学过|实践经历|学完|结课|独立完成|让学生|让学员)/.test(part))continue
      if(student&&part.includes(student))part=part.replace(student,'')
      const v=part.replace(/(?:为期|总共|时长|共)?\s*(?:\d+(?:\.\d+)?|[一二三四五六七八九十两百]+)\s*(?:个)?(?:课时|小时|分钟|天|学时|周)(?:的)?/g,'')
        .replace(range,'').replace(/(?:面向|针对|给(?!我)|为|适合)(?:完全)?(?:零基础|无基础|有.{0,9}基础)?的?(?:学员|学生|同学|人群)?的?/,'')
        .replace(creation,'').replace(/^(?:开|为|安排|一门|一个|的|个|一套|零基础的|从零开始的)+/,'')
        .replace(/\s*(?:的)?(?:培训课程?|课程规划|课程大纲|课程目录|课程设计|课程|大纲|系列课|课)(?:吧|。)?$/,'').trim()
      if(!v||generic.test(v)||/^(?:从零基础|完全零基础|零基础|有.{0,10}基础|未做过.*|大[一二三四])$/.test(v))continue
      return v
    }
    return ''
  }
  const aim=/(?:学完(?:本课|课程|这门课)?(?:以?后)?|结课(?:后)?|毕业后|最终|希望(?:学生|学员|大家|他们)|让(?:学生|学员|大家|他们)|(?:课程|教学|学习)?目标(?:是|为|改成|改为|换成|调整为|[:：]))[，,：:\s]*(?:学员|学生|大家|他们)?(?:能够|可以|能)?\s*(.+)/i
  function goalOf(text){
    const m=text.match(aim)||text.match(/(?:^|[。；，,、\s])((?:能(?:够)?独立|独立(?:开发|完成|搭建|部署|上线|交付)|完成\s*[^，。；\n]{1,65}项目|掌握从|能够(?:开发|完成|使用|搭建|部署)).*)/i)
    if(m&&!/^(?:独立完成|独立开发)过/.test(m[1])){
      return clean(m[1].split(/[。；\n]|[，,]\s*(?=课程名称|面向|受众|学员|学生|对象|年龄|时长|总共|一共|共\s*\d|每周|总课时|基础|有基础|零基础|已学|做过|没做过|学过|之前|(?:计划|改成|改为|预计)?\s*\d+\s*(?:小时|分钟|课时|天|岁))/)[0])
    }
    const end=text.match(/从(?:零基础|入门|零)到(独立[^》」”，,。；\n]+)/)?.[1]
    if(end)return clean(end.replace(/的?课程?$/,''))
    return ''
  }
  function extract(raw,key='',previous={}){
    const text=clean(raw).replace(/(?:不是|不再是)[^，,。\n]{1,36}[，,]?\s*而?是/,'').replace(/\r/g,'')
    const f=duration(text),named=labeled(text)
    const student=named.audience||text.match(/(?:面向|针对|适合|授课对象(?:是|为)|学员(?:群体)?(?:是|为|改成|换成|改为)|受众(?:是|为)|给|为)\s*([^，,。；\n]{1,34}?(?:大学生|新生|初学者|开发者|学生|小白|学员|员工|工程师|老师|教师|人员|销售|程序员|同学|孩子|家长|[初高中小大]学生?|大[一二三四]))(?=的|[，。；,\s]|$|设计|做|规划|研发|开|生成|准备|讲)/)?.[1]||text.match(people)?.[0]
    if(student&&(!key||key==='audience'||!previous.audience||/面向|对象|针对|学员是|学员改|群体|换成|改为|改成|受众/.test(text))){
      const name=clean(student.replace(range,'').trim().replace(/^(?:年龄在|的|完全零基础的?|零基础的?|无基础的?|有.{1,12}基础的?|会\s*[a-z]+的)+/i,''))
      if(name&&!/^(?:学员|学生|同学)$/.test(name))f.audience=name
    }
    const goal=named.goal||goalOf(text)||(key==='goal'?text.match(/^(?:希望|可以|能|用|掌握|搭建|制作|实现|开发|完成|交付|理解|学会|独立|部署|写[出一])[^，,。\n]*/)?.[0]:'')
    if(goal)f.goal=goal
    const rename=text.match(/(?:课程名称|课程主题|课名|主题|课程名)(?:改为|改成|是|叫|换成|为|调整为)\s*([^，。；,\n]+)/)?.[1]
    if(!key||named.topic||rename)f.topic=named.topic||(rename?rename.replace(/[《》]/g,''):topicOf(text,student))
    const a=age(text)
    if(a!=null)f.age=a
    // Never use a future outcome like "学完能独立开发" as evidence of prior experience.
    const past=text.replace(goal||'\0','').split(/[，。；,\n]/).filter(x=>!/(?:目标|学完|结课|最终|希望|想要|课程规划|让学员|让学生|能够独立)/.test(x)||/零基础/.test(x))
    const facts=past.map(x=>x.replace(/从零基础到.*/,'零基础')).join('，')
    Object.assign(f,background(facts))
    const detail=named.detail||past.filter(x=>/学过|做过|写过|接触过|会写|会用|跟着|会\s*[a-z]|开发过|有.{0,10}(?:经验|基础)|没做过/i.test(x)&&!/(?:规划|设计|生成|制作|课程|面向|研发)/.test(x)).join('，')
    if(detail){
      const append=previous.detail&&!previous.detail.includes(detail)&&!/(?:改成|改为|换成|其实|更正)/.test(raw)
      f.detail=append?previous.detail+'，'+clean(detail):clean(detail)
    }
    const reply=clean(text.replace(/^(?:改为|改成|换成|改一下|调整为|是|大概|就选|课程叫|就叫|叫)\s*/,''))
    if(key==='exp'&&/^(?:没有|没做过|没经验|无|没|从来没有)$/.test(text))f.exp=0
    if(key&&!/^(?:不知道|还没想好|不确定|暂时不确定|暂不确定|不清楚|没想好|随便|好的?|可以|是的?|谢谢|跳过|没有|不对|不|嗯|对|你推荐|你建议.*)$|[?？]$/.test(reply)){
      if(key==='topic'&&!f.topic)f.topic=topicOf(reply,student)
      if(!Object.keys(f).length&&['audience','goal','detail'].includes(key))f[key]=reply
      if(key==='age'&&/^\d{1,2}$/.test(text)&&+text>0)f.age=ageGroup(+text)
    }
    for(const k of ['topic','goal','detail','audience']){
      if(f[k]!=null)f[k]=clean(f[k]).slice(0,k==='topic'?120:k==='audience'?320:800)
    }
    return f
  }
  function parse(text){
    return {topic:'',goal:'',audience:'',age:'',level:'',exp:'',detail:'',duration:'',unit:60,...extract(text)}
  }
  function aiUse(text){
    const assist=/AI\s*(?:辅助|协助|编程助手|代码助手)|辅助(?:开发|编程)|Copilot|Cursor/i.test(text)
    const integrate=/(?:接入|集成|落地|嵌入|调用|加入|添加).{0,10}(?:AI|大模型)|智能客服|AI\s*(?:功能|模块|能力落地)/i.test(text)
    return assist&&integrate?'both':assist?'assist':integrate?'integrate':''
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
      const usage=aiUse(t+' '+f.goal)
      const assistant=['AI 辅助编程','AI 生成代码的边界','用 AI 辅助开发接口并补充测试','用正常和异常输入验证生成的代码，修复一处错误']
      const integration=['接入 AI 功能','大模型结构化输出','调用大模型生成结构化结果','对同一份输入比较自由输出与指定字段输出']
      rows[4]=usage==='assist'||usage==='both'?assistant:integration
      if(usage==='both')rows[5]=integration
      else if(usage!=='assist')rows[5]=['任务验收','生成式 AI 的事实核验','核对大模型输出与原始记录','逐字段标出缺失和虚构的内容并修正']
    }
    return rows
  }
  const difficulties=['较低','适中','较高']
  const targets={知识:['能识别','能解释','能应用'],技能:['按步骤完成','独立完成','迁移应用']}
  // Pick the same pairs for planning and for the outline, including short lessons.
  function planRows(f,evidence){
    const rows=syllabus(f,evidence), t=minutes(f)
    const n=t<30?1:t<90?2:t<180?3:t<300?4:t<480?5:6
    const core=/MCP/i.test(f.topic)?3:/重排|混合检索/.test(f.topic)?4:/评估|评测/.test(f.topic)?5:
      /Python|Java|Web/i.test(f.topic)&&/AI/i.test(f.topic)?4:/入门|基础/.test(f.topic)&&!libraries[1][0].test(f.topic)?1:3
    return core<n?rows.slice(0,n):[...rows.slice(0,n-1),rows[core]]
  }
  function assessment(d,f){
    const skill=d.kind==='技能', basic=/HTTP 方法|变量与数据类型|关键词与相关性|输入与返回值|核心概念|发送查询请求|读取并转换|从原文中定位/.test(d.name)
    const complex=/重排|事务|条件路由|一致性|结构化|异常|集成|评估|验收|回归|恢复|轨迹|复盘|提示词模板|修正|核验|生成代码|接入|搭建|清洗|自动化|多 Agent/.test(d.name)
    const extended=/独立|上线|实战|开发|交付|排错|实操|项目|应用|部署|解决/.test(f.goal)
    const intro=/导学|初识|体验|概览|了解/.test(f.goal)&&!extended
    const target=intro?0:extended&&!basic&&(!skill||complex)?2:1
    const demand=d.target??target
    const effort=(complex?2:basic?0:1)+(skill?1:0)+demand-d.score
    const difficulty=effort>=4?2:effort>=2?1:0
    const reason=complex?'涉及多个条件或结果核验':basic?'属于入门概念或单步操作':skill?'需要把多个操作连起来':'需要辨别概念的适用条件'
    const goal=intro?'课程以初步认识为主':extended?'课程目标包含实际应用':'课程以理解和基本操作为主'
    return {difficulty,target,reason,goal}
  }
  function analyze(d,f){
    if(!d.manual?.score)d.score=d.survey?.score??d.profileScore
    if(!d.manual?.target)delete d.target
    const a=assessment(d,f)
    if(!d.manual?.target)d.target=a.target
    if(!d.manual?.difficulty)d.difficulty=a.difficulty
    return d
  }
  function diagnose(f,evidence,previous=[]){
    const known=+f.level, done=+f.exp
    function estimate(name,base){
      const keywords=name.split(/与|和|的|并/).filter(x=>x.length>=2)
      for(const part of f.detail.split(/[，。；,\n]/)){
        if(!keywords.some(x=>part.includes(x)))continue
        if(/不会|未学|没做过|未接触|不懂|零基础|没接触|不熟|未掌握/.test(part))return 0
        if(/熟练|独立完成|掌握|精通/.test(part))return 2
        if(/学过|了解|跟做/.test(part))return 1
      }
      return Math.min(2,Math.max(0,base))
    }
    return planRows(f,evidence).flatMap(([,k,s,exercise],i)=>{
      const row=(kind,name,probe,base)=>{
        const old=previous.find(p=>p.kind===kind&&p.name===name)
        const d={...old,kind,name,probe,profileScore:estimate(name,base-Math.min(i,2))}
        // Before v1.7 there was no record of manual vs inferred scores.
        if(old&&old.profileScore==null)d.manual={score:true}
        return analyze(d,f)
      }
      return [row('知识',k,'举例解释「'+k+'」，再说明一个不适用的情境。',known),
        row('技能',s,exercise.replace(/。$/,'')+'。',done)]
    })
  }
  const application={
    '路由与参数绑定':'给出两条相似的 URL，判断各自命中的路由和参数值。',
    '字段类型与约束':'找出会被接口拒绝的字段，并说明违反了哪条约束。',
    '事务的一致性':'根据一次写入失败的记录，判断哪些操作应该回滚。',
    'AI 生成代码的边界':'指出生成代码中需要人工验证的假设，并说明验证方法。',
    '大模型结构化输出':'对照约定的字段和类型，判断一份模型输出能否直接入库。',
    '生成式 AI 的事实核验':'对照原始记录，指出回答中缺乏依据的断言。',
    '切片边界与向量表示':'判断哪种切片能保留问题所需的完整证据，并说明原因。',
    'Top K 与召回率':'结合召回列表，解释为什么增大 K 能找到遗漏的证据。'
  }
  function criterion(d){
    if(d.kind==='技能'){
      const task=d.probe||'完成「'+d.name+'」并核对结果。'
      return ['对照步骤单操作，','不看提示，','换一组条件，独立完成并说明调整依据。'][d.target]+task
    }
    if(d.name==='HTTP 方法与状态码')return ['从请求记录中指出请求方法和响应状态码。','说明查询订单时，200 和 404 分别代表什么。','根据请求记录判断查询失败的原因，并解释依据。'][d.target]
    if(d.target===2&&Object.hasOwn(application,d.name))return application[d.name]
    return ['从示例中认出「'+d.name+'」，指出关键特征。','用自己的话解释「'+d.name+'」，并举一个反例。','在新案例中应用「'+d.name+'」作出判断，并说明依据。'][d.target]
  }
  const requirement=p=>p.target==null?'':'难度'+difficulties[p.difficulty]+' · 结课时'+targets[p.kind][p.target]
  function classify(name){
    if(/MCP|大模型|生成式|提示词|少样本|智能体|多\s*Agent|LangGraph|\bRAG\b|重排|混合检索|共享状态与消息|AI\s*(?:生成代码|辅助开发)|加入正反例并检查输出/i.test(name))
      return [1,'涉及模型或智能体工具链，接口和实践仍在变化，请对照实际版本核实。']
    if(/HTTP|函数|列表|参数|变量|索引|字段|语法|关键词|定位证据|向量检索|切片边界|向量表示|事务|CSV|订单|统计|状态码|Top K|数据类型|路由|接口契约|发送查询请求|请求校验/i.test(name))
      return [0,'属于通用基础或常用操作。']
    return [2,'未识别出明确的技术更新，可按自己的熟悉程度安排备课。']
  }
  const demonstrations={
    'HTTP 方法与状态码':['并排展示两条 GET 请求，分别返回 200 和 404。请学员指出方法、资源路径与响应状态码。','给出两份查询记录，让学员判断哪次找到了订单，说明证据在哪里。','请求与响应对照图、两份订单查询记录'],
    '路由与参数绑定':['把 /orders/42 和 /orders/91 对照到同一条路由，标出固定路径和变化的参数。','给出三条路径，先写下订单编号，再运行接口核对。','路由对照图、路径样例、接口运行记录'],
    '切片边界与向量表示':['把一条跨段的退款规则用两种方式切片，标出条件和结论是否同时保留。','从两组切片中选出能完整回答问题的一组，说明原因。','原文、切片对照图、检索问题卡'],
    'Top K 与召回率':['把正确段落排在第 3 位，逐步展开检索列表。','分别圈出 K 为 1 和 3 时能看到的证据，解释为什么漏检。','检索结果排序图、召回记录表'],
    'RAG 上下文与引用约束':['对比同一问题在有证据和无证据时的两次回答，逐句连回原文。','标出缺少支持的断言，改写成有引用的回答或拒答。','带段落编号的文档、回答对照课件'],
    '多 Agent 条件路由':['用一张流程图演示核验失败时任务如何回到检索节点。','给定三组状态，画出下一跳并说明停止条件。','路由图、状态卡、轨迹记录表'],
    'MCP 工具描述与参数约束':['并排展示工具定义和两份请求，逐字段解释约束。','找出错误的参数类型，预测调用结果。','工具描述、请求样例、响应对照表'],
    '列表与字典的索引规则':['用三张订单卡片，对照讲解位置索引和字段名。','判断四种取值表达式的结果，标注越界或缺失的键。','订单卡片、代码演示、判断题'],
    '大模型的幻觉与证据':['把模型摘要拆成独立断言，与来源逐项连线。','区分有直接依据的结论、推测和虚构信息。','示例摘要、原文、证据标注表']
  }
  function point(kind,name,exercise,context,scaffold,plan={}){
    const {score=1,difficulty=1,target=1}=plan
    const skill=kind==='技能'
    const [trend,reason]=classify(name)
    const result={kind,name,trend,reason,score,difficulty,target,probe:plan.probe||exercise.replace(/。$/,'')+'。',
      teach:skill?'分步演示「'+name+'」，在关键步骤暂停，请学员预测结果。':'用'+context+'对照正反例，解释「'+name+'」的适用条件。',
      train:skill?(scaffold?'先照步骤单跟做，再撤掉提示。':'独立完成。')+exercise+'。':'围绕「'+name+'」给出两个新情境，请学员分类并解释依据。',
      material:skill?(scaffold?'操作录屏、分步任务单、练习样例':'实操任务书、独立练习样例、验收表'):'概念图、正反例对照课件、随堂判断题',
      prep:skill?'先实操一遍，保存示范结果并复现一个常见错误。':'查阅最新资料，准备一个准确的正例和反例。',
      readiness:trend===1?(skill?2:1):0}
    if(!skill&&Object.hasOwn(demonstrations,name)){
      const [teach,train,material]=demonstrations[name]
      Object.assign(result,{teach,train,material})
    }
    if(skill&&name==='发送查询请求'){
      result.teach='在本地模拟环境演示一次订单查询，标出请求方法、订单编号和响应内容。'
      result.train=(scaffold?'先跟做一次，再自行替换编号。':'')+'查询存在和不存在的订单各一次，记录两次请求的状态码和返回内容。'
      result.material='本地模拟接口、示例订单、请求与响应记录表'
    }
    if(target===0)result.train=skill?'保留分步提示，逐步核对结果。'+result.probe:'对照概念图，从一组正反例中找出符合条件的例子。'
    if(target===2)result.train+=skill?'更换情境后再试一次，说明需要调整的地方。':'对照实际案例说明判断依据。'
    if(difficulty===2)result.teach+='先拆解易错步骤，再用反例检查理解。'
    result.check=criterion(result)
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
  function weigh(chapters){
    chapters.forEach((c,i)=>{
      c.weight=2+(i===chapters.length-1?2:0)+c.points.reduce((n,p)=>
        n+1+(2-(p.score??1))+(p.difficulty??1)+(p.target??1),0)
    })
  }
  function plannedPoint(d,f){
    const context=+f.age<2?'校园生活案例':+f.age===3?'岗位任务':'课程项目'
    const p=point(d.kind,d.name,(d.probe||'').replace(/。$/,''),context,+f.age<2||d.score<2,d)
    if(+f.age<2&&p.kind==='技能')p.train='拆成短轮次，两人轮流操作与讲解。'+p.train
    return p
  }
  // Only replace method text still equal to the automatically suggested text.
  function updatePoint(p,d,f){
    const before=p.target!=null?plannedPoint(p,f):null
    Object.assign(p,{score:d.score,difficulty:d.difficulty,target:d.target,probe:d.probe})
    if(before){
      const after=plannedPoint(p,f)
      for(const key of ['teach','train','material','check'])if(p[key]===before[key])p[key]=after[key]
    }
    return p
  }
  function generate(f,diagnosis,evidence,withMethods=true){
    const rows=planRows(f,evidence), total=minutes(f)
    const defaults=diagnose(f,evidence)
    const chapters=rows.map(([title,k,s,ex],i)=>{
      const points=[k,s].map((name,j)=>{
        const base=defaults[i*2+j]
        const d=diagnosis.find(x=>x.kind===base.kind&&x.name===name)??base
        return withMethods?plannedPoint({...base,...d},f):
          {kind:d.kind,name,score:d.score,difficulty:d.difficulty,target:d.target,probe:d.probe}
      })
      return {title,goal:ex+'。',points}
    })
    // Familiar introductory material becomes a quick review, never discard a point.
    if(chapters.length>1&&chapters[0].points.every(p=>p.score===2)){
      const review=chapters.shift()
      chapters[0].points.unshift(...review.points)
    }
    weigh(chapters)
    allocate(chapters,total)
    return chapters
  }
  return {levels,ages,experience,minutes,parse,extract,aiUse,diagnose,generate,allocate,classify,point,
    targets,difficulties,assessment,analyze,criterion,requirement,weigh,updatePoint,plannedPoint}
})()
