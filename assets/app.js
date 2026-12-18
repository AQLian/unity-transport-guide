(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function alignUp(n, a) { return Math.ceil(n / a) * a; }

  /* ---------------------------------------------------------------------- *
   * Navigation
   * ---------------------------------------------------------------------- */
  var NAV = [
    {
      title: '开始', num: '00',
      items: [
        { id: 'index', href: 'index.html', index: '00', label: '学习地图与部署信息', keywords: '首页 导航 版本 源码 部署 github pages' }
      ]
    },
    {
      title: '第 1 章 · UDP 基础', num: '01',
      items: [
        { id: 'ch1-udp', href: 'ch1-udp.html', index: '1.1', label: 'UDP 数据报模型', keywords: 'udp 数据报 端口 socket 校验和 无连接 乱序 丢包 实验台' }
      ]
    },
    {
      title: '第 2 章 · 驱动与栈总览', num: '02',
      items: [
        { id: 'ch2-overview', href: 'ch2-overview.html', index: '2.1', label: 'NetworkDriver 与 NetworkStack', keywords: 'NetworkDriver NetworkStack 分层 InitializeForSettings 配置 调度' },
        { id: 'ch2-pipelines', href: 'ch2-pipelines.html', index: '2.2', label: 'Pipeline 流水线体系', keywords: 'Pipeline NetworkPipeline INetworkPipelineStage 函数指针 内置 stage 组装器' }
      ]
    },
    {
      title: '第 3 章 · 数据结构与内存', num: '03',
      items: [
        { id: 'ch3-data', href: 'ch3-data.html', index: '3.1', label: '连接与端点数据结构', keywords: 'ConnectionId ConnectionToken NetworkConnection NetworkEndpoint 槽位 复用 版本' },
        { id: 'ch3-queues', href: 'ch3-queues.html', index: '3.2', label: 'PacketsQueue 与内存布局', keywords: 'PacketsQueue PacketProcessor 内存 metadata payload endpoint 64 对齐 stride' },
        { id: 'ch3-params', href: 'ch3-params.html', index: '3.3', label: 'NetworkSettings 与参数', keywords: 'NetworkSettings NetworkParameter INetworkParameter WithNetworkConfigParameters 模拟器 参数' }
      ]
    },
    {
      title: '第 4 章 · 运行原理', num: '04',
      items: [
        { id: 'ch4-loop', href: 'ch4-loop.html', index: '4.1', label: 'ScheduleUpdate 生命周期', keywords: 'ScheduleUpdate UpdateJob ScheduleReceive ScheduleSend 事件循环 Job 时间' },
        { id: 'ch4-reliable', href: 'ch4-reliable.html', index: '4.2', label: 'ReliableSequenced 协议实现', keywords: 'ReliableSequenced 可靠 有序 ACK mask 窗口 重传 RTT 模拟器 乱序 去重' },
        { id: 'ch4-udp-interface', href: 'ch4-udp-interface.html', index: '4.3', label: 'UDPNetworkInterface 与 Baselib', keywords: 'UDPNetworkInterface Baselib SendReceiveJob socket 重建 batch 队列' }
      ]
    },
    {
      title: '第 5 章 · 扩展与实战', num: '05',
      items: [
        { id: 'ch5-interfaces', href: 'ch5-interfaces.html', index: '5.1', label: '扩展接口与自定义 Stage', keywords: 'INetworkInterface INetworkPipelineStage 自定义 stage MarkStage 参数 NetworkSettings 扩展' },
        { id: 'ch5-samples', href: 'ch5-samples.html', index: '5.2', label: '示例源码剖析', keywords: 'SimpleClientServer JobifiedClientServer Ping CrossPlay 示例 源码' }
      ]
    },
    {
      title: '附录', num: 'A',
      items: [
        { id: 'appendix', href: 'appendix.html', index: 'A', label: '源码地图 · 术语 · 自测', keywords: '源码地图 术语 词汇 FAQ 自测 错误码 索引' }
      ]
    }
  ];

  function initSidebar() {
    var sidebar = $('#sidebar');
    if (!sidebar) return;
    var currentPage = document.body.dataset.page || 'index';
    var html = '<div class="side-inner">';
    html += '<div class="side-meta"><span>学习目录</span><span class="ver">v2.7.5</span></div>';
    NAV.forEach(function (group) {
      html += '<div class="nav-group" data-group>';
      html += '<div class="nav-group-title"><span class="num">' + escapeHtml(group.num) + '</span>' + escapeHtml(group.title) + '</div>';
      group.items.forEach(function (item) {
        var active = item.id === currentPage;
        html += '<a class="nav-link' + (active ? ' active' : '') + '" href="' + item.href + '"' +
          (active ? ' aria-current="page"' : '') +
          ' data-page="' + item.id + '" data-search="' + escapeHtml((item.label + ' ' + item.keywords + ' ' + group.title).toLowerCase()) + '">' +
          '<span class="nav-index">' + escapeHtml(item.index) + '</span>' +
          '<span class="nav-label">' + escapeHtml(item.label) + '</span>' +
          '<span class="nav-dot" aria-hidden="true"></span></a>';
      });
      html += '</div>';
    });
    html += '<div class="nav-empty" id="navEmpty">没有匹配的章节，试试“可靠”“内存”“Pipeline”等关键词。</div>';
    html += '<div class="side-card"><strong>本页基线</strong>Unity Transport <code>2.7.5</code> · Unity 2022.3。所有结论均标注源码文件与行号，可回到仓库逐行核对。<br><a href="https://github.com/AQLian/unity-transport-guide" target="_blank" rel="noopener">站点源码仓库 ↗</a></div>';
    html += '</div>';
    sidebar.innerHTML = html;
  }

  function initDrawer() {
    var body = document.body;
    var menuBtn = $('#menuBtn');
    var overlay = $('#drawerOverlay');
    var sidebar = $('#sidebar');
    function close() {
      body.classList.remove('drawer-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }
    function open() {
      body.classList.add('drawer-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    }
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        if (body.classList.contains('drawer-open')) close(); else open();
      });
    }
    if (overlay) overlay.addEventListener('click', close);
    if (sidebar) {
      sidebar.addEventListener('click', function (e) {
        var link = e.target.closest('a');
        if (link && window.innerWidth <= 920) close();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('drawer-open')) close();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920) close();
    });
  }

  function initSearch() {
    var input = $('#searchInput');
    if (!input) return;
    var wrap = input.closest('.search-wrap');
    var countEl = $('#searchCount');
    var sidebar = $('#sidebar');
    var empty = $('#navEmpty');
    function apply() {
      var q = input.value.trim().toLowerCase();
      if (wrap) wrap.classList.toggle('has-query', q.length > 0);
      if (!sidebar) return;
      var total = 0;
      $$('.nav-group', sidebar).forEach(function (group) {
        var visible = 0;
        $$('.nav-link', group).forEach(function (link) {
          var hit = !q || (link.dataset.search || link.textContent).toLowerCase().indexOf(q) !== -1;
          link.style.display = hit ? '' : 'none';
          if (hit) visible++;
        });
        group.style.display = visible ? '' : 'none';
        total += visible;
      });
      if (countEl) countEl.textContent = q ? total + ' 节' : '';
      if (empty) empty.classList.toggle('show', q.length > 0 && total === 0);
    }
    input.addEventListener('input', apply);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        input.value = '';
        apply();
        input.blur();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        if (window.innerWidth <= 920) document.body.classList.add('drawer-open');
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
    // If the page is loaded with the sidebar built after this init, apply is a no-op until the user types.
    apply();
  }

  /* ---------------------------------------------------------------------- *
   * TOC + progress + scroll spy
   * ---------------------------------------------------------------------- */
  function getPageHeadings() {
    var inner = $('.content-inner');
    if (!inner) return [];
    return $$('h2, h3', inner).filter(function (h) {
      return !h.closest('.demo, .quiz, .no-toc, .toc-mobile') && !h.classList.contains('no-toc');
    });
  }

  function initToc() {
    var inner = $('.content-inner');
    var tocList = $('#tocList');
    if (!inner) return [];
    var headings = getPageHeadings();
    headings.forEach(function (h, i) {
      if (!h.id) h.id = (h.tagName === 'H2' ? 'sec' : 'sub') + '-' + (i + 1);
    });
    var itemsHtml = headings.map(function (h) {
      return '<li class="toc-' + h.tagName.toLowerCase() + '"><a href="#' + h.id + '" data-toc-target="' + h.id + '">' + escapeHtml(h.textContent.trim()) + '</a></li>';
    }).join('');
    if (tocList) {
      tocList.innerHTML = itemsHtml || '<li class="toc-empty">本页没有分节标题</li>';
    }
    // Mobile collapsible TOC
    var existingMobile = $('.toc-mobile', inner);
    if (existingMobile) existingMobile.remove();
    if (headings.length && tocList) {
      var details = document.createElement('details');
      details.className = 'toc-mobile';
      details.innerHTML = '<summary>本页目录 · ' + headings.length + ' 节</summary><ul class="toc-list">' + itemsHtml + '</ul>';
      var firstH2 = headings.find(function (h) { return h.tagName === 'H2'; });
      if (firstH2 && firstH2.parentNode === inner) inner.insertBefore(details, firstH2);
      details.addEventListener('click', function (e) {
        if (e.target.closest('a')) details.open = false;
      });
    }
    return headings;
  }

  function initScrollFx(headings) {
    var progress = $('#progressBar');
    var topbar = $('.topbar');
    var ticking = false;
    var links = $$('[data-toc-target]');
    var topOffset = 62;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var body = document.body;
      var scrollTop = window.pageYOffset || doc.scrollTop || 0;
      var max = Math.max(1, (doc.scrollHeight || body.scrollHeight) - window.innerHeight);
      var pct = Math.min(100, Math.max(0, (scrollTop / max) * 100));
      if (progress) progress.style.width = pct.toFixed(2) + '%';
      if (topbar) topbar.classList.toggle('scrolled', scrollTop > 6);
      topOffset = topbar ? topbar.offsetHeight : 62;
      var probe = scrollTop + topOffset + 120;
      var current = headings.length ? headings[0].id : '';
      for (var i = 0; i < headings.length; i++) {
        var top = headings[i].getBoundingClientRect().top + scrollTop;
        if (top <= probe) current = headings[i].id; else break;
      }
      if (scrollTop + window.innerHeight >= doc.scrollHeight - 4 && headings.length) {
        current = headings[headings.length - 1].id;
      }
      links.forEach(function (a) {
        a.classList.toggle('active', a.dataset.tocTarget === current);
      });
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  function initHeadingAnchors() {
    $$('.content-inner h3[id]').forEach(function (h) {
      if (h.closest('.demo, .quiz, .no-toc, .toc-mobile')) return;
      if ($('.heading-anchor', h)) return;
      var a = document.createElement('a');
      a.className = 'heading-anchor';
      a.href = '#' + h.id;
      a.setAttribute('aria-label', '链接到本节');
      a.textContent = '#';
      h.appendChild(a);
    });
  }

  /* ---------------------------------------------------------------------- *
   * Syntax highlighting + copy
   * ---------------------------------------------------------------------- */
  var CS_KEYWORDS = new Set([
    'using', 'namespace', 'public', 'private', 'protected', 'internal', 'static', 'readonly', 'const',
    'struct', 'class', 'interface', 'enum', 'delegate', 'event', 'new', 'return', 'if', 'else', 'for',
    'foreach', 'while', 'do', 'switch', 'case', 'break', 'continue', 'default', 'goto', 'yield',
    'ref', 'out', 'in', 'params', 'this', 'base', 'null', 'true', 'false', 'is', 'as', 'where',
    'override', 'virtual', 'abstract', 'sealed', 'partial', 'try', 'catch', 'finally', 'throw',
    'lock', 'fixed', 'unsafe', 'checked', 'unchecked', 'sizeof', 'stackalloc', 'operator', 'implicit',
    'explicit', 'global', 'extern', 'volatile', 'async', 'await', 'var', 'get', 'set', 'init', 'record'
  ]);

  var CS_TYPES = new Set([
    'byte', 'sbyte', 'short', 'ushort', 'int', 'uint', 'long', 'ulong', 'float', 'double', 'decimal',
    'bool', 'char', 'string', 'object', 'void', 'dynamic', 'nint', 'nuint'
  ]);

  function span(cls, text) {
    return cls ? '<span class="tok-' + cls + '">' + escapeHtml(text) + '</span>' : escapeHtml(text);
  }

  function highlightCSharp(src) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(^[ \t]*#[a-zA-Z]+[^\n]*)|(@"(?:""|[^"])*"|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?(?:[fFdDmMuUlL]{1,2})?)\b)|(\[[A-Z][A-Za-z0-9_.]*(?:\([^\]\n]*\))?\])|([A-Za-z_][A-Za-z0-9_]*)(\s*\()?/gm;
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(src)) !== null) {
      out += escapeHtml(src.slice(last, m.index));
      if (m[1]) out += span('comment', m[1]);
      else if (m[2]) out += span('preproc', m[2]);
      else if (m[3]) out += span('string', m[3]);
      else if (m[4]) out += span('number', m[4]);
      else if (m[5]) out += span('attr', m[5]);
      else if (m[6]) {
        var word = m[6];
        var cls = '';
        if (CS_KEYWORDS.has(word)) cls = 'keyword';
        else if (CS_TYPES.has(word)) cls = 'type';
        else if (m[7]) cls = 'function';
        else if (/^[A-Z]/.test(word)) cls = 'type';
        out += span(cls, word);
        if (m[7]) out += escapeHtml(m[7]);
      }
      last = re.lastIndex;
      if (m[0].length === 0) re.lastIndex++;
    }
    out += escapeHtml(src.slice(last));
    return out;
  }

  function highlightBash(src) {
    var re = /((?:^|[ \t])#[^\n]*)|("(?:\\.|[^"\\])*"|'[^']*')|((?:^|\s)--?[A-Za-z][\w-]*)|(\b(?:git|npm|node|python|python3|dotnet|curl|pwsh|powershell|cd|ls|echo|Set-Location|New-Item|Invoke-WebRequest|Start-Process|Test-Path|Get-Content)\b)|(\$[A-Za-z_][A-Za-z0-9_]*|\$\{[^}\n]+\})/gm;
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(src)) !== null) {
      out += escapeHtml(src.slice(last, m.index));
      if (m[1]) out += span('comment', m[1]);
      else if (m[2]) out += span('string', m[2]);
      else if (m[3]) out += span('flag', m[3]);
      else if (m[4]) out += span('cmd', m[4]);
      else if (m[5]) out += span('type', m[5]);
      last = re.lastIndex;
      if (m[0].length === 0) re.lastIndex++;
    }
    out += escapeHtml(src.slice(last));
    return out;
  }

  function highlightJson(src) {
    var re = /("(?:\\.|[^"\\])*")(\s*:)?|(\b(?:true|false|null)\b)|(-?\b\d+(?:\.\d+)?\b)/g;
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(src)) !== null) {
      out += escapeHtml(src.slice(last, m.index));
      if (m[1]) {
        out += span(m[2] ? 'type' : 'string', m[1]);
        if (m[2]) out += escapeHtml(m[2]);
      } else if (m[3]) out += span('keyword', m[3]);
      else if (m[4]) out += span('number', m[4]);
      last = re.lastIndex;
    }
    out += escapeHtml(src.slice(last));
    return out;
  }

  function highlightCode(src, lang) {
    var l = (lang || '').toLowerCase();
    if (l === 'csharp' || l === 'cs' || l === 'c#' || l === 'c') return highlightCSharp(src);
    if (l === 'bash' || l === 'sh' || l === 'shell' || l === 'powershell' || l === 'pwsh') return highlightBash(src);
    if (l === 'json') return highlightJson(src);
    return escapeHtml(src);
  }

  var LANG_LABEL = {
    csharp: 'C#', cs: 'C#', c: 'C', bash: 'Shell', sh: 'Shell', shell: 'Shell', powershell: 'PowerShell',
    pwsh: 'PowerShell', json: 'JSON', text: 'Text', html: 'HTML', xml: 'XML', yaml: 'YAML'
  };

  function copyToClipboard(text) {
    function legacyCopy() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try {
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) resolve(); else reject(new Error('copy failed'));
        } catch (err) {
          document.body.removeChild(ta);
          reject(err);
        }
      });
    }
    // 先尝试异步 Clipboard API；若权限被拒绝（嵌入环境/权限策略），再退回 execCommand。
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(legacyCopy);
    }
    return legacyCopy();
  }

  function initCodeBlocks() {
    $$('pre > code').forEach(function (code) {
      var pre = code.parentElement;
      if (!pre || pre.parentElement.classList.contains('code-shell')) return;
      var lang = 'text';
      var cls = (code.className || '').match(/language-([A-Za-z0-9#+-]+)/);
      if (cls) lang = cls[1].toLowerCase();
      if (code.dataset.lang) lang = code.dataset.lang.toLowerCase();
      if (pre.dataset.lang) lang = pre.dataset.lang.toLowerCase();
      var raw = code.textContent.replace(/^\r?\n/, '').replace(/\s+$/, '');
      code.innerHTML = highlightCode(raw, lang);
      var shell = document.createElement('div');
      shell.className = 'code-shell';
      var head = document.createElement('div');
      head.className = 'code-head';
      var title = pre.dataset.title || code.dataset.title || '';
      head.innerHTML = '<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="code-lang">' + escapeHtml(LANG_LABEL[lang] || lang) + '</span>' +
        (title ? '<span class="code-title">' + escapeHtml(title) + '</span>' : '') +
        '<button type="button" class="copy-btn">复制</button>';
      pre.parentNode.insertBefore(shell, pre);
      shell.appendChild(head);
      shell.appendChild(pre);
      pre.dataset.raw = raw;
      var btn = $('.copy-btn', head);
      btn.addEventListener('click', function () {
        copyToClipboard(pre.dataset.raw || code.textContent).then(function () {
          btn.textContent = '已复制';
          btn.classList.add('copied');
          window.setTimeout(function () {
            btn.textContent = '复制';
            btn.classList.remove('copied');
          }, 1500);
        }).catch(function () {
          btn.textContent = '复制失败';
          window.setTimeout(function () { btn.textContent = '复制'; }, 1500);
        });
      });
    });
  }

  /* ---------------------------------------------------------------------- *
   * Quiz
   * ---------------------------------------------------------------------- */
  function initQuizzes() {
    $$('[data-quiz]').forEach(function (quiz) {
      var items = $$('.quiz-item', quiz);
      var scoreEl = $('.quiz-score', quiz);
      var correctCount = 0;
      var answered = 0;

      function updateScore() {
        if (scoreEl) scoreEl.textContent = correctCount + ' / ' + items.length + ' 正确';
      }

      function reset() {
        correctCount = 0;
        answered = 0;
        items.forEach(function (item) {
          item.dataset.answered = '0';
          $$('.quiz-opt', item).forEach(function (btn) {
            btn.disabled = false;
            btn.classList.remove('correct', 'wrong', 'dim');
            btn.removeAttribute('aria-pressed');
          });
          var exp = $('.quiz-explain', item);
          if (exp) exp.hidden = true;
        });
        updateScore();
      }

      items.forEach(function (item) {
        var opts = $$('.quiz-opt', item);
        opts.forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (item.dataset.answered === '1') return;
            item.dataset.answered = '1';
            answered++;
            var isCorrect = btn.dataset.correct === 'true';
            if (isCorrect) correctCount++;
            opts.forEach(function (o) {
              o.disabled = true;
              if (o.dataset.correct === 'true') o.classList.add('correct');
              else if (o === btn) o.classList.add('wrong');
              else o.classList.add('dim');
            });
            var exp = $('.quiz-explain', item);
            if (exp) {
              exp.hidden = false;
              if (!exp.dataset.base) exp.dataset.base = exp.innerHTML;
              var verdict = isCorrect
                ? '<strong class="green-text">回答正确。</strong> '
                : '<strong class="red-text">这题没选对。</strong> ';
              exp.innerHTML = verdict + exp.dataset.base;
            }
            updateScore();
            if (scoreEl && answered === items.length) {
              scoreEl.textContent = correctCount + ' / ' + items.length + ' 正确 · 完成';
            }
          });
        });
      });

      var head = $('.quiz-head', quiz);
      if (head) {
        var resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn small ghost quiz-reset';
        resetBtn.textContent = '重做';
        resetBtn.addEventListener('click', reset);
        head.appendChild(resetBtn);
      }
      updateScore();
    });
  }

  /* ---------------------------------------------------------------------- *
   * Demo helpers
   * ---------------------------------------------------------------------- */
  function demoShell(kicker, title, sub, body) {
    return '<div class="demo-bar"><span class="demo-kicker">' + kicker + '</span>' +
      '<span class="demo-title">' + title + '</span>' +
      '<span class="demo-sub">' + sub + '</span></div>' +
      '<div class="demo-body">' + body + '</div>';
  }

  function demoNotReady(root) {
    root.innerHTML = demoShell('Interactive', '交互实验', '', '<p class="demo-note">脚本尚未加载完成，请刷新页面。</p>');
  }

  /* ---------------------------------------------------------------------- *
   * Demo 1: UDP datagram lab
   * ---------------------------------------------------------------------- */
  function initUdpLab(root) {
    var state = { count: 6, loss: false, reorder: false, dup: false, token: 0, running: false };

    root.innerHTML = demoShell('Interactive · UDP', 'UDP 数据报实验台', '无连接 · 保留消息边界 · 不保证送达、顺序、去重',
      '<div class="demo-row">' +
        '<span class="demo-label">发送数量</span>' +
        '<input type="range" class="ctrl" id="udp-count" min="1" max="8" step="1" value="6" aria-label="数据报数量">' +
        '<span class="range-value" id="udp-count-val">6 个</span>' +
        '<span class="demo-sep"></span>' +
        '<label class="switch"><input type="checkbox" id="udp-loss"><span class="track"></span>模拟丢包（#3、#7）</label>' +
        '<label class="switch"><input type="checkbox" id="udp-reorder"><span class="track"></span>模拟乱序（#5 先于 #4）</label>' +
        '<label class="switch"><input type="checkbox" id="udp-dup"><span class="track"></span>模拟重复（#2、#6 副本）</label>' +
      '</div>' +
      '<div class="demo-row">' +
        '<button type="button" class="btn primary small" id="udp-send">发送数据报</button>' +
        '<button type="button" class="btn ghost small" id="udp-reset">重置</button>' +
        '<span class="demo-pill" id="udp-rule">规则：按序送达</span>' +
      '</div>' +
      '<div class="udp-lanes">' +
        '<div class="lane"><div class="lane-name"><b>应用层发送</b>一次 Send = 一个数据报</div><div class="chips" id="udp-out"></div></div>' +
        '<div class="lane"><div class="lane-name"><b>UDP / 网络</b>尽力而为，不重传</div><div class="chips udp-wire" id="udp-wire"></div></div>' +
        '<div class="lane"><div class="lane-name"><b>应用层接收</b>到达即回调，不排序</div><div class="chips" id="udp-in"></div></div>' +
      '</div>' +
      '<div class="stat-row" id="udp-stats"></div>' +
      '<div class="demo-output" id="udp-output">点击“发送数据报”观察三种网络损伤对交付结果的影响。</div>'
    );

    var countEl = $('#udp-count', root);
    var countVal = $('#udp-count-val', root);
    var lossEl = $('#udp-loss', root);
    var reorderEl = $('#udp-reorder', root);
    var dupEl = $('#udp-dup', root);
    var ruleEl = $('#udp-rule', root);
    var outEl = $('#udp-out', root);
    var wireEl = $('#udp-wire', root);
    var inEl = $('#udp-in', root);
    var statsEl = $('#udp-stats', root);
    var outputEl = $('#udp-output', root);
    var sendBtn = $('#udp-send', root);
    var resetBtn = $('#udp-reset', root);

    function plan() {
      var count = state.count;
      var items = [];
      var arrivals = [];
      for (var s = 1; s <= count; s++) {
        var dropped = state.loss && (s === 3 || s === 7);
        var rank = s * 10;
        if (state.reorder && s === 5) rank = 36;
        if (state.reorder && s === 4) rank = 56;
        var dup = state.dup && (s === 2 || s === 6);
        items.push({ seq: s, dropped: dropped, dup: dup });
        if (!dropped) {
          arrivals.push({ seq: s, copy: false, rank: rank });
          if (dup) arrivals.push({ seq: s, copy: true, rank: rank + 4 });
        }
      }
      arrivals.sort(function (a, b) { return a.rank - b.rank || (a.copy ? 1 : 0) - (b.copy ? 1 : 0); });
      var uniqueSeqs = [];
      arrivals.forEach(function (a) { if (uniqueSeqs.indexOf(a.seq) === -1) uniqueSeqs.push(a.seq); });
      var inversions = 0;
      var oooSet = {};
      for (var i = 0; i < uniqueSeqs.length; i++) {
        for (var j = i + 1; j < uniqueSeqs.length; j++) {
          if (uniqueSeqs[i] > uniqueSeqs[j]) {
            inversions++;
            oooSet[uniqueSeqs[i]] = true;
            oooSet[uniqueSeqs[j]] = true;
          }
        }
      }
      return { items: items, arrivals: arrivals, uniqueSeqs: uniqueSeqs, inversions: inversions, oooSet: oooSet };
    }

    function ruleText() {
      if (!state.loss && !state.reorder && !state.dup) return '规则：按序送达';
      var parts = [];
      if (state.loss) parts.push('丢 #3/#7');
      if (state.reorder) parts.push('#5 先于 #4');
      if (state.dup) parts.push('重复 #2/#6');
      return '规则：' + parts.join(' · ');
    }

    function renderStats(sent, arrived, missing, dupCount, inversions) {
      statsEl.innerHTML =
        '<div class="stat-box"><div class="sv">' + sent + '</div><div class="sk">已发送数据报</div></div>' +
        '<div class="stat-box ' + (arrived ? 'good' : '') + '"><div class="sv">' + arrived + '</div><div class="sk">到达回调次数</div></div>' +
        '<div class="stat-box ' + (missing ? 'bad' : '') + '"><div class="sv">' + missing + '</div><div class="sk">从未到达（未去重）</div></div>' +
        '<div class="stat-box ' + (inversions ? 'warn' : '') + '"><div class="sv">' + inversions + '</div><div class="sk">乱序对 · 重复 ' + dupCount + '</div></div>';
    }

    function clearResult() {
      outEl.innerHTML = '';
      wireEl.innerHTML = '';
      inEl.innerHTML = '';
      renderStats(0, 0, 0, 0, 0);
      outputEl.innerHTML = '点击“发送数据报”观察三种网络损伤对交付结果的影响。';
    }

    function updateRule() {
      ruleEl.textContent = ruleText();
      var p = plan();
      clearResult();
      for (var s = 1; s <= state.count; s++) {
        outEl.innerHTML += '<span class="pkt ghost">#' + s + '</span>';
      }
    }

    function run() {
      state.token++;
      var token = state.token;
      var p = plan();
      var sent = state.count;
      outEl.innerHTML = '';
      wireEl.innerHTML = '';
      inEl.innerHTML = '';
      renderStats(sent, 0, sent, 0, 0);
      outputEl.innerHTML = '<strong>发送中…</strong> 应用层连续调用 ' + sent + ' 次发送；UDP 把每个数据报独立交给网络。';

      p.items.forEach(function (it) {
        outEl.innerHTML += '<span class="pkt sent">#' + it.seq + '</span>';
        var cls = it.dropped ? 'pkt drop' : 'pkt ok';
        var label = it.dropped ? '#' + it.seq + ' 丢失' : '#' + it.seq + ' →';
        if (!it.dropped && it.dup) label = '#' + it.seq + ' +副本';
        wireEl.innerHTML += '<span class="' + cls + '">' + label + '</span>';
      });

      var arrived = 0;
      var seen = {};
      var dupCount = 0;
      var missing = sent;
      var stepDelay = reduceMotion ? 0 : 300;

      function deliverNext(idx) {
        if (token !== state.token) return;
        if (idx >= p.arrivals.length) {
          var arrivals = p.arrivals.length;
          var unique = p.uniqueSeqs.length;
          var inv = p.inversions;
          renderStats(sent, arrivals, sent - unique, arrivals - unique, inv);
          state.running = false;
          sendBtn.disabled = false;
          var seqText = p.arrivals.map(function (a) { return '#' + a.seq + (a.copy ? '×2' : ''); }).join(', ') || '（空）';
          var msg = '<strong>接收顺序：</strong>' + seqText + '。';
          if (!state.loss && !state.reorder && !state.dup) {
            msg += '<br>这次恰好按序送达，但 UDP 并不保证这一点。数据报边界被保留：一次 Send 对应一次到达回调。';
          } else {
            var notes = [];
            if (state.loss) notes.push('丢失的报文不会重传，接收侧出现序号空洞');
            if (state.reorder) notes.push('后发先至，接收顺序与发送顺序不同');
            if (state.dup) notes.push('同一序号出现两次，需要应用层去重');
            msg += '<br><strong>观察：</strong>' + notes.join('；') + '。UDP 只负责尽力而为地投递独立数据报；可靠性、顺序与去重必须由应用层或上层协议补齐。';
          }
          outputEl.innerHTML = msg;
          return;
        }
        var a = p.arrivals[idx];
        var isSeen = !!seen[a.seq];
        if (!isSeen) { seen[a.seq] = true; missing--; }
        arrived++;
        if (isSeen) dupCount++;
        var chipClass = 'pkt';
        var sub = '';
        if (a.copy) { chipClass += ' dup'; sub = '<small>重复</small>'; }
        else if (p.oooSet[a.seq]) {
          chipClass += ' ooo';
          var pos = p.arrivals.filter(function (x) { return x.seq <= a.seq && x.rank <= a.rank; }).length;
          sub = a.seq === 5 ? '<small>先到</small>' : '<small>晚到</small>';
        } else { chipClass += ' ok'; }
        inEl.innerHTML += '<span class="' + chipClass + '">#' + a.seq + sub + '</span>';
        renderStats(sent, arrived, Math.max(0, missing), dupCount, p.inversions);
        window.setTimeout(function () { deliverNext(idx + 1); }, stepDelay);
      }
      deliverNext(0);
    }

    countEl.addEventListener('input', function () {
      state.token++;
      state.count = parseInt(countEl.value, 10) || 1;
      countVal.textContent = state.count + ' 个';
      sendBtn.disabled = false;
      updateRule();
    });
    lossEl.addEventListener('change', function () { state.token++; state.loss = lossEl.checked; sendBtn.disabled = false; updateRule(); });
    reorderEl.addEventListener('change', function () { state.token++; state.reorder = reorderEl.checked; sendBtn.disabled = false; updateRule(); });
    dupEl.addEventListener('change', function () { state.token++; state.dup = dupEl.checked; sendBtn.disabled = false; updateRule(); });
    sendBtn.addEventListener('click', function () {
      sendBtn.disabled = true;
      state.running = true;
      run();
    });
    resetBtn.addEventListener('click', function () {
      state.token++;
      state.running = false;
      sendBtn.disabled = false;
      clearResult();
    });

    updateRule();
  }

  /* ---------------------------------------------------------------------- *
   * Demo 2: NetworkStack layer viewer
   * ---------------------------------------------------------------------- */
  function initStackViewer(root) {
    var PRESETS = [
      {
        id: 'udp',
        label: 'UDP 默认',
        layers: [
          { name: 'BottomLayer', tag: '清空发送队列', kind: 'core' },
          { name: 'NetworkInterfaceLayer<UDPNetworkInterface>', tag: 'UDP 收发', kind: 'io' },
          { name: 'AnalyticsLayer', tag: '统计', kind: 'core' },
          { name: 'SimpleConnectionLayer', tag: '握手 / 心跳 / MTU', kind: 'core' },
          { name: 'TopLayer', tag: '收包完成 · 事件', kind: 'core' }
        ],
        note: '这是 NetworkDriver.Create() 的默认栈（非 WebGL 且非 Editor WebGL 时默认接口为 UDP；L464-471）。WebGL 下默认改用 IPC。'
      },
      {
        id: 'udp-sim',
        label: 'UDP + 网络模拟器层',
        layers: [
          { name: 'BottomLayer', tag: '清空发送队列', kind: 'core' },
          { name: 'NetworkInterfaceLayer<UDPNetworkInterface>', tag: 'UDP 收发', kind: 'io' },
          { name: 'AnalyticsLayer', tag: '统计', kind: 'core' },
          { name: 'SimulatorLayer', tag: 'NetworkSimulatorParameter', kind: 'opt' },
          { name: 'SimpleConnectionLayer', tag: '握手 / 心跳 / MTU', kind: 'core' },
          { name: 'TopLayer', tag: '收包完成 · 事件', kind: 'core' }
        ],
        note: 'SimulatorLayer 由 NetworkSimulatorParameter 触发，位于 AnalyticsLayer 之后、SimpleConnectionLayer 之前。它和 pipelines 里的 SimulatorPipelineStage（SimulatorStageParameter）是两套不同机制。'
      },
      {
        id: 'tcp-tls',
        label: 'TCP + TLS',
        layers: [
          { name: 'BottomLayer', tag: '清空发送队列', kind: 'core' },
          { name: 'NetworkInterfaceLayer<TCPNetworkInterface>', tag: 'TCP 流', kind: 'io' },
          { name: 'AnalyticsLayer', tag: '统计', kind: 'core' },
          { name: 'TLSLayer', tag: 'isSecure = true', kind: 'opt' },
          { name: 'StreamToDatagramLayer', tag: 'TCP 必需', kind: 'opt' },
          { name: 'SimpleConnectionLayer', tag: '握手 / 心跳 / MTU', kind: 'core' },
          { name: 'TopLayer', tag: '收包完成 · 事件', kind: 'core' }
        ],
        note: 'TCP / WebSocket 接口分支中，先按需添加 StreamSegmentationLayer（仅当设置了 StreamSegmentationParameter），再依次添加 TLSLayer、StreamToDatagramLayer / WebSocketLayer。DTLSLayer 不会用于 TCP / WebSocket。'
      },
      {
        id: 'ws-tls',
        label: 'WebSocket + TLS',
        layers: [
          { name: 'BottomLayer', tag: '清空发送队列', kind: 'core' },
          { name: 'NetworkInterfaceLayer<WebSocketNetworkInterface>', tag: 'WebSocket', kind: 'io' },
          { name: 'AnalyticsLayer', tag: '统计', kind: 'core' },
          { name: 'TLSLayer', tag: 'isSecure = true', kind: 'opt' },
          { name: 'WebSocketLayer', tag: 'WebSocket 帧', kind: 'opt' },
          { name: 'SimpleConnectionLayer', tag: '握手 / 心跳 / MTU', kind: 'core' },
          { name: 'TopLayer', tag: '收包完成 · 事件', kind: 'core' }
        ],
        note: 'WebSocket 接口分支只有 TLSLayer 与 WebSocketLayer，没有 StreamToDatagramLayer。Relay 与 IPCNetworkInterface 不能同时使用（NetworkStack.cs L203-209 会抛 InvalidOperationException）。'
      }
    ];

    var state = { preset: 'udp', dir: 'send' };

    root.innerHTML = demoShell('Interactive · Stack', '栈配置查看器', '看 NetworkStack 的层顺序如何随接口与参数变化',
      '<div class="demo-row" id="stack-presets"></div>' +
      '<div class="demo-row">' +
        '<span class="demo-label">查看方向</span>' +
        '<div class="seg" id="stack-dir">' +
          '<button type="button" data-dir="send" class="active">发送（顶 → 底）</button>' +
          '<button type="button" data-dir="recv">接收（底 → 顶）</button>' +
        '</div>' +
        '<span class="demo-pill info" id="stack-count"></span>' +
      '</div>' +
      '<div class="stack-panel">' +
        '<div class="stack-list" id="stack-list"></div>' +
        '<div>' +
          '<div class="stack-order send"><h4>发送顺序（ScheduleSend 从后往前遍历）</h4><div class="order-list" id="stack-send"></div></div>' +
          '<div class="stack-order recv"><h4>接收顺序（ScheduleReceive 从前往后遍历）</h4><div class="order-list" id="stack-recv"></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="demo-output" id="stack-note"></div>'
    );

    var presetsEl = $('#stack-presets', root);
    var dirEl = $('#stack-dir', root);
    var listEl = $('#stack-list', root);
    var sendEl = $('#stack-send', root);
    var recvEl = $('#stack-recv', root);
    var noteEl = $('#stack-note', root);
    var countEl = $('#stack-count', root);

    presetsEl.innerHTML = PRESETS.map(function (p) {
      return '<button type="button" class="btn small ghost" data-preset="' + p.id + '">' + p.label + '</button>';
    }).join('');

    function render() {
      var preset = PRESETS.filter(function (p) { return p.id === state.preset; })[0] || PRESETS[0];
      var layers = preset.layers;
      $$('[data-preset]', presetsEl).forEach(function (btn) {
        btn.classList.toggle('primary', btn.dataset.preset === state.preset);
        btn.classList.toggle('ghost', btn.dataset.preset !== state.preset);
        btn.setAttribute('aria-pressed', btn.dataset.preset === state.preset ? 'true' : 'false');
      });
      $$('button', dirEl).forEach(function (b) { b.classList.toggle('active', b.dataset.dir === state.dir); });
      countEl.textContent = layers.length + ' 层 · 添加顺序：底 → 顶';
      var sendNames = layers.slice().reverse().map(function (l) { return l.name; });
      var recvNames = layers.map(function (l) { return l.name; });
      sendEl.innerHTML = sendNames.map(function (n, i) { return '<span style="color:var(--faint)">' + (i + 1) + '.</span> ' + escapeHtml(n); }).join('<br>');
      recvEl.innerHTML = recvNames.map(function (n, i) { return '<span style="color:var(--faint)">' + (i + 1) + '.</span> ' + escapeHtml(n); }).join('<br>');

      var display = layers.map(function (l, i) { return { layer: l, bottomIndex: i }; }).reverse();
      listEl.innerHTML = display.map(function (entry, displayIdx) {
        var l = entry.layer;
        var active = (state.dir === 'send' && displayIdx === 0) || (state.dir === 'recv' && displayIdx === display.length - 1);
        var hi = state.dir === 'send' ? (displayIdx < 2 ? ' send-hi' : '') : (displayIdx >= display.length - 2 ? ' recv-hi' : '');
        var stepNo = state.dir === 'send' ? displayIdx + 1 : display.length - displayIdx;
        return '<div class="stack-item' + hi + (l.kind === 'opt' ? ' optional' : '') + '">' +
          '<span class="si-idx">' + String(stepNo).padStart(2, '0') + '</span>' +
          '<span class="si-name">' + escapeHtml(l.name) + '</span>' +
          '<span class="si-tag">' + escapeHtml(l.tag) + '</span>' +
          '</div>';
      }).join('');
      var dirText = state.dir === 'send'
        ? '当前高亮发送方向：应用数据从 TopLayer 一侧向下经过各层，BottomLayer 最后清空发送队列。'
        : '当前高亮接收方向：驱动从 BottomLayer 开始向上调度，TopLayer 的 CompleteReceiveJob 生成事件。';
      noteEl.innerHTML = '<strong>' + preset.label + '：</strong>' + preset.note + '<br><span class="small">' + dirText + ' 源码：<code>Runtime/NetworkStack.cs L143-213</code>（添加顺序）、<code>L325-364</code>（收发遍历方向）。</span>';
    }

    presetsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-preset]');
      if (!btn) return;
      state.preset = btn.dataset.preset;
      render();
    });
    dirEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-dir]');
      if (!btn) return;
      state.dir = btn.dataset.dir;
      render();
    });
    render();
  }

  /* ---------------------------------------------------------------------- *
   * Demo 3: Pipeline builder
   * ---------------------------------------------------------------------- */
  function initPipelineBuilder(root) {
    var state = { pipeline: [], windowSize: 32, nextUid: 1 };

    var CATALOG = [
      { type: 'frag', name: 'FragmentationPipelineStage', short: 'Frag', color: '#34d399', header: function () { return 2; }, payload: 4096, meta: '分片 / 重组 · Header 2B（默认） · PayloadCapacity 默认 4096B' },
      { type: 'rel', name: 'ReliableSequencedPipelineStage', short: 'Reliable', color: '#38bdf8', header: function (w) { return 8 + (w <= 32 ? 4 : w <= 64 ? 8 : w / 8); }, payload: 0, meta: '可靠有序 · Header = 8 + mask' },
      { type: 'unreliable', name: 'UnreliableSequencedPipelineStage', short: 'Sequenced', color: '#a78bfa', header: function () { return 2; }, payload: 0, meta: '只保序不重传 · Header 2B（ushort）' },
      { type: 'sim', name: 'SimulatorPipelineStage', short: 'Simulator', color: '#fbbf24', header: function () { return 0; }, payload: 0, meta: '延迟 / 抖动 / 丢包模拟 · Header 0B' },
      { type: 'null', name: 'NullPipelineStage', short: 'Null', color: '#94a3b8', header: function () { return 0; }, payload: 0, meta: '空操作 stage · Header 0B' },
      { type: 'marker', name: 'MarkerStage（自定义示例）', short: 'Marker', color: '#f472b6', header: function () { return 1; }, payload: 0, meta: '附录自定义 stage · Header 1B' }
    ];

    function catalogEntry(type) {
      return CATALOG.filter(function (c) { return c.type === type; })[0];
    }

    root.innerHTML = demoShell('Interactive · Pipelines', 'Pipeline 组装器', 'stage 的排列顺序 = 发送顺序；接收按相反顺序执行',
      '<div class="demo-row">' +
        '<span class="demo-label">Reliable 窗口（演示 HeaderCapacity）</span>' +
        '<select class="ctrl" id="pipe-window" aria-label="Reliable 窗口大小">' +
          '<option value="32">32（默认）</option><option value="64">64</option><option value="128">128</option>' +
        '</select>' +
        '<span class="demo-pill info" id="pipe-rule">ValidateStages：Fragmentation 必须在 ReliableSequenced 之前</span>' +
      '</div>' +
      '<div class="pipe-layout">' +
        '<div>' +
          '<div class="small" style="margin-bottom:7px">点击添加到流水线（最多 8 个 stage）</div>' +
          '<div class="pipe-catalog" id="pipe-catalog"></div>' +
        '</div>' +
        '<div>' +
          '<div class="small" style="margin-bottom:7px">当前流水线（列表顺序 = 发送顺序）</div>' +
          '<div class="pipe-list" id="pipe-list"></div>' +
          '<div class="small" style="margin:12px 0 0">线格式示意（仅画 HeaderCapacity &gt; 0 的 stage）</div>' +
          '<div class="pipe-wire" id="pipe-wire"></div>' +
          '<div class="pipe-verdict" id="pipe-verdict"></div>' +
        '</div>' +
      '</div>'
    );

    var catalogEl = $('#pipe-catalog', root);
    var listEl = $('#pipe-list', root);
    var wireEl = $('#pipe-wire', root);
    var verdictEl = $('#pipe-verdict', root);
    var windowEl = $('#pipe-window', root);

    function stageInfo(entry) {
      var def = catalogEntry(entry.type);
      return {
        uid: entry.uid,
        def: def,
        header: def.header(state.windowSize)
      };
    }

    function renderCatalog() {
      var full = state.pipeline.length >= 8;
      catalogEl.innerHTML = CATALOG.map(function (def) {
        var h = def.header(state.windowSize);
        var meta = def.type === 'rel'
          ? 'Header = 8 + ' + (h - 8) + ' = ' + h + 'B @ 窗口 ' + state.windowSize + '（窗口≤32:4B，≤64:8B，>64:窗口/8）'
          : def.meta;
        return '<button type="button" class="pipe-add" data-add="' + def.type + '"' + (full ? ' disabled' : '') + '>' +
          '<span><span class="pa-name">' + escapeHtml(def.name) + '</span><span class="pa-meta">' + escapeHtml(meta) + '</span></span>' +
          '<span class="pa-plus">＋</span></button>';
      }).join('');
    }

    function render() {
      var entries = state.pipeline.map(stageInfo);
      var totalHeader = 0;
      var accumulated = [];
      entries.forEach(function (e) { accumulated.push(totalHeader); totalHeader += e.header; });

      if (!entries.length) {
        listEl.innerHTML = '<div class="pipe-empty">流水线为空：点击左侧 stage 添加。实际发送可直接用 <code>NetworkPipeline.Null</code> 或走无 pipeline 路径。</div>';
      } else {
        listEl.innerHTML = entries.map(function (e, i) {
          return '<div class="pipe-stage">' +
            '<span class="ps-idx">' + (i + 1) + '</span>' +
            '<span class="ps-dot" style="background:' + e.def.color + '"></span>' +
            '<span class="ps-info"><span class="ps-name">' + escapeHtml(e.def.name) + '</span>' +
            '<span class="ps-meta">HeaderCapacity ' + e.header + 'B · 前置 stage 已占 header ' + accumulated[i] + 'B' +
            (e.def.type === 'rel' ? ' · 窗口 ' + state.windowSize : '') + '</span></span>' +
            '<span class="ps-actions">' +
              '<button type="button" class="icon-btn" data-up="' + e.uid + '" title="上移（更早发送）" aria-label="上移"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
              '<button type="button" class="icon-btn" data-down="' + e.uid + '" title="下移（更晚发送）" aria-label="下移"' + (i === entries.length - 1 ? ' disabled' : '') + '>↓</button>' +
              '<button type="button" class="icon-btn del" data-del="' + e.uid + '" title="移除" aria-label="移除">×</button>' +
            '</span></div>';
        }).join('');
      }

      // Wire format: each stage header in send order, then payload.
      var totalForShare = Math.max(totalHeader, 1);
      var wireHtml = entries.filter(function (e) { return e.header > 0; }).map(function (e) {
        var w = Math.max(10, (e.header / (totalForShare + 40)) * 100);
        return '<span class="pw-seg" style="background:' + e.def.color + '; flex:' + e.header + ' 0 0; min-width:28px" title="' +
          escapeHtml(e.def.name) + ' Header ' + e.header + 'B">' + escapeHtml(e.def.short) + ' ' + e.header + 'B</span>';
      }).join('');
      wireEl.innerHTML = wireHtml + '<span class="pw-seg payload">应用负载 payload（受 pipeline / 驱动上限约束）</span>';

      // ValidateStages logic: last occurrence of reliable and fragmentation decides the index check.
      var reliableIndex = -1;
      var fragmentedIndex = -1;
      entries.forEach(function (e, i) {
        if (e.def.type === 'rel') reliableIndex = i;
        if (e.def.type === 'frag') fragmentedIndex = i;
      });

      var verdictClass = 'ok';
      var verdictHtml = '';
      if (!entries.length) {
        verdictClass = 'warn';
        verdictHtml = '<span class="demo-pill warn">空流水线</span><span>没有 stage 需要校验；真正发送时可使用 <code>NetworkPipeline.Null</code>。</span>';
      } else if (reliableIndex >= 0 && fragmentedIndex >= 0 && fragmentedIndex > reliableIndex) {
        verdictClass = 'bad';
        verdictHtml = '<span class="demo-pill bad">非法组合</span><span><code>ValidateStages</code> 会抛 <code>InvalidOperationException</code>：<br><code>Cannot create pipeline with ReliableSequenced followed by Fragmentation stage. Should reverse their order.</code><br>把 Fragmentation 移到 ReliableSequenced 之前即可。</span>';
      } else {
        var firstPayload = 0;
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].def.payload !== 0) { firstPayload = entries[i].def.payload; break; }
        }
        var sendOrder = entries.map(function (e) { return e.def.short; }).join(' → ');
        var recvOrder = entries.map(function (e) { return e.def.short; }).reverse().join(' → ');
        verdictHtml = '<span class="demo-pill ok">合法组合</span>' +
          '<span><strong>发送：</strong>' + escapeHtml(sendOrder) + '　<strong>接收：</strong>' + escapeHtml(recvOrder) + '<br>' +
          '<strong>累计 HeaderCapacity：</strong>' + totalHeader + ' B（各 stage HeaderCapacity 直接相加，源码没有在这里做 8B 对齐）　' +
          '<strong>payloadCapacity：</strong>' + (firstPayload ? firstPayload + ' B（取首个非 0 的 stage：' + (entries.filter(function (e) { return e.def.payload !== 0; })[0].def.type === 'frag' ? 'Fragmentation' : '自定义') + '）' : '0（各 stage 均未声明，由驱动/下层上限约束）') + '</span>';
      }
      verdictEl.className = 'pipe-verdict ' + verdictClass;
      verdictEl.innerHTML = verdictHtml;
      renderCatalog();
    }

    catalogEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-add]');
      if (!btn || btn.disabled) return;
      if (state.pipeline.length >= 8) return;
      state.pipeline.push({ uid: state.nextUid++, type: btn.dataset.add });
      render();
    });

    listEl.addEventListener('click', function (e) {
      var up = e.target.closest('[data-up]');
      var down = e.target.closest('[data-down]');
      var del = e.target.closest('[data-del]');
      var arr = state.pipeline;
      function idxOf(uid) { return arr.findIndex(function (x) { return String(x.uid) === uid; }); }
      if (up) {
        var iu = idxOf(up.dataset.up);
        if (iu > 0) { var t = arr[iu - 1]; arr[iu - 1] = arr[iu]; arr[iu] = t; render(); }
      } else if (down) {
        var id = idxOf(down.dataset.down);
        if (id >= 0 && id < arr.length - 1) { var t2 = arr[id + 1]; arr[id + 1] = arr[id]; arr[id] = t2; render(); }
      } else if (del) {
        var ix = idxOf(del.dataset.del);
        if (ix >= 0) { arr.splice(ix, 1); render(); }
      }
    });

    windowEl.addEventListener('change', function () {
      state.windowSize = parseInt(windowEl.value, 10) || 32;
      render();
    });

    // Initial example: valid Fragmentation -> ReliableSequenced
    state.pipeline.push({ uid: state.nextUid++, type: 'frag' });
    state.pipeline.push({ uid: state.nextUid++, type: 'rel' });
    render();
  }

  /* ---------------------------------------------------------------------- *
   * Demo 4: connection slot reuse
   * ---------------------------------------------------------------------- */
  function initSlotReuse(root) {
    var state;

    function fresh() {
      state = {
        slots: [
          { active: true, version: 1, name: 'A' },
          { active: true, version: 1, name: 'B' }
        ],
        nextChar: 2, // C
        tick: 0,
        logs: [],
        staleAUsed: false
      };
      log('init', '初始状态：槽位 0 = A [id0, v1]；槽位 1 = B [id1, v1]。', 'info');
    }

    function log(kind, text, cls) {
      state.tick++;
      state.logs.unshift({ t: state.tick, kind: kind, text: text, cls: cls || '' });
      if (state.logs.length > 40) state.logs.length = 40;
    }

    root.innerHTML = demoShell('Interactive · Connections', '连接槽位复用与版本隔离', 'ConnectionId = 槽位索引 + 版本号；断开不会立刻抹掉版本',
      '<div class="demo-row" id="slot-actions"></div>' +
      '<div class="slot-grid" id="slot-grid"></div>' +
      '<div class="slot-log" id="slot-log" aria-live="polite"></div>' +
      '<div class="demo-output" id="slot-note"></div>'
    );

    var actionsEl = $('#slot-actions', root);
    var gridEl = $('#slot-grid', root);
    var logEl = $('#slot-log', root);
    var noteEl = $('#slot-note', root);

    function nextName() {
      return String.fromCharCode(65 + state.nextChar++);
    }

    function connectNew() {
      var name = nextName();
      var idx = -1;
      for (var i = 0; i < state.slots.length; i++) {
        if (!state.slots[i].active) { idx = i; break; }
      }
      if (idx >= 0) {
        var slot = state.slots[idx];
        var oldV = slot.version;
        slot.version = oldV + 1;
        slot.active = true;
        slot.name = name;
        log('connect', 'Connect 新客户端 ' + name + ' → GetNewConnection 扫描到空闲槽位 ' + idx +
          '：Version ' + oldV + ' → ' + slot.version + '，返回 [' + 'id' + idx + ', v' + slot.version + ']。', 'ok');
      } else {
        idx = state.slots.length;
        state.slots.push({ active: true, version: 1, name: name });
        log('connect', 'Connect 新客户端 ' + name + ' → 没有 Disconnected 槽位：追加槽位 ' + idx + '，Version = 1，返回 [id' + idx + ', v1]。', 'info');
      }
    }

    function disconnectAt(idx) {
      var slot = state.slots[idx];
      if (!slot || !slot.active) return;
      var name = slot.name;
      slot.active = false;
      slot.name = null;
      log('disconnect', 'Disconnect(' + name + ') → 槽位 ' + idx + ' 数据被清空为默认值，State = Disconnected；Version 暂时仍为 v' + slot.version +
        '。下次复用该槽位时 Version 才会 +1。', 'warn');
    }

    function testStaleA() {
      state.staleAUsed = true;
      var slot0 = state.slots[0];
      if (!slot0.active && slot0.version === 1) {
        log('stale', '用旧 A 句柄 [id0, v1] 调用发送 → 被拒：槽位 0 版本仍是 v1，但数据已清空为默认值（State = Disconnected），状态校验失败（NetworkStateMismatch）。', 'bad');
      } else if (slot0.active && slot0.version > 1) {
        log('stale', '用旧 A 句柄 [id0, v1] 调用发送 → 被拒：槽位 0 现在属于 ' + slot0.name + '，Version = v' + slot0.version + '。ConnectionDataMap 发现 slot.Version(' + slot0.version + ') ≠ 句柄 Version(1)，返回默认值（Disconnected）→ NetworkIdMismatch。' + slot0.name + ' 的 [id0, v' + slot0.version + '] 不受影响。', 'bad');
      } else {
        log('stale', '旧 A 句柄仍有效？不会出现：A 只有在断开后才允许测试旧句柄。', 'info');
      }
    }

    function render() {
      var activeBtns = state.slots.map(function (s, i) {
        if (!s.active) return '';
        return '<button type="button" class="btn small danger" data-disconnect="' + i + '">断开 ' + escapeHtml(s.name) + '</button>';
      }).join('');
      var aDisconnected = state.slots.some(function (s, i) { return i === 0 && !s.active; }) || state.slots[0].version > 1;
      actionsEl.innerHTML =
        '<button type="button" class="btn small primary" data-connect>连接新客户端</button>' +
        activeBtns +
        '<span class="demo-sep"></span>' +
        '<button type="button" class="btn small warn" data-stale-a' + (aDisconnected ? '' : ' disabled') + '>用旧 A 句柄 [id0, v1] 发送</button>' +
        '<button type="button" class="btn small ghost" data-slot-reset>重置</button>';

      gridEl.innerHTML = state.slots.map(function (s, i) {
        if (s.active) {
          return '<div class="slot-card active">' +
            '<div class="sc-top"><span class="sc-idx">SLOT ' + i + '</span><span class="demo-pill ok">Connected</span></div>' +
            '<div class="sc-name">' + escapeHtml(s.name) + '</div>' +
            '<div class="sc-handle">ConnectionId = [id' + i + ', v' + s.version + ']</div>' +
            '<div class="sc-state">首次复用此槽位时为 v1；每次复用 Version +1</div></div>';
        }
        return '<div class="slot-card inactive">' +
          '<div class="sc-top"><span class="sc-idx">SLOT ' + i + '</span><span class="demo-pill warn">Disconnected</span></div>' +
          '<div class="sc-name" style="color:var(--faint)">空闲</div>' +
          '<div class="sc-handle">保留 Version = v' + s.version + '（等待复用）</div>' +
          '<div class="sc-state">下次 Connect 优先复用，Version 将变为 v' + (s.version + 1) + '</div></div>';
      }).join('');

      logEl.innerHTML = state.logs.map(function (l) {
        return '<div class="log-line ' + l.cls + '"><span class="log-time">#' + String(l.t).padStart(2, '0') + '</span>' + escapeHtml(l.text) + '</div>';
      }).join('');

      noteEl.innerHTML = '<strong>规则：</strong><code>GetNewConnection()</code> 先顺序扫描已有槽位，找到第一个 <code>State == Disconnected</code> 的槽位就把它的 <code>Version++</code> 并返回；没有空闲槽位才追加 <code>{ Id = Length, Version = 1 }</code>。' +
        '<code>ConnectionDataMap&lt;T&gt;</code> 读取时若 <code>slot.Version != connection.Version</code> 就返回默认值（Disconnected），所以旧句柄不会误操作新连接。' +
        '<br><span class="small">源码：<code>Runtime/ConnectionList.cs L206-224</code>、<code>Runtime/ConnectionDataMap.cs L38-71</code>、<code>Runtime/ConnectionId.cs L8-28</code>。快捷键：先点“断开 A”，再点“连接新客户端”看 C 复用槽位 0。</span>';
    }

    actionsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      if (btn.hasAttribute('data-connect')) connectNew();
      else if (btn.hasAttribute('data-stale-a')) testStaleA();
      else if (btn.hasAttribute('data-slot-reset')) { fresh(); }
      else if (btn.hasAttribute('data-disconnect')) disconnectAt(parseInt(btn.dataset.disconnect, 10));
      render();
    });

    fresh();
    render();
  }

  /* ---------------------------------------------------------------------- *
   * Demo 5: memory layout inspector
   * ---------------------------------------------------------------------- */
  function initMemoryLayout(root) {
    var state = { capacity: 4, payload: 1400 };

    root.innerHTML = demoShell('Interactive · Memory', 'PacketsQueue 内存布局检视器', '每个 slot 都按 64B 缓存行对齐，Metadata 紧贴在 Payload 之前',
      '<div class="demo-row">' +
        '<span class="demo-label">队列容量 capacity</span>' +
        '<input type="range" class="ctrl" id="mem-cap" min="1" max="8" step="1" value="4" aria-label="队列容量">' +
        '<span class="range-value" id="mem-cap-val">4</span>' +
        '<span class="demo-sep"></span>' +
        '<span class="demo-label">payloadSize</span>' +
        '<input type="range" class="ctrl" id="mem-payload" min="512" max="2048" step="4" value="1400" aria-label="负载大小" style="width:140px">' +
        '<span class="range-value" id="mem-payload-val">1400 B</span>' +
      '</div>' +
      '<div class="stat-row" id="mem-stats"></div>' +
      '<div class="small" style="margin:16px 0 5px">Payload 内存池：连续 capacity 个 slot，步长 stride = alignUp(payloadSize + 20, 64)</div>' +
      '<div id="mem-rows"></div>' +
      '<div class="small" style="margin:14px 0 3px">Endpoint 内存池：与 Payload 池分开分配，每项 NetworkEndpoint = 64 B</div>' +
      '<div class="mem-endpoints" id="mem-eps"></div>' +
      '<div class="mem-legend">' +
        '<span><i class="l-meta"></i>PacketMetadata 20 B</span>' +
        '<span><i class="l-payload"></i>Payload ' + state.payload + ' B</span>' +
        '<span><i class="l-pad"></i>Padding（对齐到 64 B）</span>' +
        '<span><i class="l-ep"></i>NetworkEndpoint 64 B / slot</span>' +
      '</div>' +
      '<div class="mem-formula" id="mem-formula"></div>' +
      '<div class="demo-output" id="mem-output"></div>'
    );

    var capEl = $('#mem-cap', root);
    var capVal = $('#mem-cap-val', root);
    var payEl = $('#mem-payload', root);
    var payVal = $('#mem-payload-val', root);
    var statsEl = $('#mem-stats', root);
    var rowsEl = $('#mem-rows', root);
    var epsEl = $('#mem-eps', root);
    var formulaEl = $('#mem-formula', root);
    var outputEl = $('#mem-output', root);
    var legend = $('.mem-legend', root);

    function render() {
      var cap = state.capacity;
      var pay = state.payload;
      var meta = 20;
      var epSize = 64;
      var cache = 64;
      var raw = pay + meta;
      var stride = alignUp(raw, cache);
      var pad = stride - raw;
      var pool = cap * stride;
      var epPool = cap * epSize;
      var total = pool + epPool;
      var overheadPerSlot = stride + epSize - pay;

      statsEl.innerHTML =
        '<div class="stat-box"><div class="sv">' + stride + ' B</div><div class="sk">slot 步长（64B 对齐）</div></div>' +
        '<div class="stat-box ' + (pad > 0 ? 'warn' : '') + '"><div class="sv">' + pad + ' B</div><div class="sk">每 slot 尾部 Padding</div></div>' +
        '<div class="stat-box"><div class="sv">' + pool + ' B</div><div class="sk">Payload 池 = ' + cap + ' × ' + stride + '</div></div>' +
        '<div class="stat-box"><div class="sv">' + total + ' B</div><div class="sk">总分配 = 池 + Endpoint 池 ' + epPool + ' B</div></div>';

      var rows = '';
      for (var i = 0; i < cap; i++) {
        rows += '<div class="mem-row">' +
          '<div class="mem-row-head"><span>slot ' + i + ' · base +' + (i * stride) + ' B</span>' +
          '<span>Metadata 20 · Payload ' + pay + ' · Padding ' + pad + ' = ' + stride + ' B</span></div>' +
          '<div class="mem-bar">' +
            '<div class="mem-seg meta" style="flex:' + meta + ' 0 0" title="PacketMetadata ' + meta + ' B">20</div>' +
            '<div class="mem-seg payload" style="flex:' + pay + ' 0 0" title="Payload ' + pay + ' B">Payload ' + pay + ' B</div>' +
            '<div class="mem-seg pad" style="flex:' + Math.max(pad, 0.001) + ' 0 0" title="Padding ' + pad + ' B">' + (pad > 0 ? pad + ' B' : '') + '</div>' +
          '</div></div>';
      }
      rowsEl.innerHTML = rows;

      var eps = '';
      for (var j = 0; j < cap; j++) {
        eps += '<div class="ep" title="Endpoint slot ' + j + ' @ +' + (j * epSize) + ' B">EP' + j + ' · 64B</div>';
      }
      epsEl.innerHTML = eps;

      formulaEl.innerHTML =
        'metadataSize = sizeof(PacketMetadata) = <span class="hl">20 B</span>　（3 × int + ConnectionId 8B）<br>' +
        'endpointSize = sizeof(NetworkEndpoint) = <span class="hl">64 B</span>　→ alignUp(64, 64) = 64 B<br>' +
        'slotStride = alignUp(payloadSize ' + pay + ' + 20, 64) = alignUp(' + raw + ', 64) = <span class="hl">' + stride + ' B</span><br>' +
        'padding = stride − (payloadSize + 20) = ' + stride + ' − ' + raw + ' = <span class="hl">' + pad + ' B</span><br>' +
        'payloadPool = capacity ' + cap + ' × ' + stride + ' = <span class="hl">' + pool + ' B</span>；endpointPool = ' + cap + ' × 64 = <span class="hl">' + epPool + ' B</span>；合计 <span class="hl">' + total + ' B</span>';

      outputEl.innerHTML = '<strong>以 slot 0 为例（base 按 64B 对齐）：</strong>' +
        'Metadata [0..' + (meta - 1) + ']，Payload [' + meta + '..' + (meta + pay - 1) + ']，Padding [' + (meta + pay) + '..' + (stride - 1) + ']；' +
        'slot ' + (cap - 1) + ' 的 Metadata 位于 +' + ((cap - 1) * stride) + ' B。' +
        '<br>每 slot 实际占用 ' + stride + ' B 载荷池 + 64 B Endpoint 池，相比纯 payload ' + pay + ' B 的额外开销为 ' + overheadPerSlot + ' B（含 20B metadata、' + pad + 'B padding 与 64B endpoint）。' +
        (pay === 1400 && cap === 4 ? '<br><span class="green-text">默认示例核对：4 × 1472 = 5888 B（Payload 池）+ 4 × 64 = 256 B（Endpoint 池）。</span>' : '');

      legend.innerHTML =
        '<span><i class="l-meta"></i>PacketMetadata 20 B</span>' +
        '<span><i class="l-payload"></i>Payload ' + pay + ' B</span>' +
        '<span><i class="l-pad"></i>Padding（对齐到 64 B）</span>' +
        '<span><i class="l-ep"></i>NetworkEndpoint 64 B / slot</span>';
    }

    capEl.addEventListener('input', function () {
      state.capacity = parseInt(capEl.value, 10) || 1;
      capVal.textContent = String(state.capacity);
      render();
    });
    payEl.addEventListener('input', function () {
      state.payload = parseInt(payEl.value, 10) || 512;
      payVal.textContent = state.payload + ' B';
      render();
    });
    render();
  }

  /* ---------------------------------------------------------------------- *
   * Demo 6: ReliableSequenced window simulator
   * ---------------------------------------------------------------------- */
  function initReliableSim(root) {
    function mapStatuses(obj) {
      var arr = [];
      for (var i = 1; i <= 8; i++) arr.push(obj[i] || { s: 'unsent', t: '' });
      return arr;
    }
    function senderMap(map) { return mapStatuses(map); }
    function recvMap(map) { return mapStatuses(map); }

    var SNAP = [
      {
        title: '初始状态',
        desc: '默认窗口 32，尚无已发送数据。发送端维护 SentPackets（Acked + AckMask）与每包计时；接收端维护 ReceivedPackets（Sequence + AckMask）以及乱序重组缓冲。',
        snd: senderMap({}),
        rcv: recvMap({}),
        acked: [],
        senderKv: ['NextSendSeq = 1', 'Acked / AckMask = 空', '窗口占用 0 / 32'],
        recvKv: ['Delivered = 无', '期望下一个序号 = 1', 'ShouldSendAck = false'],
        ackLabel: '接收端 ACK 覆盖：无',
        log: '等待应用层写入数据。'
      },
      {
        title: '发送 1–8',
        desc: '发送端把 8 个包写入 SentPackets 并生成各自的序号与发送时间。此时 8 个包都在途，等接收端 ACK；它们都在 32 的发送窗口内。',
        snd: senderMap({
          1: { s: 'inflight', t: '在途' }, 2: { s: 'inflight', t: '在途' }, 3: { s: 'inflight', t: '在途' }, 4: { s: 'inflight', t: '在途' },
          5: { s: 'inflight', t: '在途' }, 6: { s: 'inflight', t: '在途' }, 7: { s: 'inflight', t: '在途' }, 8: { s: 'inflight', t: '在途' }
        }),
        rcv: recvMap({}),
        acked: [],
        senderKv: ['Acked / AckMask = 空', '窗口占用 8 / 32', '计时器开始计时'],
        recvKv: ['Delivered = 无', '期望下一个序号 = 1', 'ShouldSendAck = false'],
        ackLabel: '接收端 ACK 覆盖：无',
        log: 'Write 为 1–8 分配序号并复制到发送缓冲；此刻还没有任何 ACK。'
      },
      {
        title: '1、2、4、5 到达；3 丢失',
        desc: '1、2 连续到达：Delivered 推进到 2，交付 payload。4、5 乱序到达（期望 3）：Read 不会交付它们，而是 SetPacket 缓存在接收缓冲并记录 ACK 信息。3 丢失。接收端发送 ACK，告知已收到 1、2、4、5（带缺口掩码）。',
        snd: senderMap({
          1: { s: 'acked', t: '已ACK' }, 2: { s: 'acked', t: '已ACK' }, 3: { s: 'lost', t: '等 RTO' }, 4: { s: 'acked', t: '已ACK' },
          5: { s: 'acked', t: '已ACK' }, 6: { s: 'inflight', t: '在途' }, 7: { s: 'inflight', t: '在途' }, 8: { s: 'inflight', t: '在途' }
        }),
        rcv: recvMap({
          1: { s: 'delivered', t: '连续交付' }, 2: { s: 'delivered', t: '连续交付' }, 3: { s: 'missing', t: '丢失' },
          4: { s: 'buffered', t: '乱序缓存' }, 5: { s: 'buffered', t: '乱序缓存' }, 6: { s: 'missing', t: '未到达' }, 7: { s: 'missing', t: '未到达' }, 8: { s: 'missing', t: '未到达' }
        }),
        acked: [1, 2, 4, 5],
        senderKv: ['Acked = 5（含 4,2,1）', '缺口：3 未确认', '6–8 仍未确认（延迟到达）'],
        recvKv: ['Delivered = 2', '期望下一个序号 = 3', '乱序缓存：4、5'],
        ackLabel: 'ACK：AckedSequenceId = 5，AckMask 标出 4、2、1；3 为缺口',
        log: '接收端 ShouldSendAck 为真 → 回 ACK。ReadAckPacket 按距离合并掩码：4、5 已确认，但 3 仍缺，所以窗口无法整体前移。'
      },
      {
        title: 'RTO 到期 → 重传 3',
        desc: '发送端 RTO 计时到期：CurrentResendTime = clamp(ResendTimeout, Min 64ms, Max 200ms)（默认配置）。GetNextSendResumeSequence 在窗口里找未确认且最早超时的序号——这里是 3，ResumeSend 从发送缓冲重发同一个包。',
        snd: senderMap({
          1: { s: 'acked', t: '已ACK' }, 2: { s: 'acked', t: '已ACK' }, 3: { s: 'resend', t: '重传中' }, 4: { s: 'acked', t: '已ACK' },
          5: { s: 'acked', t: '已ACK' }, 6: { s: 'inflight', t: '在途' }, 7: { s: 'inflight', t: '在途' }, 8: { s: 'inflight', t: '在途' }
        }),
        rcv: recvMap({
          1: { s: 'delivered', t: '连续交付' }, 2: { s: 'delivered', t: '连续交付' }, 3: { s: 'missing', t: '重传在途' },
          4: { s: 'buffered', t: '乱序缓存' }, 5: { s: 'buffered', t: '乱序缓存' }, 6: { s: 'missing', t: '未到达' }, 7: { s: 'missing', t: '未到达' }, 8: { s: 'missing', t: '未到达' }
        }),
        acked: [1, 2, 4, 5],
        senderKv: ['RTO 触发：序号 3', 'ResendTimeout 由 RTT 平滑估计', '重发不分配新序号'],
        recvKv: ['Delivered = 2', '期望下一个序号 = 3', '乱序缓存：4、5 不变'],
        ackLabel: 'ACK 覆盖仍为 1、2、4、5',
        log: '发送端请求 Update 并进入 Resume 路径；重传的 3 与 4、5 一样占用同一序号空间，接收端可据此去重。'
      },
      {
        title: '3 到达 → 连续交付到 5',
        desc: '3 到达后期望序号满足 Delivered+1：Delivered 从 2 推进到 3，随后 ResumeReceive 连续取出已缓存的 4、5，按序交付 3→4→5。接收端返回新的 ACK（确认到 5），发送端 ReleaseAcknowledgedPackets 释放 1–5 的发送缓冲。',
        snd: senderMap({
          1: { s: 'released', t: '已释放' }, 2: { s: 'released', t: '已释放' }, 3: { s: 'released', t: '已释放' }, 4: { s: 'released', t: '已释放' },
          5: { s: 'released', t: '已释放' }, 6: { s: 'inflight', t: '在途' }, 7: { s: 'inflight', t: '在途' }, 8: { s: 'inflight', t: '在途' }
        }),
        rcv: recvMap({
          1: { s: 'delivered', t: '连续交付' }, 2: { s: 'delivered', t: '连续交付' }, 3: { s: 'delivered', t: '连续交付' },
          4: { s: 'delivered', t: '缓存取出' }, 5: { s: 'delivered', t: '缓存取出' }, 6: { s: 'missing', t: '未到达' }, 7: { s: 'missing', t: '未到达' }, 8: { s: 'missing', t: '未到达' }
        }),
        acked: [1, 2, 3, 4, 5],
        senderKv: ['Acked = 5，连续掩码', '1–5 已释放', '6–8 仍在途'],
        recvKv: ['Delivered = 5', '期望下一个序号 = 6', '乱序缓存：空'],
        ackLabel: 'ACK：AckedSequenceId = 5，掩码全 1（连续确认）',
        log: '一次乱序缺口只影响 3；补上后 Delivered 连续跳过已缓存的 4、5，应用层按序收到 3、4、5，没有重复交付。'
      },
      {
        title: '6–8 到达 → 连续交付到 8',
        desc: '6、7、8 依次到达，期望序号连续推进，Delivered 从 5 到 8。ACK 确认到 8，发送端释放 6–8，本窗口内所有包都完成交付。',
        snd: senderMap({
          1: { s: 'released', t: '已释放' }, 2: { s: 'released', t: '已释放' }, 3: { s: 'released', t: '已释放' }, 4: { s: 'released', t: '已释放' },
          5: { s: 'released', t: '已释放' }, 6: { s: 'released', t: '已释放' }, 7: { s: 'released', t: '已释放' }, 8: { s: 'released', t: '已释放' }
        }),
        rcv: recvMap({
          1: { s: 'delivered', t: '连续交付' }, 2: { s: 'delivered', t: '连续交付' }, 3: { s: 'delivered', t: '连续交付' }, 4: { s: 'delivered', t: '缓存取出' },
          5: { s: 'delivered', t: '缓存取出' }, 6: { s: 'delivered', t: '连续交付' }, 7: { s: 'delivered', t: '连续交付' }, 8: { s: 'delivered', t: '连续交付' }
        }),
        acked: [1, 2, 3, 4, 5, 6, 7, 8],
        senderKv: ['Acked = 8', '窗口占用 0 / 32', '全部释放'],
        recvKv: ['Delivered = 8', '期望下一个序号 = 9', '乱序缓存：空'],
        ackLabel: 'ACK：AckedSequenceId = 8，全 1',
        log: '发送窗口继续滑动，后续序号（9 起）可复用窗口容量。'
      }
    ];

    var state = { step: 0, timer: null, playing: false };

    root.innerHTML = demoShell('Interactive · Reliable', 'ReliableSequenced 滑动窗口模拟器', '丢包 3 · 乱序 4/5 · 重传 3 · 按序交付到 8',
      '<div class="demo-row">' +
        '<button type="button" class="btn primary small" id="rel-next">下一步</button>' +
        '<button type="button" class="btn ghost small" id="rel-auto">自动播放</button>' +
        '<button type="button" class="btn ghost small" id="rel-reset">重置</button>' +
        '<span class="demo-pill info" id="rel-step">步骤 0 / 5</span>' +
        '<span class="demo-pill">WindowSize = 32（默认）</span>' +
      '</div>' +
      '<div class="rel-grid">' +
        '<div class="rel-panel">' +
          '<h4>发送端 SentPackets<span class="tag cyan">在途窗口</span></h4>' +
          '<div class="rel-cells" id="rel-sender"></div>' +
          '<div class="rel-kv" id="rel-sender-kv"></div>' +
        '</div>' +
        '<div class="rel-panel">' +
          '<h4>接收端 ReceivedPackets<span class="tag purple">交付 + 乱序缓存</span></h4>' +
          '<div class="rel-cells" id="rel-receiver"></div>' +
          '<div class="rel-kv" id="rel-recv-kv"></div>' +
        '</div>' +
      '</div>' +
      '<div class="rel-ack" id="rel-ack"></div>' +
      '<div class="demo-output" id="rel-output"></div>' +
      '<p class="demo-note">示意重点：只追踪 1–8 号包，并假设 6–8 比 3 的补发更晚到达；实际实现用位掩码与序号运算处理任意窗口（默认 32，最大 2040，>64 须为 8 的倍数）。源码：<code>Runtime/Pipelines/ReliableSequencedPipelineStage.cs</code>、<code>ReliableUtility.cs</code>、<code>ReliableAckMask.cs</code>。</p>'
    );

    var senderEl = $('#rel-sender', root);
    var receiverEl = $('#rel-receiver', root);
    var senderKvEl = $('#rel-sender-kv', root);
    var recvKvEl = $('#rel-recv-kv', root);
    var ackEl = $('#rel-ack', root);
    var outputEl = $('#rel-output', root);
    var stepEl = $('#rel-step', root);
    var nextBtn = $('#rel-next', root);
    var autoBtn = $('#rel-auto', root);
    var resetBtn = $('#rel-reset', root);

    function renderCells(el, arr, side) {
      el.innerHTML = arr.map(function (cell, i) {
        var seq = i + 1;
        var cls = cell.s || 'unsent';
        if (side === 'recv' && cls === 'unsent') cls = 'missing';
        return '<div class="rel-cell ' + cls + '" title="序号 ' + seq + '：' + escapeHtml(cell.t || '') + '">' +
          '#' + seq + '<span class="rc-sub">' + escapeHtml(cell.t || '未发送') + '</span></div>';
      }).join('');
    }

    function render() {
      var snap = SNAP[state.step];
      stepEl.textContent = '步骤 ' + state.step + ' / ' + (SNAP.length - 1);
      renderCells(senderEl, snap.snd, 'sender');
      renderCells(receiverEl, snap.rcv, 'recv');
      senderKvEl.innerHTML = snap.senderKv.map(function (k) { return '<span class="demo-pill">' + escapeHtml(k) + '</span>'; }).join('');
      recvKvEl.innerHTML = snap.recvKv.map(function (k) { return '<span class="demo-pill">' + escapeHtml(k) + '</span>'; }).join('');

      var bits = [];
      for (var n = 1; n <= 8; n++) {
        var on = snap.acked.indexOf(n) !== -1;
        bits.push('<span class="ack-bit ' + (on ? 'on' : 'off') + '" title="序号 ' + n + (on ? ' 已确认' : ' 未确认') + '">#' + n + ' ' + (on ? '1' : '0') + '</span>');
      }
      ackEl.innerHTML = '<span>' + escapeHtml(snap.ackLabel) + '</span>' + bits.join('');

      outputEl.innerHTML = '<strong>步骤 ' + state.step + ' · ' + snap.title + '</strong><br>' + snap.desc +
        '<br><span class="small">动作日志：' + escapeHtml(snap.log) + '</span>';

      nextBtn.disabled = state.step >= SNAP.length - 1;
      nextBtn.textContent = state.step >= SNAP.length - 1 ? '已完成' : (state.step === 0 ? '开始：发送 1–8' : '下一步');
      if (state.step >= SNAP.length - 1) stopAuto();
    }

    function stopAuto() {
      state.playing = false;
      if (state.timer) { window.clearTimeout(state.timer); state.timer = null; }
      autoBtn.textContent = '自动播放';
    }

    function scheduleAuto() {
      if (!state.playing) return;
      if (state.step >= SNAP.length - 1) { stopAuto(); return; }
      state.timer = window.setTimeout(function () {
        if (!state.playing) return;
        state.step = Math.min(SNAP.length - 1, state.step + 1);
        render();
        scheduleAuto();
      }, reduceMotion ? 1100 : 1700);
    }

    nextBtn.addEventListener('click', function () {
      stopAuto();
      if (state.step < SNAP.length - 1) { state.step++; render(); }
    });
    autoBtn.addEventListener('click', function () {
      if (state.playing) { stopAuto(); return; }
      if (state.step >= SNAP.length - 1) { state.step = 0; render(); }
      state.playing = true;
      autoBtn.textContent = '暂停';
      if (state.step < SNAP.length - 1) {
        state.timer = window.setTimeout(function () {
          if (!state.playing) return;
          state.step = Math.min(SNAP.length - 1, state.step + 1);
          render();
          scheduleAuto();
        }, 700);
      }
    });
    resetBtn.addEventListener('click', function () {
      stopAuto();
      state.step = 0;
      render();
    });
    render();
  }

  /* ---------------------------------------------------------------------- *
   * Bonus demo: ScheduleUpdate step-through
   * ---------------------------------------------------------------------- */
  function initLoopExplorer(root) {
    var STEPS = [
      { title: '调用 ScheduleUpdate(dependency)', text: 'NetworkDriver.ScheduleUpdate 先同步执行 UpdateLastUpdateTime()，然后根据 Bound 决定是否把更新、收包、发包三组 Job 串起来。注意 Job 链里各步骤是同一个 JobHandle 依赖链，不会并行读写同一队列。', cite: 'NetworkDriver.cs L714-735' },
      { title: 'UpdateLastUpdateTime：帧时间补偿', text: '计算 now：fixedFrameTimeMS > 0 时用 LastUpdateTime + fixedFrameTimeMS；否则用真实时钟并减去累计补偿。若 maxFrameTimeMS > 0 且本帧超时，则把超出部分累计进 UpdateTimeAdjustment，并把本帧 now 夹到 LastUpdateTime + maxFrameTimeMS，避免一次长卡顿导致超时判断跳变。', cite: 'NetworkDriver.cs L686-704' },
      { title: 'UpdateJob：清空事件 + InternalUpdate', text: 'UpdateJob 先 ClearEventQueue()（清空上一帧遗留事件与接收数据流），再执行 InternalUpdate()：先 PipelineProcessor.UpdateReceive 处理上一帧收到的 stage 发来的 Update 请求（如重传），再 UpdateSend 处理 SendUpdate 请求。这两个调用在收新包之前执行。', cite: 'NetworkDriver.cs L643-653、L750-756' },
      { title: 'ScheduleReceive：自底向上调度', text: '若已 Bound，NetworkStack.ScheduleReceive 以 i = 0 .. Layers.Length-1 依次调用各层 ScheduleReceive，依赖链串行。对默认 UDP 栈即 BottomLayer → NetworkInterfaceLayer<UDP> → AnalyticsLayer → SimpleConnectionLayer → TopLayer。', cite: 'NetworkStack.cs L325-345' },
      { title: 'TopLayer.CompleteReceiveJob：收包分流', text: '在 TopLayer 的接收 Job 中，先为握手/连接状态生成 accept/disconnect 等事件，然后遍历 ReceiveQueue：读取首字节 pipelineId，等于 0 的直接取 payload 写 Data 事件；大于 0 的交由 PipelineProcessor.Receive 处理（从最后一个 stage 往前执行，期间可按 resumeQ 重入）。完成后清空 ReceiveQueue。', cite: 'TopLayer.cs L24-117；NetworkPipeline.cs L1052-1182' },
      { title: 'ScheduleSend：Flush 后自顶向下', text: 'NetworkStack.ScheduleSend 先 driverSender.FlushPackets（把应用层 EndSend 的发送请求刷入 SendQueue），再以 i = Layers.Length-1 .. 0 反向遍历各层。每层调度前用 SetDefaultDataOffset 把累积的 packet padding 设为默认 DataOffset，保证下层 header 有空间可写。BottomLayer 最后清空 SendQueue。', cite: 'NetworkStack.cs L347-364；BottomLayer.cs L19-35' },
      { title: 'Complete 后 PopEvent 取事件', text: '主线程调用 handle.Complete() 后，事件已经按连接排入 NetworkEventQueue。用 connection.PopEvent(driver, out reader) 或 driver.PopEventForConnection 逐条读取 Data / Connect / Disconnect；下一条 ScheduleUpdate 开始时会清空未消费的事件，所以通常每帧 Complete 后应把事件取完。', cite: 'NetworkDriver.cs L73-100、L714-735' }
    ];
    var state = { step: 0 };

    root.innerHTML = demoShell('Interactive · Loop', 'ScheduleUpdate 单帧流程推演', '点击下一步观察一帧里谁先跑、谁后跑',
      '<div class="demo-row">' +
        '<button type="button" class="btn primary small" id="loop-next">下一步</button>' +
        '<button type="button" class="btn ghost small" id="loop-reset">重置</button>' +
        '<span class="demo-pill info" id="loop-pos"></span>' +
      '</div>' +
      '<div class="loop-steps" id="loop-steps"></div>' +
      '<div class="demo-output" id="loop-output"></div>'
    );
    var stepsEl = $('#loop-steps', root);
    var outputEl = $('#loop-output', root);
    var posEl = $('#loop-pos', root);
    var nextBtn = $('#loop-next', root);
    var resetBtn = $('#loop-reset', root);

    function render() {
      posEl.textContent = '步骤 ' + (state.step + 1) + ' / ' + STEPS.length;
      stepsEl.innerHTML = STEPS.map(function (s, i) {
        var cls = i === state.step ? ' active' : (i < state.step ? ' done' : '');
        return '<div class="loop-step' + cls + '"><span class="ls-n">' + String(i + 1).padStart(2, '0') + '</span><span><b>' + s.title + '</b>' + s.text + '</span></div>';
      }).join('');
      var s = STEPS[state.step];
      outputEl.innerHTML = '<strong>当前步骤：' + s.title + '</strong><br>' + s.text +
        '<br><span class="small">源码：<code>' + s.cite + '</code></span>';
      nextBtn.disabled = state.step >= STEPS.length - 1;
      nextBtn.textContent = state.step >= STEPS.length - 1 ? '本帧结束' : '下一步';
    }
    nextBtn.addEventListener('click', function () {
      if (state.step < STEPS.length - 1) { state.step++; render(); }
    });
    resetBtn.addEventListener('click', function () { state.step = 0; render(); });
    render();
  }

  /* ---------------------------------------------------------------------- *
   * Demo dispatcher
   * ---------------------------------------------------------------------- */
  var DEMOS = {
    'udp-lab': initUdpLab,
    'stack-viewer': initStackViewer,
    'pipeline-builder': initPipelineBuilder,
    'slot-reuse': initSlotReuse,
    'memory-layout': initMemoryLayout,
    'reliable-window': initReliableSim,
    'loop-explorer': initLoopExplorer
  };

  function initDemos() {
    $$('[data-demo]').forEach(function (root) {
      var fn = DEMOS[root.dataset.demo];
      if (typeof fn === 'function') {
        try { fn(root); } catch (err) {
          if (window.console && console.error) console.error('Demo init failed:', root.dataset.demo, err);
          demoNotReady(root);
        }
      }
    });
  }

  /* ---------------------------------------------------------------------- *
   * Boot
   * ---------------------------------------------------------------------- */
  function boot() {
    initSidebar();
    initDrawer();
    initSearch();
    initDemos();
    // TOC must be built before heading anchors are appended.
    var headings = initToc();
    initHeadingAnchors();
    initScrollFx(headings);
    initCodeBlocks();
    initQuizzes();
    // If sidebar is rendered after initSearch, run a fresh filter setup binding is already attached.
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
