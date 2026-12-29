
const siteVersion = studioVersions[0].version
const sourceRepo = 'https://github.com/RosannaBebe/yanke-studio'
function releaseInfo(){
  const link = (url,name,style='text')=>`<a style="text-decoration:none;white-space:nowrap" class="${style}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name}</a>`
  const records=studioVersions.map(({version,description},i)=>
    `<section style="padding:16px 0;border-bottom:1px solid var(--line)">
      <div class="between wrap">
        <div class="row"><h3>${esc(version)}</h3>${i===0?pill('当前版本','indigo'):''}</div>
        <div class="row sm">
          ${link(sourceRepo+'/tree/releases/'+version,'查看源码')}
          ${link(sourceRepo+'/archive/refs/heads/releases/'+version+'.zip','下载快照')}
        </div>
      </div>
      <p class="sm mt5">${esc(description)}</p>
    </section>`).join('')
  modal('平台版本记录',`<p class="meta">B 和 C 共用发布版本，回滚时同步更新。</p>${records}
    <p class="note">仓库维护者可在 GitHub 选择版本回滚。回滚不会还原浏览器中的课程、记忆和上传文件。</p>`,
    btn('关闭','closeModal()')+link(sourceRepo+'/actions/workflows/versions.yml','在 GitHub 回滚','btn primary'),570)
}

