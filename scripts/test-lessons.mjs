// node scripts/test-lessons.mjs
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const source=['syllabus-engine','syllabus-lessons','materials/plan']
  .map(name=>readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8')).join('\n')
const [e,m,kit]=runInNewContext(source+'\n;[OutlineEngine,OutlineLessons,MaterialPlan]')
const patterns=new Set()
let cases=0
for(const topic of ['JavaWeb + AI','RAG 混合检索','MCP 工具接入','Python 入门','无人机摄影']){
  for(const duration of [1,5,15,30,42,90,137,287,480,1800]){
    for(const level of [0,2,3]){
      const profile={...e.parse(topic),topic,level,exp:level,goal:'独立完成一个项目',duration,unit:1,age:2}
      const chapters=e.generate(profile,e.diagnose(profile,''),'',false)
      const s={profile,chapters}
      m.reset(s)
      assert.equal(m.valid(s),false)
      assert.ok(chapters.every(c=>c.points.every(p=>!p.teach)&&m.total(c.lessons)===c.mins))
      assert.equal(m.total(chapters),duration)
      assert.equal(m.distribute(s,duration),true)
      assert.equal(m.total(chapters),duration)
      const entries=m.entries(s)
      for(const {l,c} of entries){
        assert.equal(m.next(s).l,l)
        assert.ok(!l.design&&l.mins>=1)
        m.design(c,l,profile)
        assert.equal(m.total(l.design),l.mins)
        for(const b of l.design)assert.ok(b.title&&b.why&&b.task&&b.mins>0)
        patterns.add(l.design.map(b=>b.label).join(''))
      }
      assert.equal(m.next(s),undefined)
      assert.equal(m.valid(s),true)
      const restored=JSON.parse(JSON.stringify(s))
      assert.equal(m.valid(restored),true)
      m.reset(restored)
      assert.ok(m.entries(restored).every(({l})=>!l.design))
      assert.equal(m.entries(restored).length,entries.length)
      assert.ok(m.valid(s))
      cases++
    }
  }
}
assert.ok(patterns.has('测学练评')&&patterns.has('学练评')&&patterns.has('评学练'))
const legacy={title:'已有章节',goal:'讲解状态码',mins:60,points:[{kind:'知识',name:'状态码',teach:'手写讲解',check:'解释 404',train:'分类'}]}
m.seed(legacy)
m.design(legacy,legacy.lessons[0],{})
assert.equal(legacy.lessons[0].design[0].task,'手写讲解')
const chapter={title:'案例',goal:'用两个输入做对照',mins:150,points:[]}
m.seed(chapter)
m.removeLesson(chapter,0)
assert.deepEqual([...chapter.lessons[0].ids].sort(),[0,1])
assert.equal(chapter.mins,chapter.lessons[0].mins)
console.log('Passed',cases,'lesson plans,',patterns.size,'phase sequences, timing, legacy content and reset.')
