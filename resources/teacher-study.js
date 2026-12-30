// Offline micro-lessons. Rules check only the stated examples, never execute user input.
const TeacherStudy=(()=>{
  const sources={
    json:['JSON Schema · 对象与必填字段','https://json-schema.org/understanding-json-schema/reference/object'],
    schema:['LangChain · 结构化输出','https://docs.langchain.com/oss/python/langchain/structured-output'],
    graph:['LangGraph · 状态、节点与边','https://docs.langchain.com/oss/python/langgraph/graph-api'],
    mcp:['MCP · 工具定义（2025-06-18 版）','https://modelcontextprotocol.io/specification/2025-06-18/server/tools'],
    fact:['Ragas · 如何逐条核对回答依据','https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/'],
    rag:['LangChain · 检索与生成','https://docs.langchain.com/oss/python/langchain/retrieval'],
    code:['GitHub · AI 代码审查的局限','https://docs.github.com/en/copilot/responsible-use/code-review'],
    prompt:['Google AI · 提示设计与示例','https://ai.google.dev/gemini-api/docs/prompting-strategies'],
    rank:['Elastic · 搜索结果排序','https://www.elastic.co/docs/solutions/search/ranking']
  }
  const packs=new Map()
  function add(names,source,focus,lesson,example,task,starter,answer,success,test,practice){
    for(const name of names.split('|'))packs.set(name,{source:sources[source],focus,lesson,example,task,starter,answer,success,test,practice})
  }
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
  const keys=(x,list)=>object(x)&&Object.keys(x).length===list.length&&list.every(k=>Object.hasOwn(x,k))
  const order='{"order_id":"A17","quantity":2}'
  add('大模型结构化输出','json','能辨别格式错误、字段类型错误和事实错误。',
    '先看能否解析为 JSON，再看字段是否符合约定，最后逐项对照原始订单。通过结构校验的记录，仍可能写错数量。',
    '原文写了 2 件。返回 "2" 是字符串，不符合整数约定。返回 3 虽是整数，却与原文不符。只有 2 同时满足两个条件。',
    '订单 A17 购买了 2 件商品。只保留 order_id 和 quantity 两个字段，修正下面的结果，让编号和数量都能直接入库。',
    '{"order_id":"A17","quantity":"3"}',order,'编号、类型和数量都正确。试把 2 改成 3，看看为何结构合规也会出错。',
    x=>!keys(x,['order_id','quantity'])?'请仅保留 order_id 和 quantity。':x.order_id!=='A17'?'请对照原始订单编号。':
      !Number.isInteger(x.quantity)?'数量应为整数。去掉数量外的引号，再对照原文。':x.quantity!==2?'类型正确，但原文是 2 件。':'',
    '换一张缺少数量的订单，请学员说明为什么不能凭空补成 1。')
  add('调用大模型生成结构化结果','schema','配置字段约束，并用缺项和类型错误的样例验证输出。',
    '先定义每个字段的类型，再列出必填字段。仅写 properties 不会自动要求字段出现。将规则交给支持结构化输出的工具后，仍要对照原文验收。',
    '给模型的原文为「订单 A17，购买 2 件」。期望结果为 '+order+'。漏掉数量、把数量写成字符串或多写地址都应被拦下。',
    '修改这份 JSON Schema。编号必须为字符串，数量必须为整数，两项都必填，禁止额外字段。用 4 份模拟回复试跑。',
    '{\n  "type":"object",\n  "properties":{\n    "order_id":{"type":"string"},\n    "quantity":{"type":"string"}\n  },\n  "required":["order_id"],\n  "additionalProperties":true\n}',
    '{"type":"object","properties":{"order_id":{"type":"string"},"quantity":{"type":"integer"}},"required":["order_id","quantity"],"additionalProperties":false}',
    '4 份模拟回复符合预期。通过 '+order+'，拦截了数量缺失、类型错误和多余字段。',schemaTrial,
    '接入课程所用模型时，给它同一张订单，分别尝试自由输出和指定字段输出。记录不合规的回复，演示如何停止入库并重试。')
  function schemaTrial(s){
    const p=s?.properties
    if(!keys(s,['type','properties','required','additionalProperties'])||s.type!=='object'||!keys(p,['order_id','quantity']))return '请保留模板里的 4 个规则项，定义包含订单编号与数量的 object。'
    if(!keys(p.order_id,['type'])||p.order_id.type!=='string')return '订单编号 A17 必须按 string 接收。'
    if(!keys(p.quantity,['type'])||!['integer','string','number'].includes(p.quantity.type))return '检查 quantity 的 type，整数写作 integer。'
    if(!Array.isArray(s.required)||new Set(s.required).size!==s.required.length||!s.required.every(k=>Object.hasOwn(p,k)))return 'required 应是无重复的字段名数组。'
    if(typeof s.additionalProperties!=='boolean')return 'additionalProperties 应填 true 或 false。'
    const accepts=x=>s.required.every(k=>Object.hasOwn(x,k))&&Object.entries(x).every(([k,v])=>
      !Object.hasOwn(p,k)?s.additionalProperties:p[k].type==='integer'?Number.isInteger(v):typeof v===p[k].type)
    const ok=JSON.parse(order)
    if(!accepts(ok))return '正确样例也被拒绝了。请让 quantity 接收整数 2。'
    if(accepts({order_id:'A17'}))return '漏掉数量仍能通过。把 quantity 加入 required。'
    if(accepts({...ok,quantity:1.5}))return '小数 1.5 被放行了。件数只能用 integer。'
    if(accepts({...ok,address:'未知'}))return '多余的 address 被放行了。请关闭 additionalProperties。'
    return !s.required.includes('order_id')?'还要把 order_id 设为必填。':''
  }
  add('生成式 AI 的事实核验|大模型的幻觉与证据','fact','区分有证据、与原文矛盾和原文未提及的说法。',
    '把回答拆成能逐条验证的陈述。为每条找原文支持。与原文矛盾的要纠正，没有依据的保留为未知。忠于材料也不保证材料本身真实。',
    '记录只有「A17 已发货」。说「A17 已发货」有据，说「尚未发货」矛盾，说「明天送达」则缺少证据。',
    '原文为「B08 已付款，共 3 件」。摘要依次声称 ① 已付款 ② 共 2 件 ③ 明天到货。把三个编号填入对应数组，各用一次。',
    '{"有据":[1,2,3],"矛盾":[],"缺证":[]}', '{"有据":[1],"矛盾":[2],"缺证":[3]}','有据的只有 1 条。改成「B08 已付款，共 3 件，到货时间未知」。',
    x=>!keys(x,['有据','矛盾','缺证'])||!Object.values(x).every(a=>Array.isArray(a)&&a.length===1)?'三类各有一条，请填入三个编号。':
      x.矛盾[0]!==2?'对照件数，看看哪条和记录冲突。':x.缺证[0]!==3||x.有据[0]!==1?'到货时间没有记录，不等于已知到货时间错误。':'',
    '拿课程中的一段模型回答，拆成五条断言，逐条附原文。计算有依据的断言占比，说明哪些信息仍需外部核实。')
  add('核对大模型输出与原始记录|对照材料核验大模型回答','fact','逐字段纠正模型填错或自行补出的订单信息。',
    '先固定原始记录，再把模型结果逐字段与它关联，尤其要区分明确为零和从未记录。这里约定缺失信息用 null 表示。',
    '原始记录「实付 0 元，未登记配送时间」对应 {"paid":0,"delivery":null}。猜一个日期会给下游带来错误承诺。',
    '原始记录为「A17，实付 89 元，数量 2，未登记配送时间」。保持字段不变，修正金额和缺乏依据的配送时间。',
    '{"id":"A17","paid":98,"quantity":2,"delivery":"次日"}','{"id":"A17","paid":89,"quantity":2,"delivery":null}',
    '四个字段都与记录一致。保留了原始编号和数量，纠正了金额，移除了虚构的配送承诺。',
    x=>!keys(x,['id','paid','quantity','delivery'])||x.id!=='A17'||x.quantity!==2?'保留四个字段，核对编号与数量。':x.paid!==89?'原单实付 89 元，请用数字填写。':x.delivery!==null?'没有配送时间，按约定写 null，不要加引号。':'',
    '准备一份漏字段和一份多写字段的模型输出，展示原文、错误值和修正值，解释哪些情况需要人工追问。')

  add('RAG 上下文与引用约束','rag','构造有答案和缺证据的两组问答，核对引用。',
    '检索返回了内容，不代表它回答了问题。先找到支持结论的句子，再生成回答。证据不足时保留空值供转人工。',
    '段落 A 只说「支持开票」，可以回答能否开票，不能据此推断开票时长。回归测试要同时保留命中与拒答样例。',
    '段落 A 写「可退货」，B 写「签收后 7 天内可退货」。为退货期限填写天数和来源编号，运费未说明则填 null。',
    '{"days":30,"source":"A","fee":0}','{"days":7,"source":"B","fee":null}','第一条正确引用了 B，第二条没有臆测运费。',
    x=>!keys(x,['days','source','fee'])||x.days!==7||x.source!=='B'?'找到明确写出 7 天的段落。':x.fee!==null?'运费未说明，不能推断免费。':'',
    '删掉段落 B 再问同一个问题，演示检索缺失时如何避免给出具体天数。')
  add('接入重排并比较证据排名','rank','用相关性证据验证排序是否改善了检索结果。',
    '召回先决定有哪些候选，重排再决定谁排前面。重排无法找回不在候选中的内容。可以比较正确证据在前后两次排名中的位置。',
    '问题是退货期限，原顺序为运费、发票、退货期限。即使都出现了「退货」，能回答期限的段落也应排在前面。',
    '把候选编号按重排分从高到低排成数组。A 运费 0.18，B 发票 0.07，C 退货期限 0.93。保留全部候选。',
    '["A","B","C"]','["C","A","B"]','证据 C 从第 3 位升至第 1 位。这条测试的 Top 1 从未命中变成命中。',
    x=>JSON.stringify(x)!=='["C","A","B"]'?'先找最高分，再保留两个低分候选的相对顺序。':'',
    '用同义词改写问题，再做一次排序。若正确段落不在候选中，先查召回。')
  add('定义 LangGraph 状态与更新节点','graph','演示状态覆盖与消息累积的区别。',
    '节点返回部分更新，状态字段的合并规则决定旧值如何保留。本例让轮次直接覆盖，消息列表按顺序追加。',
    '旧消息为 ["提问"]，节点只返回新增消息 ["检索"]，合并后得到 ["提问","检索"]。重复返回历史消息会导致重复追加。',
    '当前轮次 1，已有消息「提问」「检索」。写出下一节点应返回的更新，让最终轮次为 2，并追加「核验」。只提交增量。',
    '{"round":1,"messages":["提问","检索","核验"]}','{"round":2,"messages":["核验"]}','合并后为第 2 轮，消息依次为提问、检索、核验。',
    x=>!keys(x,['round','messages'])||x.round!==2?'将 round 更新为 2。':JSON.stringify(x.messages)!=='["核验"]'?'消息字段是追加规则，仅返回新增消息。':'',
    '修改合并方式为覆盖，再预测同一份更新将丢失哪些历史消息。')
  add('多 Agent 条件路由','graph','检查重试分支、退出条件与实际执行路径。',
    '给每个分支定义触发条件。检查轨迹时不仅看最后的答案，还要核对是否跳过核验、重复执行或无限重试。',
    '一次核验通过的轨迹为 ["检索","核验","结束"]。核验失败允许再检索一次，第二次仍失败则转人工。',
    '两次核验都失败。补全执行轨迹，最后一个节点写「转人工」。',
    '["检索","核验","结束"]','["检索","核验","检索","核验","转人工"]','重试一次后转人工，没有继续循环。',
    x=>JSON.stringify(x)!=='["检索","核验","检索","核验","转人工"]'?'每次检索后都要核验。第一次失败重试，第二次失败转人工。':'',
    '分别演示一次成功、重试成功和转人工三条轨迹，比较调用次数。')
  add('接入 MCP 查询工具','mcp','核对工具名称、调用参数和缺参时的处理。',
    '工具描述告诉模型什么时候使用，输入规则约束参数。调用前应检查实际传参。下面仅练习调用参数部分，不连接工具服务器。',
    '工具 get_order 要求 order_id 为字符串，且不接收其他字段。合法的 arguments 为 {"order_id":"A17"}。',
    '查询订单 008。修正调用参数，保留编号的前导零并移除多余参数。',
    '{"name":"get_order","arguments":{"order_id":8,"debug":true}}','{"name":"get_order","arguments":{"order_id":"008"}}','工具名和参数都符合调用约定，前导零已保留。',
    x=>!keys(x,['name','arguments'])||x.name!=='get_order'?'只提交 name 和 arguments，工具名为 get_order。':!keys(x.arguments,['order_id'])?'arguments 只允许 order_id。':x.arguments.order_id!=='008'?'使用字符串 "008" 保留编号。':'',
    '对照课程实际工具的输入定义，试做一次缺参数的调用，讲清如何向用户补问。')
  add('少样本提示与格式约束','prompt','为可复用的提示词准备格式一致的输入输出示例。',
    '把任务、输出规则和样例分开写。每个示例演示一个判断边界，保持字段名一致，最后用从未展示过的样例检验。',
    '任务为识别退款请求。正例「我要退钱」输出 {"refund":true}。负例「查询物流」输出 {"refund":false}。',
    '给提示词补上两个示例的预期输出。输入依次为「请退还费用」「查一下包裹」。字段名统一用 refund，值用布尔类型。',
    '[{"refund":"是"},{"label":"否"}]','[{"refund":true},{"refund":false}]','正反例的字段与类型一致，可留出「退款到哪一步了」检验边界。',
    x=>!Array.isArray(x)||x.length!==2||!x.every(v=>keys(v,['refund']))?'每个示例都只用 refund 字段。':x[0].refund!==true||x[1].refund!==false?'布尔值使用不带引号的 true 和 false，注意顺序。':'',
    '让学员提一个歧义请求，先约定判断口径，再补一个示例并重测。')
  add('设计提示词对比实验','prompt','用固定样本比较两版提示词，避免只挑成功案例。',
    '同一批问题用同一标准验收。固定模型与其他条件，仅改提示词。保留失败案例，分清改善和退步。',
    '同一题 A 答错、B 答对，记为改善。两版都答对不算改善。',
    '样本 1 到 4，A 结果为对、错、对、错，B 结果为对、对、错、对。按编号从小到大记录改善和退步的题。',
    '{"改善":[],"退步":[]}','{"改善":[2,4],"退步":[3]}','B 多答对 1 题，但第 3 题退步，需要保留这条回归用例。',
    x=>!keys(x,['改善','退步'])||JSON.stringify(x.改善)!=='[2,4]'||JSON.stringify(x.退步)!=='[3]'?'只列出两次结果发生变化的编号，区分变化方向。':'',
    '为课程准备五条真实问题和参考答案，盲评两版输出，解释一次退步。')
  add('用 AI 辅助开发接口并补充测试','code','为模型生成的接口补上能暴露错误的边界测试。',
    '先从需求写出输入和期望结果，再检查代码。只跑模型自己提供的正常样例，很容易漏掉边界条件。',
    '需求是允许 1 到 10 件，模型写成 n > 1 && n <= 10。输入 5 正常，输入 1 却被拒绝。',
    '按 0、1、10、11 的顺序写出需求期望的布尔数组，找出实现与需求不符的输入。',
    '[false,false,true,false]','[false,true,true,false]','样例 1 暴露了错误。把 n > 1 改成 n >= 1，再重跑其余边界。',
    x=>JSON.stringify(x)!=='[false,true,true,false]'?'需求包括两个端点，0 和 11 越界。':'',
    '让学员先写异常用例，再对照模型生成的代码逐行解释，修正后独立复测。')
  // Small deterministic cases share a validator, but use different tasks for the
  // concept and the operation so that two consecutive lessons do not repeat a lab.
  function matches(a,b){
    if(Array.isArray(b))return Array.isArray(a)&&a.length===b.length&&b.every((x,i)=>matches(a[i],x))
    if(object(b))return keys(a,Object.keys(b))&&Object.keys(b).every(k=>matches(a[k],b[k]))
    return a===b
  }
  function sample(name,source,focus,lesson,example,task,starter,answer,hint,success,practice){
    add(name,source,focus,lesson,example,task,JSON.stringify(starter),JSON.stringify(answer),success,x=>matches(x,answer)?'':hint,practice)
  }
  sample('RAG 忠实度评估','fact','拆分断言，算出有材料支持的比例。',
    '把回答拆成可独立核查的断言，逐条找依据。用有支持的断言数除以全部断言数。',
    '两条断言中只有一条有依据，忠实度为 0.5。即使另一条恰好属实，也不能算作本次有据。',
    '材料仅说「周一开放，免门票」。回答称周一开放、免门票、可停车、可预约。填写有据条数和比例。',
    {有据:0,比例:0},{有据:2,比例:0.5},'只有前两条有依据，分母是 4。','两条有据，两条缺证，忠实度为 0.5。','换一段有歧义的回答，先和同事统一断言的拆分方式再计分。')
  sample('搭建带来源的 RAG 问答链','rag','让检索结果决定回答、引用与拒答分支。',
    '按检索、检查证据、作答三个步骤构造一组输入输出。没有证据时停止生成，清空引用。',
    '命中段落 C「免费停车」时返回 {"回答":"免费","引用":["C"]}。没有匹配段落则回答「资料不足」，引用空数组。',
    '问题为「停车费多少」。两次检索依次得到 D「每小时5元」和空结果。补全两次回复，费率原样照抄。',
    [{回答:'免费',引用:['C']},{回答:'免费',引用:['C']}],[{回答:'每小时5元',引用:['D']},{回答:'资料不足',引用:[]}],
    '第一次引用 D 并照抄费率，第二次回答「资料不足」且不附引用。','有证据时保留出处，空结果不会沿用上次引用。','接入课程知识库，分别保存一次命中和一次拒答记录。')
  sample('构建 RAG 回归评测集','rag','设计能区分漏检和无依据回答的回归用例。',
    '可回答样例要保存标准证据，无答案样例要保存拒答预期。两种样例结合才能区分检索失败和回答越界。',
    '若文档只有「可开专票」，询问发票种类应命中该文档，询问寄送时间应拒答。',
    '资料只有 A「支持退货」、B「仅限7天」。针对是否可退、退货期限、运费金额，按顺序写入最直接的证据编号，无证据用 null。',
    ['A','A','A'],['A','B',null],'可退看 A，天数看 B，运费未提及。','测试集同时覆盖两个可答问题和一个拒答问题。','升级检索器后用同一批问题复跑，逐条记录新旧命中差异。')
  sample('混合检索与重排','rank','区分扩大候选范围和调整候选次序。',
    '关键词召回适合精确词，语义召回有助于找到同义表达。合并候选时要去重，再对合并结果排序。',
    '两路分别得到 A、B 和 B、C，合并后只剩 A、B、C 三个不同的段落。',
    '按首次出现顺序合并关键词结果 ["C","D"] 和语义结果 ["B","C","A"]，删除重复的编号。',
    ['C','D','B','C','A'],['C','D','B','A'],'仅移除第二次出现的 C，保留两路各自独有的候选。','合并后共有 4 个候选。此时仍需根据问题判断相关性。','用产品型号和产品俗称各搜一次，解释两路候选的差异。')
  sample('共享状态与消息更新','graph','预测两个节点依次更新后的最终状态。',
    '先给字段约定合并方式。覆盖字段只保留最后的值，追加字段按节点运行顺序累积。',
    '状态为 {"步":0,"记录":[]}。节点写入 {"步":1,"记录":["开始"]} 后，步数为 1，记录多出一条。',
    '沿用示例状态。节点先写入步数 2 和记录「检索」，再写入步数 3 和记录「核验」。步数覆盖，记录追加。写出最终状态。',
    {步:1,记录:['开始']},{步:3,记录:['开始','检索','核验']},'步数只保留末次更新，记录中别丢掉「开始」。','步数为 3，三条记录按执行顺序保留。','对比把记录也设为覆盖时的结果，解释丢失了哪些上下文。')
  sample('智能体轨迹评估','graph','发现回答正确但没有执行必要检查的路径。',
    '先写出不可省略的检查，再看实际轨迹中的节点先后顺序。正确答案不足以说明过程合规。',
    '如要求核验后才能交付，「检索 → 交付」即使拿到了正确答案，也缺少核验。',
    '要求按检索、核验、交付的顺序执行。A 依次完成三步，B 省略了核验，C 在交付之后才核验。按顺序记录是否合规。',
    [true,true,true],[true,false,false],'核验必须在交付之前完成。','B 漏核验，C 核验过晚。','拿一条真实执行记录，标出第一个偏离预期的节点。')
  sample('对比多 Agent 任务轨迹','graph','对比运行记录，定位首次偏离的步骤。',
    '从第一步开始对齐预期与实际记录，记录第一个不一致的位置。定位后再回查该处的分支条件。',
    '预期为检索、核验、交付。若直接从检索跳到交付，从第 2 步开始偏离。',
    '按示例预期核对三次运行。A「检索、核验、交付」 B「交付」 C「检索、核验、检索」。填入首次偏离的步号，完全一致填 0。',
    [0,0,0],[0,1,3],'B 第一步就错，C 前两步与预期一致。','已定位两次偏离，可从对应节点的输入开始排查。','改变一个路由条件，复跑三条轨迹并解释差异。')
  sample('MCP 工具描述与参数约束','mcp','区分工具描述和参数校验各自的作用。',
    '描述帮助调用方理解用途。参数名、类型和必填项则由输入规则约定。调用前要按规则校验参数。',
    '查询订单的工具要求 order_id 为必填字符串，{"order_id":8} 不符合约定。',
    '只允许 order_id 字符串且必填。依次判断 {}、{"order_id":"008"}、{"order_id":8} 能否通过校验。',
    [true,true,true],[false,true,false],'第一份缺少编号，第三份将编号当作了数字。','只有保留字符串编号的请求满足规则。','将工具描述写得更详细，说明为什么仍需校验输入。')
  sample('提示词的角色与约束','prompt','把身份、任务和可检查的输出约束分开。',
    '角色指明以什么视角回答，任务指定要做的事，约束说明结果应满足的条件。角色本身不能保证输出规则得到执行。',
    '「作为助教，概括案例，限两句」中，助教是角色，概括案例是任务，限两句是约束。',
    '将「① 只输出编号，② 作为教研员，③ 找出缺证据的句子」分别填到对应字段中，填写编号数字。',
    {角色:1,任务:2,约束:3},{角色:2,任务:3,约束:1},'先找身份，再找动作，最后找对输出的限制。','三部分已分开，约束可以单独验收。','删去输出约束，比较两次回答是否方便后续处理。')
  sample('撰写结构化提示词','prompt','用明确字段组织任务，并检查输出约定。',
    '先约定输入与预期输出，再写任务描述。将关键条件做成可修改的参数。',
    '要为老师提炼两项重点，可写 {"受众":"老师","任务":"提炼重点","数量":2}。',
    '改写模板。面向「新学员」，执行「提取术语」，数量限制为 3。字段值按引号内文字填写。',
    {受众:'老师',任务:'提炼重点',数量:2},{受众:'新学员',任务:'提取术语',数量:3},'受众与任务使用指定文本，数量写成整数。','三项约束可直接带入示例，下一步应检查输出数量。','将你的课本段落放在任务后，检查是否恰好返回三个术语。')
  sample('加入正反例并检查输出','prompt','用正反样例测试格式一致性，找出不合规的输出。',
    '判断内容对错前，先独立检查格式。约定输出仅有 refund 一个布尔字段。',
    '{"refund":false} 格式正确。{"refund":"false"} 只是文字，无法直接按布尔判断。',
    '模型依次返回 ① {"refund":true} ② {"refund":"是"} ③ {"label":true} ④ {"refund":false}。按升序列出所有格式错误的编号。',
    [],[2,3],'第二项类型不对，第三项字段名不对。','两条格式错误，当前格式合规率为 50%。','在提示中加入一个正例和一个反例，再对同一组输入计算合规率。')
  sample('交付可复用的提示词模板','prompt','用占位符把固定规则和可替换的输入分离。',
    '明确模板参数，替换受众与主题时保留共同的输出格式。交付前用两组参数验证。',
    '模板「给{受众}讲{主题}」传入「学生」和「检索」后得到「给学生讲检索」。',
    '分别传入「老师、核验」和「学生、检索」，按顺序写出模板「给{受众}讲{主题}，限两句」替换后的结果，保留中文逗号。',
    ['给{受众}讲{主题}，限两句'],['给老师讲核验，限两句','给学生讲检索，限两句'],'替换两个占位符，保留固定的字句、标点与条数约束。','两组输入都能复用同一条规则。','交给同事一个不同主题，请他独立填写模板并检查结果。')
  sample('AI 生成代码的边界','code','用反例审查能运行但不符合需求的代码。',
    '代码通过常见输入，只能说明那几次执行满足预期。对照业务规则找出端点、空输入和异常情况。',
    '要求正数，生成条件为 n >= 0，输入 0 就能暴露错误。',
    '需求要求 0 ≤ n ≤ 5，生成的条件为 n > 0 且 n < 5。按升序列出 -1、0、1、4、5、6 中所有判断错误的数。',
    [1,4],[0,5],'两端都应包含在有效范围内。','两个端点都会被错误拒绝，普通输入无法发现这个问题。','让学员说明一条通过的测试能证明什么，不能证明什么。')
  sample('生成式 AI 评估量表','fact','把回答质量分为互相独立、可以核查的评分项。',
    '先定义各分项与得分条件。回答是否符合材料和是否给出引用可以分别记录，避免因文字流畅而漏掉问题。',
    '本题有两项标准。结论与原文一致得 1 分，正确标明来源再得 1 分。只说对结论但没有出处得 1 分。',
    '材料 A 为「仅限周五」。回答依次是「仅限周五 [A]」「周五」「周四」。按示例量表填写三份总分。',
    [0,0,0],[2,1,0],'先核对日期，再检查是否标注 A。','三条回答分别体现了完整、有结论缺出处、没有依据。','请两位同事独立评分，遇到分歧时补充评分样例。')
  function get(p){
    if(packs.has(p.name))return packs.get(p.name)
    const skill=p.kind==='技能'
    return {focus:p.prep||p.train,lesson:p.teach,example:p.probe||p.material,task:p.train,
      practice:p.check,criteria:skill?['我已脱离步骤提示独立完成操作。','我能复现一次错误、说明原因并修正。']:['我能用自己的话解释这个概念。','我能举出正例和反例，说明适用条件。']}
  }
  function check(pack,text){
    if(!pack.test)return {ok:false,message:'请按照自检标准逐项核对。'}
    let v
    try{v=JSON.parse(text)}catch{return {ok:false,message:'暂时无法读取 JSON。检查双引号、逗号和括号是否完整。'}}
    const error=pack.test(v)
    return {ok:!error,message:error||pack.success}
  }
  return {get,check}
})()
