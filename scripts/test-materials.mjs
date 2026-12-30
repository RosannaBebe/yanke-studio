// node scripts/test-materials.mjs
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'

const src=['plan','lesson'].map(name=>readFileSync(new URL('../materials/'+name+'.js',import.meta.url),'utf8')).join('\n')
const [engine,build]=runInNewContext(src+'\n;[MaterialPlan,LessonBuilder]')
const outline='《知识库实训》\n第一章 检索\n第一节 RAG 检索\n1. 准备文档\n2. 标注正确段落\n第二节 引用来源'
const attached=[{name:'课程大纲.docx',body:outline},{name:'备课手记.md',body:'观察 RAG 检索命中的证据排名。\n检查引用来源的有效性。'},{name:'无关案例.txt',body:'Java 多线程分析'}]
const d=engine.init('',attached)
assert.equal(d.primary,0)
assert.equal(d.lessons.length,2)
assert.equal(d.lessons[0].chapter,'第一章 检索')
assert.match(d.lessons[0].detail,/标注正确段落/)
assert.equal(engine.next(d),'detail')
assert.match(engine.probe(d,'detail')[2][0],/检索/)
engine.answer(d,'detail','能独立定位检索失败原因')
engine.answer(d,'audience','大二学生，会 Python，做过实训项目')
assert.equal(engine.next(d),'minutes')
assert.ok(engine.answer(d,'minutes','不清楚'))
engine.answer(d,'minutes','1.5 小时，线下机房')
assert.equal(engine.next(d),undefined)
assert.equal(d.raw,outline)
assert.equal(engine.matches(d,0).length,1)
assert.match(engine.matches(d,0)[0].body,/排名/)
assert.match(engine.matches(d,1)[0].body,/来源/)
d.ignored[0]=[1]
assert.equal(engine.matches(d,0).length,0)
d.ignored[0]=[]
d.pins[0]={1:'教师明确选定的段落'}
const pack=build.make(d,0)
assert.equal(pack.files.length,6)
assert.match(JSON.stringify(pack.files[0]),/教师明确/)
assert.match(JSON.stringify(pack.files[1]),/教师明确/)
assert.doesNotMatch(JSON.stringify(pack.files),/多线程/)
assert.equal(pack.stages.reduce((n,x)=>n+x.minutes,0),90)
assert.equal(pack.stages.map(x=>x.label).join(''),'测学练评')
assert.equal(build.activitiesFor(pack)[2].type,'实战演练')
assert.equal(pack.lab[0],'证据召回实验')
assert.equal(engine.init('请帮我准备一套课件',[]).lessons.length,0)
const done=engine.init('课程大纲：第一课 LangGraph 多智能体\n知识点：共享状态\n练习：验证两条不同的分支\n目标：独立完成路由测试\n第二课 工具调用\n学员：有 Python 基础的大学生\n时长：60 分钟\n环境：离线电脑',[])
assert.equal(engine.next(done),undefined)
assert.equal(done.lessons.length,2)
assert.equal(build.make(done,0).lab[0],'工具路由实验')
assert.match(JSON.stringify(build.make(done,0).files[3]),/验证两条/)
assert.equal(engine.insist('不用优化，直接生成'),true)
const short=engine.init('第一节 向量检索',[])
assert.equal(build.make(short,0).minutes,45)
assert.equal(engine.next(short),'detail')
console.log('Material interview, source mapping, teacher overrides, first lesson and practical tasks passed.')
