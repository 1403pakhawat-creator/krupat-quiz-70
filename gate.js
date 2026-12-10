/* ประตูรหัสเข้าเว็บ
   โหมดเซิร์ฟเวอร์ (มี URL): ตรวจรหัสกับ Google Sheet — รหัสส่วนตัวใช้ได้ไม่เกิน N เครื่อง (ค่าเริ่มต้น 2), รหัสสำรองไม่จำกัดเครื่องและไม่เก็บสถิติ
   โหมดสำรอง (ไม่มี URL): ตรวจแฮชในไฟล์นี้ (ไม่จำกัดเครื่อง)
   จำเครื่อง 30 วัน และตรวจซ้ำเบื้องหลังทุกครั้งที่เปิด (ถ้ารหัสถูกปิด/เครื่องเกิน จะเด้งกลับหน้ากรอกรหัส) */
(function () {
  var URL = 'https://script.google.com/macros/s/AKfycbzKbHvlS18bfD2PRaZYYcgQ34-m_oMIf5TSeeQ-nnbjT3KKrx8wEeIE0SkvN04ot-72pQ/exec', SALT = 'krupat-2570|', HASHES = [], DAYS = 30, KEY = 'kp70_gate_v2', DKEY = 'kp70_dev_v1';
  window.KQ_GUEST = false;
  // สถิติผู้เข้าชม (ไม่เก็บชื่อ/อีเมล): vid = รหัสสุ่มประจำเบราว์เซอร์; เปิดเว็บด้วย ?me=1 ครั้งหนึ่ง = เครื่องนี้ไม่ถูกนับ (เครื่องบอส)
  function vid() { try { var v = localStorage.getItem('kq70_vid'); if (!v) { v = 'v' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('kq70_vid', v); } return v; } catch (e) { return ''; } }
  (function () {
    try {
      if (/[?&]me=1\b/.test(location.search)) localStorage.setItem('kq70_me', '1');
      if (!false || !URL || localStorage.getItem('kq70_me') || !vid()) return;   // false = false จนกว่าจะตั้ง web_stats ใน config.json (เซิร์ฟเวอร์ปี 70 ยังไม่มี action hit)
      var q = function (n) { var m = location.search.match(new RegExp('[?&]' + n + '=([^&]+)')); return m ? decodeURIComponent(m[1]) : ''; };
      var rh = ''; try { rh = document.referrer ? new window.URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
      if (rh === location.hostname) rh = '';
      var src = q('src') || q('utm_source') || (/facebook|fb\.com|fb\.me/.test(rh) ? 'facebook' : /line\.me|line-apps|lin\.ee/.test(rh) ? 'line' : /youtu/.test(rh) ? 'youtube' : /google/.test(rh) ? 'google' : /tiktok/.test(rh) ? 'tiktok' : rh ? 'other' : 'direct');
      var pg = location.pathname.split('/').pop() || 'index.html';
      new Image().src = URL + '?action=hit&vid=' + encodeURIComponent(vid()) + '&p=' + encodeURIComponent(pg) + '&src=' + encodeURIComponent(src) + '&ref=' + encodeURIComponent(rh) + '&dv=' + (/Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop') + '&sw=' + screen.width + 'x' + screen.height + '&lg=' + encodeURIComponent((navigator.language || '').slice(0, 10));
    } catch (e) {}
  })();

  var CLAIMK = (location.search.match(/[?&]k=([A-Za-z0-9]{8,64})/) || [])[1] || '';   // ลิงก์ลับสำหรับขอรหัส: ไม่มี ?k=... ก็ไม่เห็นลิงก์ขอรหัส/กู้รหัส (ดู claim_free.gs CLAIM_KEY)
  function dev() { try { var d = localStorage.getItem(DKEY); if (!d) { d = 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(DKEY, d); } return d; } catch (e) { return 'tmp' + Math.random().toString(36).slice(2); } }
  function saved() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.t && Date.now() - v.t < DAYS * 864e5) return v; } catch (e) {} return null; }
  function sha(s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }); }
  function oldpid() { try { var p = localStorage.getItem('kp70_pid') || ''; return /^p[a-z0-9]{6,40}$/.test(p) ? p : ''; } catch (e) { return ''; } }
  function needAdopt() { try { return !/^c[0-9a-f]{20}$/.test(localStorage.getItem('kp70_pid') || ''); } catch (e) { return false; } }
  function adopt(r) {   // รหัสส่วนตัว: ใช้รหัสผู้เล่นที่เซิร์ฟเวอร์สร้างจากรหัสสมาชิก (คะแนน/ชื่อตามตัวไปทุกเครื่อง) ส่วนรหัสสำรองไม่แตะ
    try {
      if (!r || !r.ok || r.guest || !/^c[0-9a-f]{20}$/.test(r.pid || '')) return;
      localStorage.setItem('kp70_pid', r.pid);
      if (r.nick && !localStorage.getItem('kp70_name')) localStorage.setItem('kp70_name', String(r.nick).slice(0, 20));
    } catch (e) {}
  }
  function check(code) {   // -> Promise<{ok,guest,reason,max,pid,nick}>
    if (URL) return fetch(URL + '?action=login&code=' + encodeURIComponent(code) + '&device=' + encodeURIComponent(dev()) + (oldpid() ? '&oldpid=' + encodeURIComponent(oldpid()) : '') + (needAdopt() ? '&adopt=1' : '')).then(function (r) { return r.json(); });
    return sha(SALT + code).then(function (h) { for (var i = 0; i < HASHES.length; i++) if (HASHES[i].h === h) return { ok: true, guest: !!HASHES[i].g }; return { ok: false, reason: 'invalid' }; });
  }
  function logoutBtn(code) {   // ปุ่มเล็กมุมขวาล่างทุกหน้า: กด 2 ครั้งเพื่อยืนยัน -> คืนโควตาเครื่องที่เซิร์ฟเวอร์ + ล้างรหัสที่จำไว้ในเครื่องนี้
    function add() {
      if (!document.body || document.getElementById('kqlogout')) return;
      var b = document.createElement('button'); b.id = 'kqlogout'; b.type = 'button'; b.textContent = 'ออกจากระบบ';
      b.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:9990;font:600 12px Sarabun,system-ui,sans-serif;padding:6px 12px;border-radius:999px;border:1px solid rgba(120,120,120,.5);background:rgba(20,20,30,.78);color:#fff;opacity:.75;cursor:pointer';
      var armed = false, t = null;
      b.onclick = function () {
        if (!armed) { armed = true; b.textContent = 'กดอีกครั้งเพื่อออกจากระบบ'; b.style.background = '#c4155f'; b.style.opacity = '1'; t = setTimeout(function () { armed = false; b.textContent = 'ออกจากระบบ'; b.style.background = 'rgba(20,20,30,.78)'; b.style.opacity = '.75'; }, 3500); return; }
        clearTimeout(t); b.disabled = true; b.textContent = 'กำลังออกจากระบบ...';
        var done = function () { try { ['kp70_gate_v2', 'kp70_pid', 'kp70_name', 'kq70_claimed'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} location.reload(); };
        if (URL) fetch(URL + '?action=logout&code=' + encodeURIComponent(code) + '&device=' + encodeURIComponent(dev())).then(done, done); else done();
      };
      document.body.appendChild(b);
    }
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  }
  var s = saved();
  if (s) {
    window.KQ_GUEST = !!s.g; banner(); logoutBtn(s.c);
    check(s.c).then(function (r) { adopt(r); if (r && r.ok === false && /invalid|revoked|limit/.test(r.reason || '')) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } }).catch(function () {});
    return;
  }
  document.documentElement.style.overflow = 'hidden';
  var ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0f0d09;display:flex;overflow-y:auto;padding:20px;font-family:Sarabun,system-ui,sans-serif';
  ov.innerHTML = '<div style="margin:auto;background:#1a160e;border:2px solid #c99a2c;border-radius:16px;max-width:380px;width:100%;padding:26px 22px;text-align:center;color:#f6efdc;box-shadow:0 10px 40px rgba(0,0,0,.5)">' +
    '<h2 style="margin:6px 0 4px;color:#eec35a;font-size:1.4rem">คอร์ส VIP70</h2>' +
    '<p style="margin:0 0 14px;color:#bcae85;font-size:.95rem">กรอกรหัสสมาชิกเพื่อเข้าใช้งาน</p>' +
    '<input id="kqcode" autocomplete="off" autocapitalize="characters" placeholder="เช่น KP-AB12-CD34" style="width:100%;box-sizing:border-box;font:inherit;font-size:1.15rem;text-align:center;letter-spacing:1px;padding:12px;border-radius:12px;border:2px solid #aab4d4;background:#fff;color:#111;text-transform:uppercase">' +
    '<button id="kqgo" style="margin-top:12px;width:100%;font:inherit;font-weight:700;font-size:1.1rem;padding:12px;border:0;border-radius:12px;background:#eec35a;color:#1c1403;cursor:pointer">เข้าสู่ระบบ</button>' +
    '<p id="kqmsg" style="min-height:1.4em;margin:10px 0 0;color:#ff9a8f;font-size:.9rem"></p>' +
    (URL ? '<p style="margin:12px 0 0"><a id="kqclaim" href="#" style="color:#eec35a;font-size:.95rem;font-weight:700">โอนแล้ว? แนบสลิปรับรหัสทันที</a></p>' +
      '<p style="margin:8px 0 0"><a id="kqforgot" href="#" style="color:#bcae85;font-size:.85rem">ลืมรหัส? กู้รหัสด้วยอีเมล</a></p>' : '<p style="margin:6px 0 0;color:#bcae85;font-size:.8rem">ลืมรหัส? ติดต่อทีมงานครูพัดเพื่อขอรหัสใหม่</p>') + '</div>';
  var mounted = false;
  function mount() {
    if (mounted || !document.body) return; mounted = true; document.body.appendChild(ov);
    var inp = ov.querySelector('#kqcode'), msg = ov.querySelector('#kqmsg'), btn = ov.querySelector('#kqgo');
    function finishLogin(c, r) {
      try { localStorage.setItem(KEY, JSON.stringify({ c: c, g: r.guest ? 1 : 0, t: Date.now() })); } catch (e) {}
      adopt(r); window.KQ_GUEST = !!r.guest; ov.remove(); document.documentElement.style.overflow = ''; banner(); logoutBtn(c);
      window.dispatchEvent(new Event('kq-unlocked'));
    }
    try { var kc = localStorage.getItem('kq70_claimed'); if (kc) inp.value = kc; } catch (e) {}   // รหัสที่เพิ่งรับจากสลิป (กันปิดหน้าก่อนจด)
    function go() {
      var c = inp.value.trim().toUpperCase().replace(/\s+/g, '');
      if (!c) { msg.textContent = 'กรอกรหัสก่อนนะคะ'; return; }
      btn.disabled = true; msg.textContent = 'กำลังตรวจสอบ...';
      check(c).then(function (r) {
        btn.disabled = false;
        if (!r || !r.ok) {
          var why = r && r.reason;
          msg.textContent = why === 'limit' ? 'รหัสนี้ถูกใช้ครบ ' + (r.max || 2) + ' เครื่องแล้ว ติดต่อทีมงานเพื่อรีเซ็ตเครื่อง' : why === 'revoked' ? 'รหัสนี้ถูกปิดการใช้งานแล้ว ติดต่อทีมงาน' : 'รหัสไม่ถูกต้อง ลองใหม่อีกครั้ง';
          return;
        }
        finishLogin(c, r);
      }).catch(function () { btn.disabled = false; msg.textContent = 'เชื่อมต่อไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่'; });
    }
    btn.onclick = go; inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); e.stopPropagation(); });
    setTimeout(function () { inp.focus(); }, 50);
    var cl = ov.querySelector('#kqclaim'), card = ov.firstChild, home = card.innerHTML;
    if (cl) cl.onclick = function (e) { e.preventDefault(); claimView(); };
    var fg = ov.querySelector('#kqforgot'); if (fg) fg.onclick = function (e) { e.preventDefault(); claimView('recover'); };

    // ---- ขอรหัสด้วยสลิป: กรอกอีเมล + แนบสลิป -> ระบบตรวจ -> ส่งรหัสเข้าอีเมล ----
    function claimView(mode) {
      var rc = mode === 'recover';
      var fs = 'width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:11px;border-radius:12px;border:2px solid #aab4d4;background:#fff;color:#111;margin-top:8px';
      card.innerHTML = '<div style="font-size:38px">🧾</div><h2 style="margin:6px 0 4px;color:#eec35a;font-size:1.3rem">' + (rc ? 'กู้รหัสด้วยอีเมล' : 'รับรหัสทันที') + '</h2>' +
        '<p style="margin:0 0 8px;color:#bcae85;font-size:.9rem">' + (rc ? 'กรอกอีเมลที่เคยใช้รับรหัส ระบบจะแสดงรหัสเดิมของคุณให้ทันที (ไม่ต้องแนบสลิป)' : 'ยอดโอนต้องตรงตามราคาแพ็กที่เลือก (1,699 / 1,499 / 999 บาท) กรอกชื่อจริง อีเมล แล้วแนบสลิป ระบบตรวจผ่านจะแสดงรหัสให้ทันที') + '</p>' +
        (rc ? '<input id="kqnm" type="hidden" value="">' : '<input id="kqnm" autocomplete="name" placeholder="ชื่อจริง นามสกุลจริง (ตามสลิปโอนเงิน)" style="' + fs + '">') +
        '<input id="kqem" type="email" autocomplete="email" autocapitalize="none" placeholder="' + (rc ? 'อีเมลที่เคยใช้รับรหัส' : 'อีเมล (ไว้ติดต่อ/กู้รหัส)') + '" style="' + fs + '">' +
        (rc ? '<input id="kqsl" type="hidden">' : '<label style="display:block;margin-top:8px;color:#bcae85;font-size:.85rem;text-align:left">รูปสลิปการโอน (บังคับ)</label>' +
        '<input id="kqsl" type="file" accept="image/*" style="width:100%;color:#fff3cf;font-size:.95rem;border:1px dashed #c9a227;border-radius:10px;padding:10px;box-sizing:border-box">') +
        '<button id="kqsend" style="margin-top:12px;width:100%;font:inherit;font-weight:700;font-size:1.05rem;padding:12px;border:0;border-radius:12px;background:#eec35a;color:#1c1403;cursor:pointer">' + (rc ? 'กู้รหัสของฉัน' : 'รับรหัส') + '</button>' +
        '<button id="kqrev" style="display:none;margin-top:8px;width:100%;font:inherit;font-weight:700;padding:11px;border:2px solid #eec35a;border-radius:6px;background:transparent;color:#eec35a;cursor:pointer">ส่งให้ทีมงานตรวจสลิป</button>' +
        '<p id="kqcm" style="min-height:1.4em;margin:10px 0 0;color:#ff9a8f;font-size:.9rem;white-space:pre-line"></p>' +
        '<p style="margin:4px 0 0"><a id="kqback" href="#" style="color:#bcae85;font-size:.85rem">← กลับไปกรอกรหัส</a></p>';
      var em = card.querySelector('#kqem'), nm = card.querySelector('#kqnm'), fl = card.querySelector('#kqsl'),
          sd = card.querySelector('#kqsend'), rv = card.querySelector('#kqrev'), cm = card.querySelector('#kqcm'), img = null;
      card.querySelector('#kqback').onclick = function (e) { e.preventDefault(); card.innerHTML = home; mounted = false; ov.remove(); mount(); };
      [em, nm].forEach(function (i) { i.addEventListener('keydown', function (e) { e.stopPropagation(); }); });
      function say(t, ok) { cm.style.color = ok ? '#7ee2a0' : '#ff9a8f'; cm.textContent = t; }
      function shrink(file) {   // ย่อรูปเป็น JPEG ไม่เกิน 1400px ก่อนส่ง
        return new Promise(function (res, rej) {
          var r = new FileReader();
          r.onerror = rej;
          r.onload = function () {
            var im = new Image();
            im.onerror = function () { rej(new Error('img')); };
            im.onload = function () {
              var k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas');
              c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
              c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
              res(c.toDataURL('image/jpeg', 0.85));
            };
            im.src = r.result;
          };
          r.readAsDataURL(file);
        });
      }
      function post(action) {
        return fetch(URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: action, key: CLAIMK, email: em.value.trim(), name: nm.value.trim(), image: img, vid: vid() }) }).then(function (r) { return r.json(); });
      }
      function after(r) {
        sd.disabled = false; rv.disabled = false;
        say(r.message || 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง', !!r.ok);
        rv.style.display = r.canReview ? 'block' : 'none';
        if (r.ok && (r.status === 'issued' || r.status === 'recovered') && r.code) { codeView(r.code, r.mailed, r.status === 'recovered', r.deliver); return; }
        if (r.ok && (r.status === 'issued' || r.status === 'resent')) { sd.style.display = 'none'; }
      }
      function linkList(d) {   // ลิงก์ไฟล์/จัดส่ง/กลุ่ม ตามโปรที่จ่าย (เซิร์ฟเวอร์ส่งมาใน r.deliver)
        var items = (d.files || []).map(function (f) { return ['📄 ' + f.t, f.u]; });
        if (d.shipForm) items.unshift(['📮 แจ้งที่อยู่จัดส่งหนังสือ (รอประมาณ 60 วัน)', d.shipForm]);
        if (d.lineBook) items.splice(1, 0, ['💬 เข้ากลุ่มไลน์ พรีออเดอร์หนังสือ (รหัสเข้ากลุ่ม ' + (d.bookPass || '') + ')', d.lineBook]);
        if (d.lineVip) items.push(['💬 กลุ่มไลน์ VIP70 แจ้งข่าวติว 70', d.lineVip]);
        if (d.lineMedia) items.push(['🎁 กลุ่มสื่อตลอดชีพ', d.lineMedia]);
        var box = document.createElement('div'); box.style.cssText = 'margin-top:12px;text-align:left';
        box.innerHTML = '<p style="margin:0;color:#eec35a;font-size:.9rem;font-weight:700">กดเปิดและเก็บลิงก์ก่อนเข้าใช้งานนะครับ 👇</p>';
        items.forEach(function (it) {
          if (!it[1]) return;
          var a = document.createElement('a'); a.href = it[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = it[0];
          a.style.cssText = 'display:block;margin-top:8px;padding:10px 12px;border-radius:10px;background:#fff;color:#111;font-weight:700;font-size:.9rem;text-decoration:none';
          box.appendChild(a);
        });
        return box;
      }
      function codeView(code, mailed, recovered, deliver) {
        try { localStorage.setItem('kq70_claimed', code); } catch (e) {}
        card.innerHTML = '<div style="font-size:42px">🎉</div><h2 style="margin:6px 0 4px;color:#eec35a;font-size:1.3rem">' + (recovered ? 'พบรหัสของคุณแล้ว!' : 'รับรหัสสำเร็จ!') + '</h2>' +
          '<p style="margin:0 0 8px;color:#bcae85;font-size:.9rem">รหัสเข้าใช้งานของคุณ (จดหรือกดคัดลอกเก็บไว้นะคะ)</p>' +
          '<div id="kqcode2" style="background:#fff;color:#111;border-radius:12px;padding:12px;font-size:1.5rem;font-weight:800;letter-spacing:2px;border:3px solid #ffd02e;user-select:all">' + code + '</div>' +
          '<button id="kqcp" style="margin-top:10px;width:100%;font:inherit;font-weight:700;padding:11px;border:2px solid #eec35a;border-radius:6px;background:transparent;color:#eec35a;cursor:pointer">📋 คัดลอกรหัส</button>' +
          '<button id="kqenter" style="margin-top:8px;width:100%;font:inherit;font-weight:700;font-size:1.1rem;padding:12px;border:0;border-radius:12px;background:#eec35a;color:#1c1403;cursor:pointer">เข้าใช้งานเลย ▶</button>' +
          '<p id="kqem2" style="min-height:1.3em;margin:8px 0 0;color:#7ee2a0;font-size:.85rem">' + (mailed ? 'ส่งสำเนาเข้าอีเมลแล้ว' : '') + '</p>' +
          '<p style="margin:2px 0 0;color:#bcae85;font-size:.78rem">รหัสนี้ใช้ได้ 5 เครื่อง โปรดอย่าส่งต่อให้ผู้อื่น</p>';
        var m2 = card.querySelector('#kqem2');
        if (deliver) card.insertBefore(linkList(deliver), card.querySelector('#kqenter'));
        card.querySelector('#kqcp').onclick = function () {
          var done = function () { m2.textContent = 'คัดลอกแล้ว ✅'; };
          try { navigator.clipboard.writeText(code).then(done, function () { m2.textContent = 'กดค้างที่รหัสแล้วคัดลอกเองได้เลย'; }); } catch (e) { m2.textContent = 'กดค้างที่รหัสแล้วคัดลอกเองได้เลย'; }
        };
        card.querySelector('#kqenter').onclick = function (ev) {
          ev.target.disabled = true; m2.style.color = '#ff9a8f'; m2.textContent = 'กำลังเข้าสู่ระบบ...';
          check(code).then(function (r) { if (r && r.ok) finishLogin(code, r); else { ev.target.disabled = false; m2.textContent = 'เข้าระบบไม่สำเร็จ ลองกรอกรหัสด้านบนอีกครั้ง'; } }).catch(function () { ev.target.disabled = false; m2.textContent = 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'; });
        };
      }
      function fail() { sd.disabled = false; rv.disabled = false; say('เชื่อมต่อไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่', false); }
      sd.onclick = function () {
        if (!rc && nm.value.trim().split(/\s+/).filter(function (w) { return w.length >= 2; }).length < 2) { say('กรอกชื่อจริงและนามสกุลจริง (คั่นด้วยเว้นวรรค) ตามที่ใช้โอนเงินก่อนนะคะ', false); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())) { say('กรอกอีเมลให้ถูกต้องก่อนนะคะ', false); return; }
        if (!rc && !fl.files[0]) { say('แนบรูปสลิปก่อนนะคะ', false); return; }
        sd.disabled = true; say(rc ? 'กำลังค้นหารหัส...' : 'กำลังตรวจสลิป...', true);
        if (rc) { post('recover').then(after).catch(fail); return; }
        shrink(fl.files[0]).then(function (d) { img = d; return post('claim'); }).then(after).catch(fail);
      };
      rv.onclick = function () {
        if (!img) { say('แนบสลิปก่อนนะคะ', false); return; }
        rv.disabled = true; say('กำลังส่ง...', true);
        post('claim_review').then(after).catch(fail);
      };
    }
  }
  document.addEventListener('DOMContentLoaded', mount); mount();
  function banner() {
    if (!window.KQ_GUEST) return;
    var b = document.createElement('div');
    b.textContent = '⚠️ โหมดรหัสสำรอง: ไม่บันทึกสถิติ สมุดข้อผิด และอันดับ';
    b.style.cssText = 'position:sticky;top:0;z-index:9999;background:#ffd740;color:#3a2a00;text-align:center;font:600 .9rem Sarabun,system-ui,sans-serif;padding:6px';
    function add() { if (document.body) document.body.insertBefore(b, document.body.firstChild); }
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  }
})();
