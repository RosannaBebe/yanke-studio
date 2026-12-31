// One set of 1280 × 720 coordinates for editing, thumbnails, playback and PPTX.
// All text stays text, including the worked examples and labels in the diagram.
const SlideLayout=(()=>{
  const themes=[
    ['星知蓝','3856E8','EEF2FF','172649','96AFFD'],
    ['松石绿','007D78','E5F6F0','123C43','71CFC1'],
    ['暮光紫','7942C6','F3EEFF','372953','BFA1F4']
  ]
  const pad=n=>String(n).padStart(2,'0')
  function sizeFor(value,w,h,max){
    // Use the same conservative line estimate for the editable and exported boxes.
    for(let s=max;s>12;s--){
      const lines=value.split('\n').reduce((n,line)=>{
        let width=0
        for(const c of line)width+=/[^\x00-\xff]/.test(c)?1.03:/[A-ZMW]/.test(c)?.78:.59
        return n+Math.max(1,Math.ceil(width*s/(w*.95)))
      },0)
      if(lines*s*1.42<=h)return s
    }
    return 12
  }
  const diagramFor=demo=>{
    const row=demo?.match(/^names\s*=\s*\[([^\]\n]+)\]/)
    if(!row)return null
    const names=row[1].split(',').map(s=>s.trim().match(/^['"]([^'"]{1,9})['"]$/)?.[1])
    return names.length===3&&names.every(Boolean)?names:null
  }
  function prepare(file,sample){
    file.studio=true
    file.theme=0
    // Keep worked examples editable and separate from the explanatory text.
    for(const b of file.blocks){
      if(file.blocks.length===1&&b[1].endsWith('\n'+sample.demo)){
        b[1]=b[1].slice(0,-sample.demo.length-1)
        b[3]=sample.demo
      }else if(sample.demo.includes('print(')&&b[1].startsWith(sample.demo)){
        b[1]=b[1].slice(sample.demo.length).trim()||'先预测这段代码的输出，再运行一次，核对结果。'
        b[3]=sample.demo
      }
    }
  }
  function layout(file,i){
    if(file.design)return DesignSlides.layout(file,i,sizeFor)
    const [,accent,tint,ink,light]=themes[file.theme||0]
    const [title,body,phase,demo]=file.blocks[i]
    const items=[]
    const box=(x,y,w,h,color,shape='rect')=>items.push({shape,x,y,w,h,color})
    const text=(value,x,y,w,h,max,color,bold=false,field=-1,center=false,mono=false)=>
      items.push({value,x,y,w,h,max,size:sizeFor(value,w,h,max),color,bold,field,center,mono})
    const names=diagramFor(demo)
    const code=demo&&/(?:print\(|^\s*\w+\s*=)/m.test(demo)
    const cover=i===0&&file.blocks.length>1&&phase==='测'&&!demo
    box(0,0,1280,720,'FFFFFF')
    box(68,54,38,8,accent)
    const label={测:'课堂提问',学:'知识讲解',练:'动手实践',评:'课堂检验',导学:'课程导学'}[phase]||'课堂演示'
    text(label,124,41,350,34,20,accent,true)
    text(pad(i+1)+'   /   '+pad(file.blocks.length),1038,41,172,37,20,accent,true,-1,true)
    if(cover){
      box(905,175,220,300,tint,'roundRect')
      box(954,214,220,300,light,'roundRect')
      box(1003,253,220,300,accent,'roundRect')
      text('?',1003,270,220,260,167,'FFFFFF',true,-1,true)
      text(title,68,169,780,181,62,ink,true,0)
      text(body,70,394,770,194,32,'344469',false,1)
    }else{
      text(title,66,100,1148,94,52,ink,true,0)
      if(demo!=null){
        text(body,70,203,1140,names?104:161,31,'344469',false,1)
        if(names){
          names.forEach((name,k)=>{
            const x=70+k*388
            box(x,319,364,108,tint,'roundRect')
            text('下标 '+k,x+10,355,106,51,21,accent,true,-1,true)
            text(name,x+110,346,140,64,36,ink,true,-1,true)
            text('负下标 '+(k-3),x+236,355,123,51,21,accent,true,-1,true)
          })
        }
        const top=names?461:387
        box(70,top,1140,647-top,code?ink:tint,'roundRect')
        text(code?'Python  示例':'课堂示例',105,top+18,440,35,20,code?'BDD9FF':accent,true)
        text(demo,105,top+62,1065,558-top,code?27:31,code?'FFFFFF':ink,false,3,false,code)
      }else{
        const isCode=body.includes('print(')
        box(70,236,1140,363,isCode?ink:tint,'roundRect')
        box(70,278,8,275,accent)
        const size=sizeFor(body,1020,264,isCode?32:40)
        const extent=Math.min(278,Math.max(1,body.split('\n').reduce((n,x)=>n+Math.max(1,Math.ceil(x.length*size/1010)),0))*size*1.42)
        const y=Math.round(418-extent/2)
        text(body,124,y,1020,594-y,size,isCode?'FFFFFF':ink,false,1,false,isCode)
      }
    }
    box(70,676,1140,2,tint)
    box(70,676,Math.round(1140*(i+1)/file.blocks.length),2,accent)
    return items
  }
  function paint(slide,file,i){
    if(file.design&&file.blocks[i][4])slide.addNotes(file.blocks[i][4])
    for(const item of layout(file,i)){
      const {x,y,w,h,color,shape,value,size,bold,center,mono}=item
      const frame={x:x/96,y:y/96,w:w/96,h:h/96}
      if(shape)slide.addShape(shape,{...frame,line:{transparency:100},fill:{color},rotate:item.rotate||0,radius:.12,rectRadius:.12})
      else slide.addText(value,{...frame,fontFace:mono?'Consolas':item.font==='serif'?'SimSun':item.font==='hand'?'KaiTi':'Microsoft YaHei',fontSize:size*.75,
        color,bold,margin:0,align:center?'center':'left',valign:'top',paraSpaceAfter:0,paraSpaceBefore:0,
        lineSpacingMultiple:1.1,fit:'shrink',wrap:true})
    }
  }
  return {prepare,layout,paint,themes,diagramFor,sizeFor}
})()
