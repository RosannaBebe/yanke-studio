// The signed-off outline stays intact while themes, speaker notes and slide text change.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const src=['syllabus-engine','syllabus-lessons','materials/slide-layout','materials/design-plan','materials/template-library','materials/template-art','materials/design-slides']
  .map(path=>readFileSync(new URL('../'+path+'.js',import.meta.url),'utf8')).join('\n')
const [engine,lessons,dp,slides,design,library]=runInNewContext('const num=i=>String(i).padStart(2,"0")\n'+src+
  '\n;[OutlineEngine,OutlineLessons,DesignPlan,SlideLayout,DesignSlides,TemplateLibrary]')
const sample=dp.sample()
assert.equal(sample.chapters.flatMap(c=>c.lessons).length,20)
assert.equal(design.themes.length,37)
const {entries,subjects,scenes,filter}=library
assert.equal(new Set(entries.map(t=>t.key)).size,37)
assert.deepEqual(Array.from(entries.slice(0,4),t=>t.name),['蓝白课堂','深色终端','暖纸印刷','松绿研习'])
assert.equal(subjects.length,10)
assert.equal(scenes.length,8)
for(const t of entries){
  assert.equal(design.themes[t.id][0],t.name)
  assert.ok(scenes.includes(t.scene)&&t.subjects.length&&t.subjects.every(s=>subjects.includes(s)))
}
for(const subject of ['',...subjects]){
  assert.ok(filter({subject}).length)
  for(const scene of ['',...scenes]){
    const matches=filter({scene,subject})
    assert.deepEqual(matches,filter({scene}).filter(t=>!subject||t.subjects.includes(subject)))
    assert.deepEqual(matches,filter({subject}).filter(t=>!scene||t.scene===scene))
  }
}
assert.equal(filter({query:'  极客 终端绿 ',scene:'技术分享',subject:'AI测试'})[0].name,'极客终端')
assert.equal(filter({query:'极客',scene:'少儿启蒙'}).length,0)

function outline(topic,legacy=false){
  const profile={...engine.parse(topic),topic,duration:30,unit:60,age:2,level:0,exp:0,
    audience:'首次学习开发的大学生',goal:'能独立设计、开发并发布一个订单查询系统。'}
  const chapters=engine.generate(profile,engine.diagnose(profile,''),'')
  if(!legacy)for(const c of chapters){
    lessons.seed(c)
    for(const l of c.lessons)lessons.design(c,l,profile)
  }
  return {chapters,profile,name:topic}
}
for(const s of [sample,outline('JavaWeb + AI 全栈开发'),outline('JavaWeb + AI 全栈开发',true),outline('Python 入门')]){
  const original=JSON.stringify(s)
  const m=dp.read(s,s.name)
  const intro=dp.intro(m)
  assert.equal(intro[1][1],s.profile.audience)
  assert.ok(intro[4][1].includes(s.chapters.at(-1).title))
  intro[2][1]='独立实现测试目标'
  const guide=dp.guide(m,intro)
  const lesson=dp.lesson(m)
  const handout=dp.handout(m)
  assert.equal(guide[2][1],intro[2][1])
  assert.equal(lesson[0][0],m.l.title)
  assert.ok(guide.flat().join('').includes(m.l.title))
  if(m.type==='http'){
    assert.match(lesson[3][5],/200 OK\n404 Not Found/)
    assert.ok(handout.some(b=>b[2]==='java'&&b[3].includes('/orders/101')))
  }else if(s===sample){
    assert.equal(m.type,'html')
    assert.ok(handout.some(b=>b[2]==='html'&&b[3].includes(lesson[2][3].split('\n')[0])))
    assert.ok(lesson.at(-1)[4].includes('同伴验收'))
  }else assert.equal(m.type,'other')
  for(const [section,blocks] of [[1,guide],[2,lesson]]){
    blocks[0][0]='保留老师编辑过的标题'
    const saved=JSON.stringify(blocks)
    for(const theme of design.themes.keys()){
      const file={theme,section,blocks,design:true}
      for(const [i,b] of blocks.entries()){
        const items=slides.layout(file,i)
        for(const o of items){
          assert.ok(o.x>=0&&o.y>=0&&o.x+o.w<=1280&&o.y+o.h<=720)
          if(o.field>=0)assert.equal(o.value,b[o.field])
          assert.notEqual(o.field,4)
        }
        assert.equal(items.some(o=>o.field===5),b[5]!=null)
        if(s===sample&&section===2&&[2,3].includes(i))assert.ok(items.some(o=>o.value==='notice.html'))
        const notes=[],shown=[]
        slides.paint({addText:t=>shown.push(t),addNotes:t=>notes.push(t),addShape(){}},file,i)
        assert.ok(shown.includes(b[0])&&shown.includes(b[1]))
        assert.ok(!shown.includes(b[4]))
        assert.deepEqual(notes,[b[4]])
      }
    }
    assert.equal(JSON.stringify(blocks),saved)
  }
  assert.equal(JSON.stringify(s),original)
}
const custom=dp.read(sample,sample.name)
custom.l.edited=true
custom.l.design[0].task='根据图示修改三处通知内容'
const updated=dp.read(sample,sample.name)
assert.ok(dp.handout(updated).some(b=>b[1].includes(custom.l.design[0].task)))
assert.ok(dp.lesson(updated).some(b=>b[4].includes(custom.l.design[0].task)))
console.log('Teaching design, course-wide themes and notes OK')
