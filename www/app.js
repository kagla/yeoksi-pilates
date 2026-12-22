// 문의를 화면 이동 없이 보낸다. 실패하면 쓴 내용이 그대로 남는다.
(function () {
  var form = document.getElementById('form'), say = document.getElementById('say'), done = document.getElementById('done');
  if (!form || !window.fetch || !window.AbortController) return;
  var button = form.querySelector('button'), label = button.textContent, busy = false;

  // 같은 문의를 다시 눌러도 메일이 두 통 가지 않게 하는 표. 내용을 고치면 새로 만든다.
  function newToken() {
    var bytes = crypto.getRandomValues(new Uint8Array(16));
    form.elements.token.value = Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  newToken();
  form.addEventListener('input', function () { if (!busy) newToken(); });

  function fail(message) {
    say.textContent = message + ' 쓰신 내용은 그대로 있습니다.';
    say.hidden = false;
    say.scrollIntoView({ block: 'nearest' });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (busy) return;
    var body = new FormData(form), stop = new AbortController();
    var timer = setTimeout(function () { stop.abort(); }, 80000);
    busy = true; button.disabled = true; button.textContent = '보내는 중입니다'; say.hidden = true;
    form.querySelectorAll('input,textarea,select').forEach(function (el) { el.disabled = true; });
    fetch(form.getAttribute('action'), { method: 'POST', body: body, headers: { Accept: 'application/json' }, signal: stop.signal })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.ok !== true || !data.number) { fail(data.message || '보내지 못했습니다.'); return; }
        document.getElementById('number').textContent = data.number;
        form.reset(); newToken(); form.hidden = true; done.hidden = false; done.focus();
      })
      .catch(function () { fail('접수됐는지 확인하지 못했습니다. 다시 보내기를 눌러주세요. 이미 접수됐다면 두 번 가지 않습니다.'); })
      .finally(function () {
        clearTimeout(timer); busy = false; button.disabled = false; button.textContent = say.hidden ? label : '다시 보내기';
        form.querySelectorAll('input,textarea,select').forEach(function (el) { el.disabled = false; });
      });
  });
  document.getElementById('again').addEventListener('click', function () { done.hidden = true; form.hidden = false; form.elements.name.focus(); });
})();

// 기구와 경험에 맞는 첫 동작 보여주기. 글자를 먼저 보여준 뒤에 3D를 불러오고, 문제가 생기면 사진으로 바꾼다.
(function () {
  var TOOLS = [['리포머', 'reformer'], ['캐딜락', 'cadillac'], ['체어', 'chair']], HOWS = [['처음이에요', 'first'], ['쉬었다 다시', 'again'], ['꾸준히 했어요', 'used']];
  // 기구마다 동작 이름, 설명, 거는 스프링 수. 스프링 수를 바꾸면 src/scene.src.js 의 MOVES 도 고친다.
  var MOVES = {
    reformer: { first: ['발로 밀기', '누워서 발판을 밉니다. 스프링이 판을 잡아 주어 천천히 돌아옵니다.', 4], again: ['줄에 발 걸기', '두 다리를 내렸다 올립니다. 골반이 흔들리지 않는지 봅니다.', 3], used: ['엎드려 밀기', '손은 봉, 발은 판 위에 둡니다. 판이 달아나지 않게 버팁니다.', 2] },
    cadillac: { first: ['등 내려놓기', '봉을 잡고 뒤로 눕습니다. 스프링이 무게를 나눠 듭니다.', 2], again: ['다리 걸고 내리기', '스프링에 두 발을 걸고 다리를 내립니다. 허리가 뜨지 않게 합니다.', 2], used: ['브이 자로 앉기', '누운 자리에서 상체와 다리를 함께 듭니다. 한 개만 겁니다.', 1] },
    chair: { first: ['앉아서 누르기', '두 발로 발판을 누릅니다. 올라올 때 더 천천히 합니다.', 2], again: ['한 발로 누르기', '서서 한 발만 씁니다. 서 있는 다리도 함께 일합니다.', 1], used: ['밟고 올라서기', '발판을 딛고 몸을 들어 올립니다. 스프링이 밀어 올려 줍니다.', 3] }
  };
  var COLORS = ['#e23d32', '#2f66d0', '#f2b72c', '#3f9b5a'], CLASS = { first: '첫 수업', again: '혼자', used: '둘이서' };
  var root = document.documentElement, $ = function (id) { return document.getElementById(id); }, canvas = $('cv'), form = $('form'), message = form.elements.message, scene = null, t = 0, h = 0, near = false, filled = '';
  function add(box, text, go) { var b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', go); box.appendChild(b); }
  TOOLS.forEach(function (x, i) { add($('tools'), x[0], function () { t = i; near = true; draw(); }); });
  HOWS.forEach(function (x, i) { add($('hows'), x[0], function () { h = i; near = true; draw(); }); });
  function draw() {
    [['tools', t], ['hows', h]].forEach(function (x) { Array.from($(x[0]).children).forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === x[1])); }); });
    var m = MOVES[TOOLS[t][1]][HOWS[h][1]]; $('mname').textContent = m[0]; $('mtext').textContent = m[1]; $('mspring').textContent = '스프링 ' + m[2] + '개';
    $('dots').textContent = ''; for (var i = 0; i < m[2]; i++) { var s = document.createElement('i'); s.style.background = COLORS[i]; $('dots').appendChild(s); }
    if (scene) scene.set(TOOLS[t][1], HOWS[h][1], near); $('all').hidden = !scene || !near;
  }
  $('all').addEventListener('click', function () { near = false; scene.all(); $('all').hidden = true; });
  $('book').addEventListener('click', function () {
    var how = HOWS[h][1], text = '기구: ' + TOOLS[t][0] + '\n경험: ' + HOWS[h][0] + '\n동작: ' + MOVES[TOOLS[t][1]][how][0] + '\n올 수 있는 때: ';
    if (!message.value || message.value === filled) { message.value = filled = text; form.elements.kind.value = CLASS[how]; message.dispatchEvent(new Event('input', { bubbles: true })); }
    $('ask').scrollIntoView();
  });
  // 미리 채운 글에 올 수 있는 때를 적지 않으면 보내지 않는다.
  function check() { message.setCustomValidity(/올 수 있는 때:\s*$/.test(message.value) ? '올 수 있는 때를 적어 주세요.' : ''); }
  message.addEventListener('input', check); form.addEventListener('reset', function () { setTimeout(check); });
  $('dock').hidden = false; draw();   // 고르는 칸은 3D가 없어도 쓸 수 있다.
  function flat() { scene = null; $('all').hidden = true; root.classList.remove('d3'); }
  if (!root.classList.contains('d3')) return;
  function load() {
    var font = document.fonts ? Promise.race([document.fonts.load('700 40px Sunflower', '스물넷').catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })]) : null;
    Promise.all([import('./scene.js'), font]).then(function (all) { return all[0].start(canvas, { still: matchMedia('(prefers-reduced-motion: reduce)').matches, onLost: flat, sign: '스물넷' }); }).then(function (s) { scene = s; draw(); canvas.classList.add('on'); }).catch(flat);
  }
  if (document.readyState === 'complete') load(); else addEventListener('load', load);
})();

