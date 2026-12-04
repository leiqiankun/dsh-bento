window.__ModuleLoader__.load({
  id: 'dsh-bento',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useCallback } = React;

    const PANEL_ID = 'dsh-bento';
    const PANEL_ORDER = 30;
    const STORE_POMO = 'dsh-bento:pomodoro';
    const STORE_NOTE = 'dsh-bento:note';
    /* Keys used before the rename; read-only fallbacks so existing state survives. */
    const LEGACY_POMO = 'dsh-dashboard:pomodoro';
    const LEGACY_NOTE = 'dsh-dashboard:note';
    const FOCUS_SECONDS = 25 * 60;
    const BREAK_SECONDS = 5 * 60;

    const CSS = [
      '.dshb_root{height:100%;box-sizing:border-box;overflow:auto;padding:26px 30px 44px;font-family:inherit;color:var(--dsw-alias-label-primary,#141413);-webkit-font-smoothing:antialiased}',
      '.dshb_inner{max-width:1060px;margin:0 auto;display:flex;flex-direction:column;gap:16px}',
      '.dshb_head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap}',
      '.dshb_title{margin:0;font-size:22px;font-weight:650;letter-spacing:.2px}',
      '.dshb_sub{margin:6px 0 0;font-size:12.5px;color:var(--dsw-alias-label-secondary,#6b6b66)}',
      '.dshb_live{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:var(--dsw-alias-label-secondary,#6b6b66);padding:7px 13px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:var(--dsw-alias-bg-layer-3,#fff);font-variant-numeric:tabular-nums}',
      '.dshb_dot{width:7px;height:7px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.16)}',
      '.dshb_stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:12px}',
      '.dshb_stat{border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:var(--dsw-alias-bg-layer-3,#fff);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:7px;min-width:0}',
      '.dshb_statLabel{font-size:12px;color:var(--dsw-alias-label-secondary,#6b6b66)}',
      '.dshb_statValue{font-size:23px;font-weight:650;letter-spacing:-.3px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dshb_statValue small{font-size:12px;font-weight:500;color:var(--dsw-alias-label-tertiary,#8f8f88);margin-left:3px}',
      '.dshb_statHint{font-size:11.5px;color:var(--dsw-alias-label-tertiary,#8f8f88);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dshb_grid{display:grid;grid-template-columns:minmax(300px,1fr) minmax(300px,1fr);gap:14px;align-items:start}',
      '@media (max-width:920px){.dshb_grid{grid-template-columns:1fr}}',
      '.dshb_col{display:flex;flex-direction:column;gap:14px;min-width:0}',
      '.dshb_card{border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:var(--dsw-alias-bg-layer-3,#fff);border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:13px;min-width:0}',
      '.dshb_cardHead{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.dshb_cardTitle{font-size:13px;font-weight:600;letter-spacing:.2px}',
      '.dshb_cardSub{font-size:11.5px;color:var(--dsw-alias-label-tertiary,#8f8f88)}',
      '.dshb_ghost{appearance:none;font:inherit;font-size:11.5px;color:var(--dsw-alias-label-secondary,#6b6b66);background:transparent;border:1px solid var(--dsw-alias-border-l2,#e6e4dd);border-radius:999px;padding:4px 11px;cursor:pointer}',
      '.dshb_ghost:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}',
      '.dshb_pomo{display:flex;flex-direction:column;align-items:center;gap:13px;padding:4px 0 2px}',
      '.dshb_ring{position:relative;width:190px;height:190px}',
      '.dshb_ringLabel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}',
      '.dshb_time{font-size:38px;font-weight:650;letter-spacing:-1px;font-variant-numeric:tabular-nums;line-height:1}',
      '.dshb_modeTag{font-size:11.5px;color:var(--dsw-alias-label-secondary,#6b6b66)}',
      '.dshb_actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}',
      '.dshb_btn{appearance:none;font:inherit;font-size:12.5px;padding:8px 17px;border-radius:999px;cursor:pointer;border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:transparent;color:var(--dsw-alias-label-primary,#141413);transition:background .15s,border-color .15s}',
      '.dshb_btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}',
      '.dshb_btnPrimary{background:var(--dsw-alias-button-primary-fill,#141413);color:var(--dsw-alias-label-primary-foreground,#fff);border-color:transparent}',
      '.dshb_btnPrimary:hover{filter:brightness(1.1)}',
      '.dshb_flash{font-size:11.5px;color:var(--dsw-alias-brand-primary,#2f6fed);min-height:16px}',
      '.dshb_count{font-size:11.5px;color:var(--dsw-alias-label-tertiary,#8f8f88);font-variant-numeric:tabular-nums}',
      '.dshb_chart{display:flex;align-items:flex-end;gap:9px;height:120px;padding-top:4px}',
      '.dshb_barWrap{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;min-width:0}',
      '.dshb_bar{width:100%;max-width:28px;min-height:3px;border-radius:6px 6px 3px 3px;background:var(--dsw-alias-brand-primary,#2f6fed);opacity:.85;transition:height .3s ease}',
      '.dshb_barToday{opacity:1;box-shadow:0 0 0 3px rgba(47,111,237,.12)}',
      '.dshb_barLabel{font-size:10px;color:var(--dsw-alias-label-tertiary,#8f8f88);font-variant-numeric:tabular-nums}',
      '.dshb_rows{display:flex;flex-direction:column}',
      '.dshb_row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid var(--dsw-alias-border-l2,#eeece6);font-size:12.5px}',
      '.dshb_row:first-child{border-top:0;padding-top:2px}',
      '.dshb_rowKey{color:var(--dsw-alias-label-secondary,#6b6b66)}',
      '.dshb_rowVal{font-weight:550;font-variant-numeric:tabular-nums;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.dshb_pill{font-size:11px;padding:2px 9px;border-radius:999px;background:rgba(47,111,237,.1);color:var(--dsw-alias-brand-primary,#2f6fed);font-weight:550}',
      '.dshb_note{width:100%;box-sizing:border-box;min-height:88px;resize:vertical;font:inherit;font-size:12.5px;line-height:1.6;color:inherit;background:var(--dsw-alias-bg-layer-2,#f7f6f2);border:1px solid var(--dsw-alias-border-l2,#e6e4dd);border-radius:10px;padding:10px 12px;outline:none}',
      '.dshb_note:focus{border-color:var(--dsw-alias-brand-primary,#2f6fed)}',
      '.dshb_noteFoot{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--dsw-alias-label-tertiary,#8f8f88)}',
      '.dshb_muted{font-size:12px;color:var(--dsw-alias-label-tertiary,#8f8f88)}',
    ].join('\n');

    /* ------------------------------------------------------------------ */
    /* storage helpers                                                     */
    /* ------------------------------------------------------------------ */
    function readJSON(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (_) {
        return fallback;
      }
    }
    function writeJSON(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (_) {
        /* storage may be disabled */
      }
    }
    function pad(n) {
      return n < 10 ? '0' + n : String(n);
    }
    const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
    function formatDate(d) {
      return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 星期' + WEEKDAYS[d.getDay()];
    }
    function formatClock(d) {
      return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }
    function formatMinutes(seconds) {
      const s = Math.max(0, Math.round(seconds));
      return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    }
    function formatTokens(n) {
      if (n === null || n === undefined || Number.isNaN(n)) return '—';
      if (n >= 1e8) return (n / 1e8).toFixed(2) + '亿';
      if (n >= 1e4) return (n / 1e4).toFixed(1) + '万';
      return String(n);
    }
    function formatMoney(n) {
      if (n === null || n === undefined || Number.isNaN(n)) return '—';
      return Number(n).toFixed(n >= 100 ? 1 : 2);
    }
    function dayLabel(date) {
      return date.length >= 10 ? date.slice(5).replace('-', '/') : date;
    }

    /* ------------------------------------------------------------------ */
    /* data hooks                                                          */
    /* ------------------------------------------------------------------ */
    function useClock() {
      const [now, setNow] = useState(function () { return new Date(); });
      useEffect(function () {
        const id = setInterval(function () { setNow(new Date()); }, 1000);
        return function () { clearInterval(id); };
      }, []);
      return now;
    }

    function useUsage() {
      const [state, setState] = useState({ data: null, error: null, at: null });
      const [nonce, setNonce] = useState(0);
      useEffect(function () {
        let alive = true;
        async function load() {
          try {
            const response = await fetch('/api/dsh-usage/overview', { credentials: 'same-origin' });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const json = await response.json();
            if (alive) setState({ data: json, error: null, at: new Date() });
          } catch (error) {
            if (alive) setState(function (prev) { return { data: prev.data, error: String((error && error.message) || error), at: prev.at }; });
          }
        }
        load();
        const id = setInterval(load, 60000);
        return function () { alive = false; clearInterval(id); };
      }, [nonce]);
      return [state, useCallback(function () { setNonce(function (n) { return n + 1; }); }, [])];
    }

    function useSkin() {
      const [skin, setSkin] = useState(null);
      useEffect(function () {
        let alive = true;
        fetch('/api/skin-center/v2/active', { credentials: 'same-origin' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) { if (alive && j && j.active) setSkin(String(j.active)); })
          .catch(function () {});
        return function () { alive = false; };
      }, []);
      return skin;
    }

    /* ------------------------------------------------------------------ */
    /* pomodoro                                                            */
    /* ------------------------------------------------------------------ */
    function chime() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ac = new Ctx();
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.value = 784;
        gain.gain.value = 0.0001;
        osc.connect(gain);
        gain.connect(ac.destination);
        const t = ac.currentTime;
        osc.start(t);
        gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        osc.stop(t + 0.95);
        setTimeout(function () { try { ac.close(); } catch (_) {} }, 1200);
      } catch (_) {
        /* audio is optional */
      }
    }

    function Pomodoro() {
      const [state, setState] = useState(function () {
        const saved = readJSON(STORE_POMO, readJSON(LEGACY_POMO, null));
        if (saved && typeof saved === 'object') {
          return {
            mode: saved.mode === 'break' ? 'break' : 'focus',
            running: !!saved.running,
            endAt: typeof saved.endAt === 'number' ? saved.endAt : null,
            left: typeof saved.left === 'number' ? saved.left : FOCUS_SECONDS,
            done: typeof saved.done === 'number' ? saved.done : 0,
          };
        }
        return { mode: 'focus', running: false, endAt: null, left: FOCUS_SECONDS, done: 0 };
      });
      const [now, setNow] = useState(function () { return Date.now(); });
      const [flash, setFlash] = useState('');
      const total = state.mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;

      useEffect(function () {
        const id = setInterval(function () { setNow(Date.now()); }, 250);
        return function () { clearInterval(id); };
      }, []);

      useEffect(function () {
        writeJSON(STORE_POMO, state);
      }, [state]);

      const left = state.running && state.endAt ? Math.max(0, Math.ceil((state.endAt - now) / 1000)) : state.left;

      useEffect(function () {
        if (!state.running || left > 0) return;
        const nextMode = state.mode === 'focus' ? 'break' : 'focus';
        setState(function (prev) {
          return {
            mode: nextMode,
            running: false,
            endAt: null,
            left: nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS,
            done: prev.done + (prev.mode === 'focus' ? 1 : 0),
          };
        });
        setFlash(state.mode === 'focus' ? '专注完成，休息 5 分钟吧' : '休息结束，继续下一轮');
        chime();
        const id = setTimeout(function () { setFlash(''); }, 6000);
        return function () { clearTimeout(id); };
      }, [left, state.running, state.mode]);

      function toggle() {
        setState(function (prev) {
          if (prev.running) {
            const remain = prev.endAt ? Math.max(0, Math.ceil((prev.endAt - Date.now()) / 1000)) : prev.left;
            return { mode: prev.mode, running: false, endAt: null, left: remain, done: prev.done };
          }
          const span = prev.mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
          const base = prev.left > 0 && prev.left < span ? prev.left : span;
          return { mode: prev.mode, running: true, endAt: Date.now() + base * 1000, left: base, done: prev.done };
        });
        setFlash('');
      }

      function reset() {
        setState(function (prev) {
          return { mode: prev.mode, running: false, endAt: null, left: prev.mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS, done: prev.done };
        });
        setFlash('');
      }

      function skip() {
        setState(function (prev) {
          const nextMode = prev.mode === 'focus' ? 'break' : 'focus';
          return { mode: nextMode, running: false, endAt: null, left: nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS, done: prev.done };
        });
        setFlash('');
      }

      const progress = total > 0 ? Math.min(1, Math.max(0, left / total)) : 0;
      const radius = 82;
      const circumference = 2 * Math.PI * radius;
      const dash = circumference * progress;
      const ringColor = state.mode === 'focus' ? 'var(--dsw-alias-brand-primary,#2f6fed)' : '#22c55e';

      return h('div', { className: 'dshb_card' },
        h('div', { className: 'dshb_cardHead' },
          h('span', { className: 'dshb_cardTitle' }, '番茄钟'),
          h('span', { className: 'dshb_count' }, '已完成 ' + state.done + ' 轮')
        ),
        h('div', { className: 'dshb_pomo' },
          h('div', { className: 'dshb_ring' },
            h('svg', { width: 190, height: 190, viewBox: '0 0 190 190', 'aria-hidden': true },
              h('circle', { cx: 95, cy: 95, r: radius, fill: 'none', stroke: 'rgba(127,127,127,.16)', strokeWidth: 10 }),
              h('circle', {
                cx: 95, cy: 95, r: radius, fill: 'none', stroke: ringColor, strokeWidth: 10,
                strokeLinecap: 'round', strokeDasharray: dash + ' ' + circumference,
                transform: 'rotate(-90 95 95)', style: { transition: 'stroke-dasharray .3s linear' },
              })
            ),
            h('div', { className: 'dshb_ringLabel' },
              h('span', { className: 'dshb_time' }, formatMinutes(left)),
              h('span', { className: 'dshb_modeTag' }, state.mode === 'focus' ? (state.running ? '专注中' : '专注') : (state.running ? '休息中' : '休息'))
            )
          ),
          h('div', { className: 'dshb_actions' },
            h('button', { type: 'button', className: 'dshb_btn dshb_btnPrimary', onClick: toggle }, state.running ? '暂停' : '开始'),
            h('button', { type: 'button', className: 'dshb_btn', onClick: reset }, '重置'),
            h('button', { type: 'button', className: 'dshb_btn', onClick: skip }, '跳过')
          ),
          h('div', { className: 'dshb_flash' }, flash)
        )
      );
    }

    /* ------------------------------------------------------------------ */
    /* note                                                                */
    /* ------------------------------------------------------------------ */
    function Note() {
      const [text, setText] = useState(function () {
        const saved = readJSON(STORE_NOTE, readJSON(LEGACY_NOTE, null));
        return typeof saved === 'string' ? saved : '';
      });
      useEffect(function () {
        const id = setTimeout(function () { writeJSON(STORE_NOTE, text); }, 250);
        return function () { clearTimeout(id); };
      }, [text]);
      return h('div', { className: 'dshb_card' },
        h('div', { className: 'dshb_cardHead' },
          h('span', { className: 'dshb_cardTitle' }, '便签'),
          h('button', { type: 'button', className: 'dshb_ghost', onClick: function () { setText(''); } }, '清空')
        ),
        h('textarea', {
          className: 'dshb_note',
          placeholder: '随手记点什么，自动保存在本机…',
          value: text,
          onChange: function (event) { setText(event.target.value); },
        }),
        h('div', { className: 'dshb_noteFoot' },
          h('span', null, '仅保存在这台机器的浏览器里'),
          h('span', null, text.length + ' 字')
        )
      );
    }

    /* ------------------------------------------------------------------ */
    /* usage-derived cards                                                 */
    /* ------------------------------------------------------------------ */
    function StatusSection() {
      const now = useClock();
      const skin = useSkin();
      const usageParts = useUsage();
      const usage = usageParts[0];
      const refreshUsage = usageParts[1];

      const data = usage.data;
      const usageDoc = data && data.usage ? data.usage : null;
      const current = data && data.current ? data.current : null;
      const totals = usageDoc && usageDoc.today && usageDoc.today.totals ? usageDoc.today.totals : null;
      const tokens = totals ? (totals.inputTokens || 0) + (totals.outputTokens || 0) : null;
      const calls = totals ? totals.calls : null;
      const cost = totals ? totals.cost : null;
      const providers = data && Array.isArray(data.providers) ? data.providers : [];
      const account = providers.find(function (p) { return p && p.provider === 'deepseek-account'; });
      const balance = account && account.balance ? account.balance.totalBalance : null;
      const days = usageDoc && Array.isArray(usageDoc.days) ? usageDoc.days.slice(-7) : [];
      const currency = (data && data.display && data.display.currency) || 'CNY';
      const symbol = currency === 'USD' ? '$' : '¥';

      const maxValue = days.reduce(function (max, day) {
        const value = day && day.totals ? Number(day.totals.cost || 0) : 0;
        return value > max ? value : max;
      }, 0.0001);

      return h('div', { className: 'dshb_inner' },
        h('header', { className: 'dshb_head' },
          h('div', null,
            h('h1', { className: 'dshb_title' }, '便当盒'),
            h('p', { className: 'dshb_sub' }, 'DSH 运行状态 · ' + formatDate(now))
          ),
          h('div', { className: 'dshb_live' },
            h('span', { className: 'dshb_dot' }),
            h('span', null, '运行中'),
            h('span', { style: { color: 'var(--dsw-alias-label-tertiary,#8f8f88)' } }, formatClock(now))
          )
        ),

        h('section', { className: 'dshb_stats' },
          stat('今日 Tokens', formatTokens(tokens), totals ? '输入 ' + formatTokens(totals.inputTokens) + ' · 输出 ' + formatTokens(totals.outputTokens) : '等待用量数据'),
          stat('今日花费', symbol + formatMoney(cost), calls === null || calls === undefined ? '等待用量数据' : calls + ' 次调用'),
          stat('缓存命中', totals ? formatTokens(totals.cacheReadTokens) + ' tokens' : '—', '读取自 prompt cache'),
          stat('账户余额', balance === null || balance === undefined ? '—' : symbol + formatMoney(balance), usage.error ? '用量接口不可用' : 'DeepSeek 账户')
        ),

        h('section', { className: 'dshb_grid' },
          h('div', { className: 'dshb_col' },
            h(Pomodoro),
            h(Note)
          ),
          h('div', { className: 'dshb_col' },
            h('div', { className: 'dshb_card' },
              h('div', { className: 'dshb_cardHead' },
                h('span', { className: 'dshb_cardTitle' }, '近 7 天花费'),
                h('button', { type: 'button', className: 'dshb_ghost', onClick: refreshUsage }, '刷新')
              ),
              days.length === 0
                ? h('div', { className: 'dshb_muted' }, usage.error ? '读取失败：' + usage.error : '正在读取用量…')
                : h('div', { className: 'dshb_chart' }, days.map(function (day, index) {
                    const value = day && day.totals ? Number(day.totals.cost || 0) : 0;
                    const height = Math.max(3, Math.round((value / maxValue) * 100));
                    const isToday = index === days.length - 1;
                    return h('div', { className: 'dshb_barWrap', key: (day && day.date) || index, title: ((day && day.date) || '') + ' · ' + symbol + formatMoney(value) },
                      h('div', { className: 'dshb_bar' + (isToday ? ' dshb_barToday' : ''), style: { height: height + '%' } }),
                      h('span', { className: 'dshb_barLabel' }, dayLabel((day && day.date) || ''))
                    );
                  }))
            ),
            h('div', { className: 'dshb_card' },
              h('div', { className: 'dshb_cardHead' },
                h('span', { className: 'dshb_cardTitle' }, '系统状态'),
                h('span', { className: 'dshb_pill' }, '正常')
              ),
              h('div', { className: 'dshb_rows' },
                row('当前模型', current ? (current.displayName || current.provider) + ' · ' + (current.model || '—') : '—'),
                row('供应商', current && current.provider ? current.provider : '—'),
                row('当前皮肤', skin ? skin : '默认'),
                row('用量接口', usage.error ? '不可用' : (usage.at ? '正常 · ' + formatClock(usage.at) : '连接中')),
                row('会话日期', formatDate(now))
              )
            )
          )
        )
      );
    }

    function stat(label, value, hint) {
      return h('div', { className: 'dshb_stat' },
        h('span', { className: 'dshb_statLabel' }, label),
        h('span', { className: 'dshb_statValue' }, value),
        h('span', { className: 'dshb_statHint' }, hint)
      );
    }
    function row(key, value) {
      return h('div', { className: 'dshb_row' },
        h('span', { className: 'dshb_rowKey' }, key),
        h('span', { className: 'dshb_rowVal' }, value)
      );
    }

    function Page() {
      return h('div', { className: 'dshb_root' },
        h('style', { 'data-dsh-bento': '1' }, CSS),
        h(StatusSection)
      );
    }

    function RowIcon(props) {
      const size = (props && props.size) || 16;
      return h('svg', {
        viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': true,
        fill: 'currentColor', 'data-dsh-panel-entry': PANEL_ID,
      },
        h('rect', { x: 2, y: 9, width: 3.2, height: 5, rx: 1, opacity: 0.55 }),
        h('rect', { x: 6.4, y: 5.5, width: 3.2, height: 8.5, rx: 1, opacity: 0.8 }),
        h('rect', { x: 10.8, y: 2, width: 3.2, height: 12, rx: 1 })
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const slots = ctx.slots;
        const disposers = [];
        disposers.push(slots.inject('sidebar.panellist', function () {
          return slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: PANEL_ORDER,
            label: function () { return '便当盒'; },
          }, RowIcon);
        }));
        disposers.push(slots.inject('main', function () {
          return slots.register({ name: 'main', key: PANEL_ID }, Page);
        }));
        return function () {
          for (const dispose of disposers.splice(0)) dispose();
        };
      },
    };
  },
});
