// The URL only selects presentation. Both variants render the same authorized cards.
function studioLayout() {
  const choice = new URLSearchParams(location.search).get('layout')
  return choice?.toUpperCase() === 'C' ? 'C' : 'B'
}

function studioDashboard({top, agentPanel, showUsage, showQueue, showFeed, news,
  topchart, latest, courses, hot, feed, footer}) {
  const mode = studioLayout()
  const cards = {
    news: news && hot,
    usage: showUsage && topchart,
    queue: showQueue && latest,
    courses: showUsage && courses,
    feed: showFeed && feed
  }
  const order = mode === 'B' ? ['news', 'usage', 'queue', 'courses', 'feed']
    : ['usage', 'news', 'queue', 'courses', 'feed']
  const visible = order.filter(key => cards[key])
  if (!visible.length) {
    return top + (agentPanel || '<div class="panel pad">当前角色未启用工作台卡片。</div>') + footer
  }

  // Keep all role filtering and original click handlers in the shared card renderers.
  const fragment = document.createElement('template')
  fragment.innerHTML = visible.map(key => cards[key]).join('')
  const panels = {}
  visible.forEach((key, index) => {
    panels[key] = fragment.content.children[index]
    panels[key].classList.add('desk-' + key)
  })
  if (mode === 'B') {
    if (panels.news) studioHighlight(panels.news)
    if (panels.queue) studioQueueLinks(panels.queue)
  } else if (panels.feed) {
    studioFeedbackCard(panels.feed)
  }
  const grid = mode === 'C' && news && showUsage && showQueue ? 'triple'
    : visible.length === 1 || (visible.length === 2 && showUsage) ? 'single' : 'pair'
  return top + agentPanel +
    `<div class="studio-board" data-layout="${mode}">
      <div class="dash ${grid}">${fragment.innerHTML}</div>
    </div>` + footer
}

function studioHighlight(panel) {
  const rows = panel.querySelectorAll('.hot')
  const index = stories.findIndex(story => story[0] === '新技能')
  const selected = rows[index]
  if (!selected) return
  const story = stories[index]
  const project = proFirst()
  const related = project && canAccessProject(project) && can('outline') && project.units[story[5]]
  const link = related
    ? btn('关联课程 · ' + project.name, `openProject(${project.id},${story[5]})`, 'book', 'desk-related')
    : btn('查看动态详情', `showStory(${index})`, 'chev', 'desk-related')
  const startButton = canDevelop()
    ? btn('据此制课', `start(${index})`, 'spark', 'btn primary compact')
    : ''
  const feature = document.createElement('article')
  feature.className = 'desk-feature'
  selected.classList.add('desk-feature-open')
  selected.insertAdjacentHTML('beforeend', `<span class="desk-advice">${esc(story[4])}</span>`)
  feature.append(selected)
  feature.insertAdjacentHTML('beforeend', `<div class="desk-feature-links">${link}${startButton}</div>`)
  panel.querySelector('.ph').after(feature)
  panel.querySelectorAll(':scope > .hot small').forEach(meta => {
    const [source, stamp] = meta.textContent.split('　')
    if (stamp) meta.innerHTML = `${esc(source)}<span>${esc(stamp)}</span>`
  })
}

function studioQueueLinks(panel) {
  panel.querySelectorAll('.task').forEach(task => {
    const meta = task.querySelector('small')
    const [version, summary] = meta.textContent.split('　')
    if (summary) meta.innerHTML = `<span>${esc(version)}</span><span>${esc(summary)}</span>`
    const status = task.querySelector('.pill')?.textContent
    if (role === 2 || !mayOpenProject()) return
    const label = !can('review') || status === '研发中' ? '查看项目'
      : status === '待修改' ? '查看意见' : role === 1 ? '进入评审' : '查看进度'
    task.insertAdjacentHTML('beforeend', `<span class="text desk-action">${label}${I('chev',14)}</span>`)
  })
}

function studioFeedbackCard(panel) {
  // Keep the complete list when a second item arrives, including handled items.
  const items = panel.querySelectorAll('.hot')
  if (items.length !== 1) return
  const project = permittedProjects().find(project => project.fb.length)
  const item = project?.fb[0]
  if (!item) return
  const allowOpen = mayOpenProject() && (role !== 2 || can('teaching'))
  const course = allowOpen ? `<button class="text" onclick="openProject(${project.id},${item.i})">查看课程 ${I('chev',14)}</button>` : ''
  const label = !item.done && can(0,'handle') ? '处理反馈' : '查看反馈'
  const detail = btn(label, `feedback(${project.id},0)`, 'message', 'btn gentle compact')
  panel.classList.add('desk-feedback-card')
  panel.querySelector('.ph').append(items[0].querySelector('.pill'))
  items[0].outerHTML = `<div class="desk-quote">“${esc(item.text)}”</div>
    <div class="desk-context">${cover(project)}
      <div><b>${esc(project.name)}　${v(item.ver)}</b><br>${esc(item.group)}　·　${esc(item.when)}</div>
    </div>
    <div class="desk-feedback-actions">${course}${detail}</div>`
}