// 엑셀 파일이나 구글 시트에 적은 가격과 소식을 보여준다. 읽지 못하면 index.html 에 적힌 내용이 그대로 남는다.
(function () {
  if (!window.fetch) return;
  var last = '';
  // 시트에 적힌 글은 태그로 해석하지 않고 글자로만 넣는다.
  function add(parent, tag, text, name) {
    var el = document.createElement(tag);
    if (text) el.textContent = text;
    if (name) el.className = name;
    parent.appendChild(el);
    return el;
  }
  function drawMenu(items) {
    var box = document.getElementById('ct'), groups = {}; box.textContent = '';
    items.forEach(function (item) {
      var name = item.group || '수업', list = groups['$' + name];
      if (!list) { var one = add(box, 'article'); add(one, 'h3', name); list = groups['$' + name] = add(one, 'ul'); }
      var li = add(list, 'li'), price = item.soldout ? '지금은 받지 않습니다' : /^[\d,]+$/.test(item.price) ? Number(item.price.replace(/,/g, '')).toLocaleString('ko-KR') + '원' : item.price;
      add(li, 'b', item.name); add(li, 'span', item.text, 'd'); add(li, 'span', price, 'p');
    });
  }
  function drawNews(items) {
    var section = document.getElementById('news'), box = section.querySelector('.two > div'), notice = document.getElementById('notice'), top = null;
    box.textContent = ''; section.hidden = !items.length;
    document.querySelector('header nav a[href="#news"]').hidden = !items.length;
    items.forEach(function (item) {
      var one = add(box, 'details'), head = add(one, 'summary', item.title);
      if (item.date) add(head, 'span', item.date);
      if (item.text) add(one, 'p', item.text);
      if (item.top && !top) top = { title: item.title, one: one };
    });
    notice.hidden = !top;
    if (top) { notice.textContent = top.title; notice.onclick = function () { top.one.open = true; }; }
  }
  function draw(data) {
    var now = JSON.stringify([data.menu, data.news]);
    if (now !== last) { last = now; if (data.menu) drawMenu(data.menu); if (data.news) drawNews(data.news); }
    return data;
  }
  function read(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(draw); }
  // 읽어 둔 내용을 먼저 보여준다. 구글 시트를 쓰고 1분이 지난 것이면 시트를 다시 읽는다.
  read('content.php').then(function (data) { if (data.more) return read('content.php?refresh=1'); }).catch(function () {});
})();
