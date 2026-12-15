/*
  EIC × MoMAG — shared UI behaviour (window.UI)
  Loaded after components.css is in place. No dependencies.

    UI.icon(name)                     inline SVG string
    UI.store.get/set/remove(key)      localStorage, never throws
    UI.session.get/set/remove(key)    sessionStorage, never throws
    UI.agent.load() / UI.agent.save() remembered agent code + location (this device)
    UI.phone.normalize(text)          "0551234567" or "" (accepts +233, spaces, dashes)
    UI.money.parse(text)              {ok, value} or {ok:false, reason}
    UI.dialog.open(dlg, trigger)      showModal + remember the trigger
    UI.dialog.close(dlg, opts)        close and return focus to the trigger (opts.restoreFocus:false to skip)
    UI.dialog.panel(dlg, name)        show one [data-panel] and hide the others
    UI.dialog.wire(dlg)               Esc, backdrop click and [data-close] buttons
    UI.stepper(ol, labels)            connected stepper -> {set(index)}
    UI.radioGroup(el)                 arrow keys + roving tabindex for role="radio" buttons
    UI.commissionHref(product, n)     link to the commission tool with product and premium filled
    UI.enhanceSelect(select, opts)    searchable combobox on top of a native <select>
*/
(function(){
  'use strict';

  var SVG = function(body, extra){
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'+(extra||'')+'>'+body+'</svg>';
  };
  var icons = {
    arrow:  SVG('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    back:   SVG('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    check:  SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    close:  SVG('<path d="M6 6l12 12M18 6L6 18"/>'),
    caret:  SVG('<path d="M6 9l6 6 6-6"/>'),
    info:   SVG('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    alert:  SVG('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'),
    print:  SVG('<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="6" rx="1"/>'),
    calc:   SVG('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'),
    spin:   SVG('<path d="M12 3a9 9 0 1 0 9 9"/>', ' class="ui-spin"'),
    whatsapp: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.3-.15-1.263-.465-2.403-1.485-.888-.795-1.484-1.77-1.66-2.07-.174-.3-.019-.465.13-.615.136-.135.301-.345.451-.52.146-.181.194-.301.297-.497.1-.21.05-.375-.025-.524-.075-.15-.672-1.62-.922-2.206-.24-.584-.487-.51-.672-.51-.172-.015-.371-.015-.571-.015-.2 0-.523.074-.797.359-.273.3-1.045 1.02-1.045 2.475s1.07 2.865 1.219 3.075c.149.195 2.105 3.195 5.1 4.485.714.3 1.27.48 1.704.629.714.227 1.365.195 1.88.121.574-.091 1.767-.721 2.016-1.426.255-.69.255-1.29.18-1.425-.074-.135-.27-.21-.57-.345m-5.446 7.443h-.016c-1.77 0-3.524-.48-5.055-1.38l-.36-.214-3.75.975 1.005-3.645-.239-.375c-.99-1.576-1.516-3.391-1.516-5.26 0-5.445 4.455-9.885 9.942-9.885 2.654 0 5.145 1.035 7.021 2.91 1.875 1.859 2.909 4.35 2.909 6.99-.004 5.444-4.46 9.885-9.935 9.885M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.893c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652c1.746.943 3.71 1.444 5.71 1.447h.006c6.585 0 11.946-5.336 11.949-11.896 0-3.176-1.24-6.165-3.495-8.411"/></svg>'
  };

  /* ---- storage that never throws ------------------------------------ */
  function makeStore(kind){
    function s(){ try{ return window[kind]; }catch(e){ return null; } }
    return {
      get:function(k){ try{ var st=s(); return st ? st.getItem(k) : null; }catch(e){ return null; } },
      set:function(k,v){ try{ var st=s(); if(st) st.setItem(k,v); }catch(e){} },
      remove:function(k){ try{ var st=s(); if(st) st.removeItem(k); }catch(e){} }
    };
  }
  var store = makeStore('localStorage');
  var session = makeStore('sessionStorage');

  /* ---- agent details kept on this device ----------------------------- */
  var agent = {
    key:'insme.agent',
    load:function(){
      try{ var o = JSON.parse(store.get(agent.key) || '{}'); return { code:o.code||'', location:o.location||'' }; }
      catch(e){ return { code:'', location:'' }; }
    },
    save:function(code, location){
      store.set(agent.key, JSON.stringify({ code:String(code||'').trim(), location:String(location||'').trim() }));
    },
    clear:function(){ store.remove(agent.key); }
  };

  /* ---- phone numbers: accept what people paste, keep the digits exact -- */
  var phone = {
    /* Returns a 10-digit Ghana number starting with 0, or '' if unreadable. */
    normalize:function(text){
      var d = String(text||'').replace(/[^\d+]/g,'');
      if(d.indexOf('+233')===0) d = '0'+d.slice(4);
      else if(d.indexOf('00233')===0) d = '0'+d.slice(5);
      else if(d.indexOf('233')===0 && d.length===12) d = '0'+d.slice(3);
      d = d.replace(/\D/g,'');
      return /^0\d{9}$/.test(d) ? d : '';
    }
  };

  /* ---- money: dot is the decimal point, comma groups thousands -------- */
  var money = {
    parse:function(text){
      var raw = String(text||'').trim();
      if(!raw) return { ok:false, reason:'empty' };
      if(/^[-\u2212(]/.test(raw)) return { ok:false, reason:'negative' };
      var t = raw.replace(/GH[\u20B5CS]|GHS|cedis?/ig,'').replace(/\s+/g,'');
      if(!/^\d{1,3}(,\d{3})*(\.\d+)?$/.test(t) && !/^\d+(\.\d+)?$/.test(t)) return { ok:false, reason:'format' };
      var n = parseFloat(t.replace(/,/g,''));
      if(!isFinite(n)) return { ok:false, reason:'format' };
      return { ok:true, value:n };
    }
  };

  /* ---- dialogs -------------------------------------------------------- */
  var lastTrigger = new WeakMap();
  var dialog = {
    open:function(dlg, trigger){
      if(!dlg || dlg.open) return;
      lastTrigger.set(dlg, trigger || document.activeElement);
      if(typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open','');
      var f = dlg.querySelector('[data-autofocus]');
      if(f) f.focus();
    },
    close:function(dlg, opts){
      if(!dlg || !dlg.open) return;
      if(opts && opts.restoreFocus === false) lastTrigger.delete(dlg);
      if(typeof dlg.close === 'function') dlg.close();
      else dlg.removeAttribute('open');
    },
    panel:function(dlg, name){
      var panels = dlg.querySelectorAll('[data-panel]');
      for(var i=0;i<panels.length;i++) panels[i].hidden = panels[i].getAttribute('data-panel') !== name;
      var p = dlg.querySelector('[data-panel="'+name+'"]');
      if(p){
        var f = p.querySelector('[data-autofocus]') || p.querySelector('input,button,select,textarea');
        if(f) f.focus();
      }
    },
    /* Esc and backdrop click close the dialog unless it is data-locked. */
    wire:function(dlg){
      dlg.addEventListener('cancel', function(e){ if(dlg.hasAttribute('data-locked')) e.preventDefault(); });
      dlg.addEventListener('close', function(){
        var t = lastTrigger.get(dlg);
        if(t && typeof t.focus === 'function' && document.contains(t)) t.focus();
      });
      dlg.addEventListener('click', function(e){
        if(e.target === dlg && !dlg.hasAttribute('data-locked')) dialog.close(dlg);
        var c = e.target.closest ? e.target.closest('[data-close]') : null;
        if(c && dlg.contains(c)) dialog.close(dlg);
      });
    }
  };

  /* ---- radio group: roving tabindex + arrow keys ----------------------
     For groups of buttons with role="radio" and aria-checked. Arrow keys move
     the selection by clicking the neighbour, so the page's own click handler
     does the work. Tab reaches only the checked option (or the first). */
  function radioGroup(group){
    function radios(){ return Array.prototype.slice.call(group.querySelectorAll('[role="radio"]')); }
    function syncTab(){
      var rs = radios(), checked = rs.filter(function(r){ return r.getAttribute('aria-checked') === 'true'; })[0] || rs[0];
      rs.forEach(function(r){ r.tabIndex = r === checked ? 0 : -1; });
    }
    group.addEventListener('keydown', function(e){
      var rs = radios(), i = rs.indexOf(document.activeElement), n = -1;
      if(i < 0) return;
      if(e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % rs.length;
      else if(e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + rs.length) % rs.length;
      else if(e.key === 'Home') n = 0;
      else if(e.key === 'End') n = rs.length - 1;
      if(n < 0) return;
      e.preventDefault();
      rs[n].focus();
      rs[n].click();
    });
    new MutationObserver(syncTab).observe(group, { attributes:true, subtree:true, attributeFilter:['aria-checked'] });
    syncTab();
  }

  /* ---- connected stepper ---------------------------------------------- */
  function stepper(ol, labels){
    ol.classList.add('ui-stepper');
    ol.innerHTML = '';
    var items = labels.map(function(label, i){
      var li = document.createElement('li');
      li.className = 'ui-step';
      li.innerHTML = '<span class="ui-step-dot"><span class="ui-step-num">'+(i+1)+'</span></span>'+
                     '<span class="ui-step-label"></span><span class="ui-sr-only"></span>';
      li.querySelector('.ui-step-label').textContent = label;
      ol.appendChild(li);
      return li;
    });
    function set(current){
      items.forEach(function(li, i){
        var state = i < current ? 'done' : (i === current ? 'current' : 'todo');
        li.setAttribute('data-state', state);
        if(state === 'current') li.setAttribute('aria-current','step'); else li.removeAttribute('aria-current');
        li.querySelector('.ui-sr-only').textContent = state === 'done' ? ' (completed)' : (state === 'current' ? ' (current step)' : '');
      });
    }
    set(0);
    return { set:set };
  }

  /* ---- searchable combobox over a native <select> ---------------------- */
  var ROW = 48, MAX_POP = 360, VIRTUAL_OVER = 100, uid = 0;
  var selValue = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');

  function enhanceSelect(select, opts){
    opts = opts || {};
    if(select.__uiCombo) return select.__uiCombo;
    var id = 'ui-combo-' + (++uid);
    var searchPlaceholder = opts.searchPlaceholder || 'Search';
    var rows = [], filtered = [], active = -1, query = '', isOpen = false;

    var root = document.createElement('div');
    root.className = 'ui-combo';
    root.innerHTML =
      '<button type="button" class="ui-combo-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="'+id+'-list">'+
        '<span class="ui-combo-value"></span>'+icons.caret.replace('<svg ','<svg class="ui-combo-caret" ')+
      '</button>'+
      '<div class="ui-combo-pop" hidden>'+
        '<div class="ui-combo-searchrow"><input type="text" class="ui-combo-search" role="searchbox" aria-label="'+searchPlaceholder+'" placeholder="'+searchPlaceholder+'" autocomplete="off" autocapitalize="off" spellcheck="false"></div>'+
        '<div class="ui-combo-viewport"><ul class="ui-combo-list" id="'+id+'-list" role="listbox"></ul></div>'+
        '<p class="ui-combo-empty" hidden>No match. Check the spelling or try fewer letters.</p>'+
      '</div>';
    select.parentNode.insertBefore(root, select.nextSibling);
    select.classList.add('ui-combo-native');
    select.setAttribute('aria-hidden','true');
    select.tabIndex = -1;

    var trigger = root.querySelector('.ui-combo-trigger');
    var valueEl = root.querySelector('.ui-combo-value');
    var pop = root.querySelector('.ui-combo-pop');
    var search = root.querySelector('.ui-combo-search');
    var viewport = root.querySelector('.ui-combo-viewport');
    var list = root.querySelector('.ui-combo-list');
    var emptyEl = root.querySelector('.ui-combo-empty');

    /* label: reuse the <label for> text so screen readers announce it */
    function wireLabel(){
      var lab = select.id ? document.querySelector('label[for="'+select.id+'"]') : null;
      if(lab){
        if(!lab.id) lab.id = id + '-label';
        trigger.setAttribute('aria-labelledby', lab.id + ' ' + id + '-value');
        valueEl.id = id + '-value';
        lab.addEventListener('click', function(e){ e.preventDefault(); trigger.focus(); });
      } else if(opts.label){
        trigger.setAttribute('aria-label', opts.label);
      }
    }
    wireLabel();

    function readRows(){
      rows = [];
      var kids = select.children;
      for(var i=0;i<kids.length;i++){
        var k = kids[i];
        if(k.tagName === 'OPTGROUP'){
          rows.push({ type:'group', label:k.label });
          for(var j=0;j<k.children.length;j++) pushOpt(k.children[j], k.label);
        } else if(k.tagName === 'OPTION') pushOpt(k, '');
      }
    }
    function pushOpt(o, group){
      if(o.value === '' && o.disabled) return;           /* placeholder */
      rows.push({ type:'opt', value:o.value, label:o.textContent.trim(), disabled:o.disabled, group:group });
    }
    function placeholderText(){
      var first = select.options && select.options[0];
      return (first && first.value === '' ? first.textContent.trim() : '') || opts.placeholder || 'Select';
    }
    function syncTrigger(){
      var o = select.selectedIndex >= 0 ? select.options[select.selectedIndex] : null;
      var has = o && o.value !== '';
      valueEl.textContent = has ? o.textContent.trim() : placeholderText();
      valueEl.setAttribute('data-placeholder', has ? 'false' : 'true');
      trigger.disabled = select.disabled;
      if(select.getAttribute('aria-invalid') === 'true') trigger.setAttribute('aria-invalid','true');
      else trigger.removeAttribute('aria-invalid');
    }

    function applyFilter(){
      var q = query.trim().toLowerCase();
      if(!q){ filtered = rows.slice(); }
      else {
        filtered = [];
        var pendingGroup = null;
        rows.forEach(function(r){
          if(r.type === 'group'){ pendingGroup = r; return; }
          if(r.label.toLowerCase().indexOf(q) !== -1){
            if(pendingGroup){ filtered.push(pendingGroup); pendingGroup = null; }
            filtered.push(r);
          }
        });
      }
    }
    function selectable(i){ var r = filtered[i]; return r && r.type === 'opt' && !r.disabled; }
    function firstSelectable(from, dir){
      for(var i=from; i>=0 && i<filtered.length; i+=dir) if(selectable(i)) return i;
      return -1;
    }
    function selectedIndex(){
      for(var i=0;i<filtered.length;i++) if(filtered[i].type==='opt' && filtered[i].value === select.value) return i;
      return -1;
    }

    var virtual = false;
    function render(){
      virtual = filtered.length > VIRTUAL_OVER;
      list.setAttribute('data-virtual', virtual ? 'true' : 'false');
      emptyEl.hidden = filtered.length > 0;
      list.innerHTML = '';
      if(virtual){
        list.style.height = (filtered.length * ROW) + 'px';
        paintWindow();
      } else {
        list.style.height = '';
        for(var i=0;i<filtered.length;i++) list.appendChild(makeRow(i));
      }
    }
    function makeRow(i){
      var r = filtered[i], li = document.createElement('li');
      if(r.type === 'group'){
        li.className = 'ui-combo-group'; li.setAttribute('role','presentation'); li.textContent = r.label;
      } else {
        li.className = 'ui-combo-opt'; li.setAttribute('role','option'); li.id = id + '-o' + i;
        li.setAttribute('aria-selected', String(r.value === select.value));
        if(r.disabled) li.setAttribute('aria-disabled','true');
        if(i === active) li.setAttribute('data-active','true');
        li.textContent = r.label;
        li.addEventListener('mousedown', function(e){ e.preventDefault(); });
        li.addEventListener('click', function(){ if(!r.disabled) choose(i); });
        li.addEventListener('mousemove', function(){ if(active !== i && !r.disabled) setActive(i, false); });
      }
      if(virtual) li.style.top = (i * ROW) + 'px';
      return li;
    }
    function paintWindow(){
      var top = viewport.scrollTop, h = viewport.clientHeight || MAX_POP;
      var start = Math.max(0, Math.floor(top / ROW) - 6);
      var end = Math.min(filtered.length, Math.ceil((top + h) / ROW) + 6);
      list.innerHTML = '';
      for(var i=start;i<end;i++) list.appendChild(makeRow(i));
    }
    var raf = 0;
    viewport.addEventListener('scroll', function(){
      if(!virtual) return;
      if(raf) return;
      raf = requestAnimationFrame(function(){ raf = 0; paintWindow(); });
    });

    function setActive(i, scroll){
      active = i;
      var prev = list.querySelector('[data-active="true"]');
      if(prev) prev.removeAttribute('data-active');
      if(i < 0){ search.removeAttribute('aria-activedescendant'); return; }
      if(scroll !== false){
        var top = i * ROW, view = viewport.clientHeight;
        if(!virtual){
          var el0 = document.getElementById(id + '-o' + i);
          if(el0) top = el0.offsetTop;
        }
        if(top < viewport.scrollTop) viewport.scrollTop = top;
        else if(top + ROW > viewport.scrollTop + view) viewport.scrollTop = top + ROW - view;
        if(virtual) paintWindow();
      }
      var el = document.getElementById(id + '-o' + i);
      if(el){ el.setAttribute('data-active','true'); search.setAttribute('aria-activedescendant', el.id); }
    }

    function choose(i){
      var r = filtered[i];
      if(!r || r.type !== 'opt' || r.disabled) return;
      var changed = select.value !== r.value;
      selValue.set.call(select, r.value);
      close(true);
      syncTrigger();
      if(changed){
        select.dispatchEvent(new Event('input', { bubbles:true }));
        select.dispatchEvent(new Event('change', { bubbles:true }));
      }
    }

    function place(){
      root.removeAttribute('data-flip');
      var r = trigger.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var below = vh - r.bottom - 16, above = r.top - 16;
      var want = Math.min(MAX_POP, 48 + Math.max(1, Math.min(filtered.length, 6)) * ROW + 16);
      var up = below < want && above > below;
      if(up) root.setAttribute('data-flip','up');
      var room = Math.max(160, (up ? above : below));
      pop.style.maxHeight = Math.min(MAX_POP, room) + 'px';
      viewport.style.maxHeight = (Math.min(MAX_POP, room) - 64) + 'px';
    }

    function open(seed){
      if(isOpen || select.disabled) return;
      readRows();
      query = seed || '';
      search.value = query;
      applyFilter();
      var si = selectedIndex();
      active = si >= 0 ? si : firstSelectable(0, 1);
      pop.hidden = false;
      isOpen = true;
      root.setAttribute('data-open','true');
      trigger.setAttribute('aria-expanded','true');
      place();
      render();
      if(active >= 0) setActive(active, true);
      search.focus();
    }
    function close(returnFocus){
      if(!isOpen) return;
      isOpen = false;
      pop.hidden = true;
      root.removeAttribute('data-open');
      root.removeAttribute('data-flip');
      trigger.setAttribute('aria-expanded','false');
      if(returnFocus) trigger.focus();
    }

    trigger.addEventListener('click', function(){ isOpen ? close(true) : open(); });
    trigger.addEventListener('keydown', function(e){
      if(e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); }
      else if(e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey){ e.preventDefault(); open(e.key); }
    });
    search.addEventListener('input', function(){
      query = search.value; applyFilter(); viewport.scrollTop = 0;
      active = firstSelectable(0, 1); render(); if(active >= 0) setActive(active, true); else setActive(-1);
    });
    search.addEventListener('keydown', function(e){
      var k = e.key;
      if(k === 'ArrowDown'){ e.preventDefault(); var n = firstSelectable(active + 1, 1); if(n >= 0) setActive(n, true); }
      else if(k === 'ArrowUp'){ e.preventDefault(); var p = firstSelectable(active - 1, -1); if(p >= 0) setActive(p, true); }
      else if(k === 'Home'){ e.preventDefault(); var h = firstSelectable(0, 1); if(h >= 0) setActive(h, true); }
      else if(k === 'End'){ e.preventDefault(); var l = firstSelectable(filtered.length - 1, -1); if(l >= 0) setActive(l, true); }
      else if(k === 'Enter'){ e.preventDefault(); if(active >= 0) choose(active); }
      else if(k === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(true); }
      else if(k === 'Tab'){ close(false); }
    });
    root.addEventListener('focusout', function(e){
      if(isOpen && !root.contains(e.relatedTarget)) close(false);
    });
    document.addEventListener('mousedown', function(e){ if(isOpen && !root.contains(e.target)) close(false); });
    window.addEventListener('resize', function(){ if(isOpen) place(); });

    /* keep the combobox in step with page code that sets .value or rebuilds options */
    Object.defineProperty(select, 'value', {
      configurable:true,
      get:function(){ return selValue.get.call(this); },
      set:function(v){ selValue.set.call(this, v); syncTrigger(); }
    });
    var queued = false;
    new MutationObserver(function(){
      if(queued) return; queued = true;
      Promise.resolve().then(function(){ queued = false; readRows(); syncTrigger(); if(isOpen){ applyFilter(); render(); } });
    }).observe(select, { childList:true, subtree:true, attributes:true, attributeFilter:['disabled','aria-invalid'] });
    select.addEventListener('change', syncTrigger);

    readRows(); syncTrigger();
    var api = { root:root, trigger:trigger, open:open, close:close, sync:function(){ readRows(); syncTrigger(); }, count:function(){ return rows.filter(function(r){ return r.type==='opt'; }).length; } };
    select.__uiCombo = api;
    return api;
  }

  /* Link from a calculator result to the commission tool. The agent still
     reviews the filled fields and presses Generate themselves. */
  function commissionHref(product, amount){
    var n = Math.round(Number(amount) * 100) / 100;
    return 'commission.html?product=' + encodeURIComponent(product) + '&premium=' + (isFinite(n) ? n.toFixed(2) : '');
  }

  window.UI = {
    commissionHref:commissionHref,
    icons:icons,
    icon:function(name){ return icons[name] || ''; },
    store:store, session:session, agent:agent, phone:phone, money:money,
    dialog:dialog, stepper:stepper, radioGroup:radioGroup, enhanceSelect:enhanceSelect
  };
})();
