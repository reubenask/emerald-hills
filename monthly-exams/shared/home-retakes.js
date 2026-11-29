// Retakes on the exams home page (Reuben, Nov 29 2026: "the retake should appear on both so it's easy to find").
// Students do not sign in, so a computer only knows its own tests: each test page saves its attempt in this browser
// under 'monthly-cloud-attempt-<exam id>...'. For each one this panel shows the same retake as the test page does:
// Request a Retake, waiting for the teacher (with the request code), or approved with Start Retake. It uses the same
// server calls as the test pages, so nothing here changes from month to month. A test the server says has no
// retakes is left out. iBT asks for whole sections, after Submit All only. The test pages keep their own retake box.
(function () {
  'use strict';
  const script = document.currentScript, base = new URL('../', script.src), box = document.getElementById('homeRetakes');
  if (!box || !window.MonthlyCloud) return;
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const examParts = id => String(id || '').match(/^(primary-step2|itp|ibt)(?:-([a-z]+)-(\d{4}))?$/);
  const title = id => { const m = examParts(id); return m ? { 'primary-step2': 'Primary Step 2', itp: 'TOEFL ITP', ibt: 'TOEFL iBT' }[m[1]] + (m[2] ? ' ' + m[2][0].toUpperCase() + m[2].slice(1) + ' ' + m[3] : '') : id; };
  const ibt = id => examParts(id)?.[1] === 'ibt';
  const page = id => { const m = examParts(id); return m && m[2] ? new URL(m[2] + '-' + m[3] + '/' + m[1] + '/index.html', base).href : null; };
  // The tests linked on this home page are this month's: only these offer a new request. An older test still shows
  // a request that is waiting or approved.
  const current = new Set([...document.querySelectorAll('a[href]')].map(a => {
    const p = a.href.startsWith(base.href) ? a.href.slice(base.href.length) : '', m = p.match(/^([a-z]+)-(\d{4})\/(primary-step2|itp|ibt)\//);
    return m ? m[3] + '-' + m[1] + '-' + m[2] : null;
  }).filter(Boolean));

  function tests() {
    const out = [], seen = new Set();
    let keys = []; try { keys = Object.keys(localStorage); } catch { return out; }
    for (const k of keys) {
      const m = k.match(/^monthly-cloud-attempt-((?:primary-step2|itp|ibt)(?:-[a-z]+-\d{4})?)(?:-|$)/);
      if (!m || k.includes('-retake-')) continue;
      let r; try { r = JSON.parse(localStorage.getItem(k) || 'null'); } catch { r = null; }
      if (!r?.id || seen.has(r.id)) continue; seen.add(r.id);
      out.push({ exam: m[1], id: r.id, localAttempt: r.localAttempt, name: nameFor(r.localAttempt, keys) });
    }
    // Same order as the test cards above; older months last.
    const order = [...current], at = t => { const i = order.indexOf(t.exam); return i < 0 ? order.length : i; };
    return out.sort((a, b) => at(a) - at(b));
  }
  // The student's name is in the test page's own saved booklet, which carries the same local attempt id.
  function nameFor(localAttempt, keys) {
    if (!localAttempt) return '';
    for (const k of keys) {
      if (k.startsWith('monthly-cloud-')) continue;
      try { const v = localStorage.getItem(k); if (!v || v[0] !== '{' || !v.includes(localAttempt)) continue; const s = JSON.parse(v); if (s?.attemptId === localAttempt && s.student?.name) return String(s.student.name); } catch {}
    }
    return '';
  }

  const rows = new Map(); // attempt id -> {test, el, shown, status}
  const tickRow = (type, name, value, text, checked) => '<label class="rt-tick"><input type="' + type + '" name="' + name + '" value="' + esc(value) + '"' + (checked ? ' checked' : '') + '> ' + esc(text) + '</label>';

  function draw(row, r) {
    const t = row.test, el = row.el, p = page(t.exam);
    row.status = r.status;
    el.hidden = false;
    let text, button = '', act = null;
    if (r.status === 'approved') {
      text = 'Your teacher approved a retake of ' + r.sectionTitle + '.' + (r.draft ? ' Press Start Retake to open your test, then press Start Retake under ' + r.sectionTitle + '. Your other sections stay as they are.' : ' Press Start Retake to do that section again.');
      button = 'Start Retake'; act = () => { location.href = r.draft || !p ? (p || base.href) : p + '?retake=' + encodeURIComponent(r.code) + '&section=' + encodeURIComponent(r.section); };
    } else if (r.status === 'pending') {
      text = 'Retake requested' + (r.asked ? ' for ' + r.asked : '') + '. Waiting for your teacher. Show them this code: ' + r.requestCode + '.';
      button = 'Check Approval'; act = () => check(row, true);
    } else {
      if (!current.has(t.exam)) { el.hidden = true; return; }
      // iBT retakes are whole sections, after Submit All only: its test page cannot reopen a section before then.
      if (ibt(t.exam) && r.draft) text = 'If a machine, microphone or sound problem spoils part of your test, you can ask your teacher for a retake here after you press Submit All.';
      else if (!r.sections?.length) text = 'If a machine, microphone or sound problem spoils part of your test, you can ask your teacher for a retake here once you have submitted that section.';
      else { text = (r.rejected ? 'Your teacher did not approve the retake' + (r.rejected.asked ? ' of ' + r.rejected.asked : '') + '. Ask your teacher if you are not sure why. ' : '') + 'If a machine, microphone or sound problem spoiled part of this test, you can ask your teacher for a retake.'; button = 'Request a Retake'; act = () => choices(row, r); }
    }
    el.innerHTML = '<div class="rt-head"><div><strong>' + esc(title(t.exam)) + (t.name ? ': ' + esc(t.name) : '') + '</strong><p role="status">' + esc(text) + '</p></div>' + (button ? '<button type="button">' + button + '</button>' : '') + '</div><div class="rt-choices"></div>';
    if (act) el.querySelector('button').onclick = act;
  }
  // The student ticks one section; writing and speaking also list their tasks, all ticked to start with.
  function choices(row, r) {
    const el = row.el, area = el.querySelector('.rt-choices'), button = el.querySelector('.rt-head button');
    row.choosing = true; button.hidden = true;
    area.innerHTML = '<p class="rt-q">Which part went wrong?</p>' + r.sections.map(x => tickRow('radio', 'rt-' + row.test.id, x.id, x.title, false)).join('') + '<div class="rt-tasks"></div><div class="rt-actions"><button type="button" disabled>Send Request</button><button type="button" class="rt-plain">Cancel</button></div><p class="rt-msg" role="status"></p>';
    const tasks = area.querySelector('.rt-tasks'), [send, cancel] = area.querySelectorAll('.rt-actions button'), msg = area.querySelector('.rt-msg');
    area.querySelectorAll('input[type=radio]').forEach(inp => inp.onchange = () => {
      const list = ibt(row.test.exam) ? [] : (r.tasks || []).filter(x => x.section === inp.value);
      tasks.innerHTML = list.length ? '<p class="rt-q">Which tasks? Untick the ones that worked.</p>' + list.map(x => tickRow('checkbox', 'rt-task', x.id, x.title, true)).join('') : '';
      send.disabled = false;
    });
    cancel.onclick = () => { row.choosing = false; draw(row, r); };
    send.onclick = async () => {
      const section = area.querySelector('input[type=radio]:checked')?.value, picked = [...tasks.querySelectorAll('input:checked')].map(x => x.value);
      if (!section) { msg.textContent = 'Choose the part of the test you want to retake.'; return; }
      if (tasks.querySelector('input') && !picked.length) { msg.textContent = 'Tick at least one task to retake.'; return; }
      send.disabled = true; msg.textContent = 'Sending...';
      try { const out = await MonthlyCloud.call('retake-request', { attemptId: row.test.id, section, tasks: picked }); row.choosing = false; row.shown = ''; show(row, out); }
      catch (e) { msg.textContent = e.message; send.disabled = false; }
    };
  }
  function show(row, r) {
    const shown = r.status + (r.requestCode || '') + (r.code || '') + (r.sections?.length || 0) + (r.rejected ? 'x' : '');
    if (shown === row.shown || row.choosing) return;
    row.shown = shown; draw(row, r); summary();
  }
  async function check(row, pressed) {
    const b = pressed ? row.el.querySelector('.rt-head button') : null;
    if (b) { b.disabled = true; b.textContent = 'Checking...'; }
    try { const r = await MonthlyCloud.call('retake-request-status', { attemptId: row.test.id }); if (pressed) row.shown = ''; show(row, r); }
    catch (e) {
      // "Retakes are available for Primary Step 2 and ITP only", or a test this computer no longer owns: leave it out.
      if (!row.status) { row.el.hidden = true; row.gone = true; summary(); return; }
      if (b) { b.disabled = false; b.textContent = 'Check Approval'; }
      const s = row.el.querySelector('[role=status]'); if (s && row.status === 'pending') s.textContent = 'Could not check for approval: ' + e.message + ' Press Check Approval to try again.';
    }
  }
  function summary() {
    const any = [...rows.values()].some(r => !r.el.hidden);
    box.querySelector('.rt-empty').hidden = any;
  }

  box.innerHTML = '<h2>Retakes</h2><p class="rt-empty">If a machine, microphone or sound problem spoils part of your test, you can ask your teacher for a retake. After you have started a test on this computer and submitted a section, it shows here, and also on the test page itself.</p><div class="rt-list"></div><p class="rt-teacher">Teachers: <button type="button" class="rt-plain">Approve retake requests</button></p>';
  box.hidden = false;
  box.querySelector('.rt-teacher button').onclick = () => { location.href = new URL('retake.html', base).href; };
  const list = box.querySelector('.rt-list');
  function refresh() {
    for (const t of tests()) {
      if (rows.has(t.id)) continue;
      const el = document.createElement('div'); el.className = 'rt-row'; el.hidden = true; list.append(el);
      rows.set(t.id, { test: t, el, shown: '' });
    }
    for (const row of rows.values()) if (!row.gone) check(row);
  }
  refresh();
  setInterval(() => { if (!document.hidden && [...rows.values()].some(r => r.status === 'pending')) refresh(); }, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
