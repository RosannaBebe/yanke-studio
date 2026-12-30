// Match aggregate results only. No student records or raw survey text are persisted.
const OutlineSurvey=(()=>{
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s"'“”《》「」]/g,'')
  function readValue(text,rateColumn){
    const value=normalize(text)
    if(/未调研|不确定|未填写|不清楚|未知|待确认|待测|未测试|[?？]/.test(value))return
    const percent=value.match(/(?:^|[^\d.\-])(\d{1,3}(?:\.\d+)?)%/g)||[]
    if(percent.length>1)return
    if(percent.length||rateColumn&&/^\d+(\.\d+)?$/.test(value)){
      if(/不掌握|未掌握|不会|需引导|需指导|需要帮助|错误率|缺勤|参与率|满意|完成率|未通过|未接触|不熟|没|不能|困难|难度|不理解/.test(value))return
      let rate=parseFloat((percent[0]||value).replace(/^[^\d]/,''))
      if(!percent.length&&rateColumn==='ratio'&&rate<=1)rate*=100
      if(rate>100)return
      rate=Math.round(rate*100)/100
      return {score:rate>=80?2:rate>=40?1:0,rate}
    }
    if(/需引导|需指导|需要指导|跟做|提示下|部分掌握|不熟练|有困难|不能独立/.test(value))return {score:1}
    if(/未掌握|没掌握|没有掌握|不会|未接触|没学过|未学过|不理解|不熟悉|零基础|无法完成/.test(value))return {score:0}
    if(/不|未|没有|无法|不能|没能/.test(value))return
    if(/已掌握|熟练|独立完成|能独立|完全掌握|掌握了/.test(value))return {score:2}
  }
  function parse(body,points){
    const found=new Map(),ambiguous=new Set()
    const labels=points.map(p=>normalize(p.name))
    let column=-1,rateColumn=false
    for(const line of body.split(/[\r\n；;。]+/)){
      if(!line.trim())continue
      const cells=line.split(/[,，\t　|]/).map(normalize)
      const header=cells.findIndex(x=>/^(掌握率|正确率|通过率|当前基础|掌握程度|掌握情况|当前水平)(\(%\)|%)?$/.test(x))
      if(header>=0&&cells.some(x=>/^(知识点|技能点|要点|教学要点|名称|要点名称|项目|知识点名称|知识点或技能点)$/.test(x))){
        column=header
        rateColumn=/率/.test(cells[header])?cells[header].includes('%')?'percent':'ratio':false
        continue
      }
      const row=normalize(line)
      const matches=labels.map((name,i)=>row.includes(name)?i:-1).filter(i=>i>=0)
      if(matches.length!==1)continue
      const i=matches[0]
      const raw=column>=0?cells[column]:row.replace(labels[i],'')
      const r=raw&&readValue(raw,rateColumn)
      if(!r)continue
      const prior=found.get(i)
      if(prior&&(prior.score!==r.score||prior.rate!==r.rate))ambiguous.add(i)
      found.set(i,r)
    }
    for(const i of ambiguous)found.delete(i)
    return {found,conflicts:ambiguous.size}
  }
  return {parse}
})()
