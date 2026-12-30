// Run with node scripts/test-study.mjs. Test every flagged point in the built-in tracks.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const source=['syllabus-engine','resources/teacher-study']
  .map(name=>readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8')).join('\n')
const [engine,study]=runInNewContext(source+'\n;[OutlineEngine,TeacherStudy]')
const lessons=new Set()
for(const topic of ['JavaWeb + AI','JavaWeb + AI 辅助编程','RAG 混合检索','MCP 工具接入','LangGraph','大模型基础','Python 入门']){
  const profile={...engine.parse(topic),topic,level:0,exp:0,goal:'独立完成一个项目',duration:30,unit:60,age:2}
  const points=engine.generate(profile,engine.diagnose(profile,''),'').flatMap(c=>c.points)
  const fresh=points.filter(p=>p.trend===1)
  if(topic==='JavaWeb + AI')assert.equal(fresh.length,4)
  if(topic==='Python 入门')assert.equal(fresh.length,0)
  assert.equal(new Set(fresh.map(p=>study.get(p).task)).size,fresh.length,topic)
  for(const p of fresh){
    const pack=study.get(p)
    lessons.add(p.name)
    assert.ok(pack.test,p.name)
    assert.match(pack.source[1],/^https:\/\//)
    assert.equal(study.check(pack,pack.answer).ok,true,p.name)
    for(const input of [pack.starter,'','null','[]','12','{}','"yes"','{"a":1}','{"__proto__":{}}']){
      const result=study.check(pack,input)
      assert.equal(result.ok,false,p.name)
      assert.ok(result.message)
    }
  }
}
const schema=study.get({name:'调用大模型生成结构化结果'})
for(const invalid of [schema.answer.replace('integer','number'),schema.answer.replace('false','true'),
  schema.answer.replace(',"quantity"]',']'),schema.answer.replace('"order_id",','')]){
  assert.equal(study.check(schema,invalid).ok,false)
}
const custom=study.get(engine.point('技能','自定义项目','完成一轮演练','本章示例',false))
assert.ok(custom.criteria.length&&custom.task.includes('完成一轮演练'))
assert.equal(study.check(custom,'{}').ok,false)
console.log('Teacher practice checks passed for '+lessons.size+' topics and custom self-checks.')
