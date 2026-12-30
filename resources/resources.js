// One catalogue over the four existing libraries. Asset IDs are stable across edits.
const ResourceHub = (() => {
  const types = {
    2: ['课件', 'ppt', 'indigo', '选用素材，编排教学课件'],
    3: ['试题', 'quiz', 'green', '设置考点、题型和参考答案'],
    8: ['试卷', 'layers', 'purple', '从题库组卷，配置题序和分值'],
    4: ['素材', 'img', 'orange', '添加图片、视频、讲义或脚本']
  }
  const size = 10
  let filters, selected, visible
  const allowed = () => page === 11 && can(11)
  const available = () => resourcePages.filter(k => can(k))
  const writable = i => permittedAsset(state.lib[i]) && canWriteAsset(resourcePage(state.lib[i]), i)
  const groupName = a => state.resourceGroups?.[a.id] || a.bank || slides[a.kind]
  const groups = () => [...new Set(assetList().map(groupName))].sort((a,b) => a.localeCompare(b,'zh'))
  const image = k => `<span class="rc-icon ${types[k][2]}">${I(types[k][1],19)}</span>`
  const describe = a => {
    if(a.kind === 0) return '课件 · '+a.parts.length+' 份素材'
    if(a.kind === 6) return '试卷 · '+a.parts.length+' 题 · '+countScore(a)+' 分'
    if(a.kind === 1) return [a.qt, a.diff, a.bank].join(' · ')
    return '素材 · '+slides[a.kind]
  }

  // Count only visible parents, and the version that the current member can open.
  // A snapshot stays linked by its source ID even after the library item changes.
  function links() {
    const map = new Map()
    const add = (part,link) => {
      // Early demos copied the two standard handouts before assigning IDs.
      // Only restore the known original names and kinds, never match an arbitrary upload.
      const legacyID = part.kind===2 && part.name==='RAG 课堂讲义' ? 'R107'
        : part.kind===5 && part.name==='RAG 数据流示意' ? 'R111' : null
      const id = part.id || (part.src===title && legacyID)
      if(!id) return
      if(!map.has(id)) map.set(id,[])
      map.get(id).push(link)
    }
    state.lib.forEach((a,i) => {
      if(!permittedAsset(a)) return
      for(const part of a.parts || []) add(part,{
        kind:types[resourcePage(a)][0], name:a.name, detail:describe(a), action:`ResourceHub.preview(${i})`
      })
    })
    if(can('docs')) for(const p of permittedProjects()) {
      const teaching = role===2
      const base = teaching ? hist(p) : p
      base.units.forEach((unit,j) => {
        const copy = teaching && personalCopies(p)[j]
        const current = copy ? copy.u : unit
        // Automatically generated activities have no public-library references.
        for(const act of current.activities || []) for(const sco of act.sco) {
          const link = {
            kind:copy?'个人版':'课程',
            name:p.name+' '+v(copy ? copy.ver : base.ver)+' · '+current.title,
            detail:act.name+' / '+sco.name, action:`openProject(${p.id},${j},2,${teaching})`
          }
          add(sco,link)
          for(const part of sco.parts || []) add(part,link)
        }
      })
    }
    return map
  }
  function preview(i) {
    const a = state.lib[i]
    if(!allowed() || !permittedAsset(a)) return deny()
    const edit = writable(i) ? btn('编辑',`ResourceHub.edit(${i})`,'pen','primary') : ''
    modal(a.name, `<div class="between wrap mb">${pill(groupName(a),'indigo')}<small>${esc(a.src)}</small></div>`
      + ([0,6].includes(a.kind) ? scoDetail(a) : leafHTML(a)),
      btn('查看引用',`ResourceHub.refs(${i})`)+btn('关闭','closeModal()')+edit,670)
  }
  function refs(i) {
    const a = state.lib[i]
    if(!allowed() || !permittedAsset(a)) return deny()
    const refs = links().get(a.id)||[]
    modal('引用详情',`<h3>${esc(a.name)}</h3>
      <p class="note mb">仅统计你有权限查看的课件、试卷和当前课程。资料挂载后保留独立副本，原资源的修改不会同步到副本。</p>`
      + (refs.map(r=>`<button class="hot" onclick="${r.action}">${pill(r.kind,'indigo')}
        <span class="grow"><b>${esc(r.name)}</b><small>${esc(r.detail)}</small></span>${I('chev',16)}</button>`).join('')
        || empty('当前范围内暂无引用')),
      btn('预览资源',`ResourceHub.preview(${i})`)+btn('关闭','closeModal()','','primary'),630)
  }
  function edit(i,k) {
    if(i>=0 && writable(i)) k=resourcePage(state.lib[i])
    if(!allowed() || !canWriteAsset(k,i)) return deny()
    go(k)
    resource(i)
  }
  function create() {
    if(!allowed()) return deny()
    const list = available().filter(k=>can(k,'create'))
    if(!list.length) return deny()
    if(list.length===1) return edit(-1,list[0])
    modal('新建资源',list.map(k=>`<button class="option" onclick="ResourceHub.edit(-1,${k})">
      ${image(k)}<span class="grow"><b>新建${types[k][0]}</b><br><small>${types[k][3]}</small></span>${I('chev',15)}
    </button>`).join(''))
  }
  function groupOptions(values) {
    return values.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')
  }
  function classify(i=-1) {
    if(!allowed()) return deny()
    const ids = i<0 ? [...selected] : [i]
    if(!ids.length || !ids.every(writable)) return deny()
    const name = ids.length===1 ? state.lib[ids[0]].name : '已选 '+ids.length+' 份资源'
    modal('设置分组',`<p>${esc(name)}</p>
      <label for="rcGroupName" class="field">分组名称</label>
      <input id="rcGroupName" maxlength="30" list="rcGroupChoices" value="${ids.length===1?esc(groupName(state.lib[ids[0]])):''}" placeholder="选择已有分组，或直接输入新名称">
      <datalist id="rcGroupChoices">${groupOptions(groups())}</datalist>
      <p class="note">分组可跨库使用，调整分组会保留原有题库和素材类型。</p>`,
      btn('恢复默认分组',`ResourceHub.saveGroup(${i},true)`,'','text rc-restore')+
      confirmBtn('保存分组',`ResourceHub.saveGroup(${i})`))
    $('#rcGroupName').select()
  }
  function saveGroup(i,reset=false) {
    if(!allowed()) return deny()
    const ids = i<0 ? [...selected] : [i]
    if(!ids.length || !ids.every(writable)) return deny()
    const name = val('rcGroupName')
    if(!reset && !name) return invalid('rcGroupName')
    state.resourceGroups ??= {}
    for(const index of ids) {
      const id=state.lib[index].id
      if(reset) delete state.resourceGroups[id]
      else state.resourceGroups[id] = name
    }
    save()
    closeModal()
    selected.clear()
    filters.group=''
    $('#rcBody').innerHTML = content()
    toast('已更新 '+ids.length+' 份资源的分组')
  }
  function select(index,checked) {
    if(!allowed()) return deny()
    for(const i of index===-1?visible:[index]) if(writable(i)){
      if(checked) selected.add(i)
      else selected.delete(i)
    }
    $('#rcResults').innerHTML = results()
    syncCheck()
  }
  function syncCheck() {
    const box = $('#rcAll')
    if(box) box.indeterminate = !box.checked && visible.some(i=>selected.has(i))
  }
  function results() {
    const refs = links(), q=filters.q.trim().toLowerCase()
    const rows=[]
    state.lib.forEach((a,i)=>{
      if(!permittedAsset(a) || (filters.tab && resourcePage(a)!==filters.tab)) return
      if(filters.group && filters.group!==groupName(a)) return
      const count=refs.get(a.id)?.length||0
      if(filters.link && filters.link!==(count?'used':'unused')) return
      if(q && ![a.name, a.body, describe(a), groupName(a), a.src].join(' ').toLowerCase().includes(q)) return
      rows.push({a,i,count,k:resourcePage(a)})
    })
    if(!rows.length) return empty('没有符合条件的资源')
    const pages = Math.ceil(rows.length/size)
    filters.num = Math.min(filters.num,pages)
    const start=(filters.num-1)*size
    const slice=rows.slice(start,start+size)
    visible=slice.filter(({i})=>writable(i)).map(({i})=>i)
    const checks = rows.some(({i})=>writable(i))
    const all = visible.length && visible.every(i=>selected.has(i))
    const bulk = checks ? `<th class="rc-check"><input id="rcAll" type="checkbox" aria-label="全选本页可编辑资源" ${all?'checked':''} ${visible.length?'':'disabled'} onchange="ResourceHub.select(-1,this.checked)"></th>` : ''
    return `<div class="table"><table><thead><tr>${bulk}<th>资源名称</th><th>分组</th><th>来源</th><th>引用</th><th>操作</th></tr></thead>
      <tbody>${slice.map(({a,i,count,k})=>{
        const write=writable(i)
        const check = checks ? `<td class="rc-check">${write?`<input type="checkbox" aria-label="选择${esc(a.name)}" onchange="ResourceHub.select(${i},this.checked)" ${selected.has(i)?'checked':''}>`:''}</td>` : ''
        return `<tr class="${selected.has(i)?'rc-selected':''}">
          ${check}<td><button class="rc-title" onclick="ResourceHub.preview(${i})">${image(k)}
            <span><b>${esc(a.name)}</b><small>${esc(describe(a))}</small></span></button></td>
          <td class="rc-group">${pill(groupName(a))}</td>
          <td class="rc-source">${esc(a.src)}</td>
          <td>${btn(count?count+' 处':'暂无',`ResourceHub.refs(${i})`,'',count?'text rc-ref':'muted rc-ref')}</td>
          <td><div class="row rc-actions">${btn('预览',`ResourceHub.preview(${i})`,'','text')}
          ${write?btn('分组',`ResourceHub.classify(${i})`,'','text')+btn('编辑',`ResourceHub.edit(${i})`,'','text'):''}</div></td>
        </tr>`
      }).join('')}</tbody></table></div>
      <div class="between wrap rc-bottom"><div class="row wrap"><small>共 ${rows.length} 份资源</small>
        ${selected.size?btn('批量分组（'+selected.size+'）','ResourceHub.classify()','folder','gentle compact'):''}</div>
        <div class="row"><button class="btn compact" ${filters.num===1?'disabled':''} onclick="ResourceHub.update('num',${filters.num-1})">上一页</button>
        <span class="meta">${filters.num} / ${pages}</span>
        <button class="btn compact" ${filters.num===pages?'disabled':''} onclick="ResourceHub.update('num',${filters.num+1})">下一页</button></div></div>`
  }
  function content() {
    const list=assetList()
    return `<div class="tabs rc-tabs">${[0,...available()].map(k=>{
      const active=filters.tab===k
      const count=k?list.filter(a=>resourcePage(a)===k).length:list.length
      return `<button class="${active?'on':''}" aria-pressed="${active}" onclick="ResourceHub.update('tab',${k})">${k?types[k][0]:'全部资源'}${pill(count,active?'indigo':'')}</button>`
    }).join('')}</div>
    <div class="row wrap rc-filter">
      <div class="rc-search">${I('search',17)}<input type="search" aria-label="搜索课程资源" placeholder="搜索资源名称、正文、分组或来源" value="${esc(filters.q)}" oninput="ResourceHub.update('q',this.value)"></div>
      <select aria-label="按分组筛选" onchange="ResourceHub.update('group',this.value)"><option value="">全部分组</option>${groups().map(g=>`<option ${filters.group===g?'selected':''}>${esc(g)}</option>`).join('')}</select>
      <select aria-label="按引用筛选" onchange="ResourceHub.update('link',this.value)"><option value="">全部引用状态</option>
        <option value="used" ${filters.link==='used'?'selected':''}>已引用</option><option value="unused" ${filters.link==='unused'?'selected':''}>未引用</option></select>
      ${btn('重置',"ResourceHub.update('reset')",'reset','text')}
      ${filters.tab?btn('进入'+menus[filters.tab],`go(${filters.tab})`,'','text rc-go'):''}
    </div><div id="rcResults">${results()}</div>`
  }
  function update(key,value) {
    if(!allowed()) return deny()
    if(key==='reset') return render()
    filters[key]=value
    if(key!=='num') {filters.num=1;selected.clear()}
    if(key==='tab') $('#rcBody').innerHTML=content()
    else $('#rcResults').innerHTML=results()
    syncCheck()
    if(key==='num') window.scrollTo(0,0)
  }
  function html() {
    if(!allowed()) return ''
    selected=new Set()
    filters={q:'',tab:0,link:'',group:'',num:1}
    const add=available().some(k=>can(k,'create'))?btn('新建资源','ResourceHub.create()','plus','primary big'):''
    return head('课程资源','跨库查找教学资料与素材，查看它们在课件、试卷和课程中的引用。',add)
      +`<section class="panel" id="rcBody">${available().length?content():empty('当前角色尚未获授权访问任何资源库')}</section>`
  }
  return {html, update, edit, preview, refs, create, classify, saveGroup, select, image, groupName, typeName:k=>types[k][0]}
})()
function resourceCenter() { return ResourceHub.html() }

// Activity-level material cards use the same colours as the public catalogue.
function badge(index) {
  return `<span class="rc-icon ${['indigo','purple','orange'][index]}">${I(['ppt','layers','file'][index],19)}</span>`
}
