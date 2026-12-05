window.__ModuleLoader__.load({
  id: 'dsh-bento',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useCallback, useContext, createContext } = React;

    const PANEL_ID = 'dsh-bento';
    const PANEL_ORDER = 30;
    const STORE_POMO = 'dsh-bento:pomodoro';
    const STORE_NOTE = 'dsh-bento:note';
    const STORE_TODO = 'dsh-bento:todos';
    const STORE_LAYOUT = 'dsh-bento:layout';
    /* Keys used before the rename; read-only fallbacks so existing state survives. */
    const LEGACY_POMO = 'dsh-dashboard:pomodoro';
    const LEGACY_NOTE = 'dsh-dashboard:note';
    const FOCUS_SECONDS = 25 * 60;
    const BREAK_SECONDS = 5 * 60;

    /* Card ids, in the order they appear on a fresh install. The four stat cards own
       one grid column each, the rest span two. Cards that share a row are stretched to
       the same height, so 待办/番茄钟 and 近 7 天花费/系统状态 line up exactly. */
    const CARD_ORDER = ['tokens', 'cost', 'cache', 'balance', 'todos', 'pomodoro', 'chart', 'status', 'note'];
    /* The 1.5.0 default. Recognised once on load so an untouched board picks up the new
       pairing; a board the reader rearranged is left alone. */
    const ORDER_V1 = ['tokens', 'cost', 'cache', 'balance', 'todos', 'pomodoro', 'note', 'chart', 'status'];
    const CARD_SPAN = { tokens: 1, cost: 1, cache: 1, balance: 1, todos: 2, pomodoro: 2, note: 2, chart: 2, status: 2 };
    /* Rows are packed in order. A card that ends up alone in its row grows to full
       width instead of leaving a hole, which keeps the board free of gaps. */
    function planSpans(ids) {
      const spans = {};
      let col = 0;
      for (let i = 0; i < ids.length; i += 1) {
        const id = ids[i];
        let span = CARD_SPAN[id] || 1;
        if (span > 4 - col) col = 0;
        const next = ids[i + 1];
        if (col === 0 && (!next || (CARD_SPAN[next] || 1) > 4 - span)) span = 4;
        spans[id] = span;
        col += span;
      }
      return spans;
    }

    /* ------------------------------------------------------------------ */
    /* dictionaries                                                        */
    /* ------------------------------------------------------------------ */
    const DICT = {
      zh: {
        'panel.name': '便当盒',
        'head.sub': 'DSH 运行状态 · {date}',
        'head.live': '运行中',
        'stat.tokens': '今日 Tokens',
        'stat.tokens.hint': '输入 {input} · 输出 {output}',
        'stat.cost': '今日花费',
        'stat.cost.hint': '{calls} 次调用',
        'stat.cache': '缓存命中',
        'stat.cache.hint': '读取自 prompt cache',
        'stat.balance': '账户余额',
        'stat.balance.hint': 'DeepSeek 账户',
        'stat.waiting': '等待用量数据',
        'stat.usageDown': '用量接口不可用',
        'todo.title': '待办',
        'todo.count': '{n} 项未完成',
        'todo.empty': '还没有待办，在下面输入',
        'todo.placeholder': '加一条，回车确认',
        'todo.add': '添加',
        'todo.remove': '删除',
        'todo.filterAll': '全部',
        'todo.emptyQuad': '这一类还没有任务',
        'todo.quad.A': '重要+紧急',
        'todo.quad.B': '重要+不紧急',
        'todo.quad.C': '紧急+不重要',
        'todo.quad.D': '不紧急+不重要',
        'pomo.title': '番茄钟',
        'pomo.done': '已完成 {n} 轮',
        'pomo.focus': '专注',
        'pomo.focusRunning': '专注中',
        'pomo.break': '休息',
        'pomo.breakRunning': '休息中',
        'pomo.start': '开始',
        'pomo.pause': '暂停',
        'pomo.reset': '重置',
        'pomo.skip': '跳过',
        'pomo.flashFocus': '专注完成，休息 5 分钟吧',
        'pomo.flashBreak': '休息结束，继续下一轮',
        'note.title': '便签',
        'note.clear': '清空',
        'note.placeholder': '随手记点什么，自动保存在本机…',
        'note.stored': '仅保存在这台机器的浏览器里',
        'note.chars': '{n} 字',
        'chart.title': '近 7 天花费',
        'chart.refresh': '刷新',
        'chart.loading': '正在读取用量…',
        'chart.error': '读取失败：{message}',
        'status.title': '系统状态',
        'status.ok': '正常',
        'status.model': '当前模型',
        'status.provider': '供应商',
        'status.skin': '当前皮肤',
        'status.skinDefault': '默认',
        'status.api': '用量接口',
        'status.apiDown': '不可用',
        'status.apiConnecting': '连接中',
        'status.apiOk': '正常 · {time}',
        'status.date': '会话日期',
        'layout.drag': '拖动这张卡片',
        'layout.remove': '移除这张卡片',
        'layout.hidden': '已隐藏 {n} 张卡片',
        'layout.restore': '恢复',
        'layout.hint': '悬停卡片左侧可拖动或移除',
      },
      en: {
        'panel.name': 'Bento',
        'head.sub': 'DSH status · {date}',
        'head.live': 'Running',
        'stat.tokens': 'Tokens today',
        'stat.tokens.hint': 'in {input} · out {output}',
        'stat.cost': 'Spend today',
        'stat.cost.hint': '{calls} calls',
        'stat.cache': 'Cache hits',
        'stat.cache.hint': 'read from prompt cache',
        'stat.balance': 'Balance',
        'stat.balance.hint': 'DeepSeek account',
        'stat.waiting': 'waiting for usage data',
        'stat.usageDown': 'usage API unavailable',
        'todo.title': 'To-do',
        'todo.count': '{n} open',
        'todo.empty': 'Nothing yet — add one below',
        'todo.placeholder': 'Add a task, press Enter',
        'todo.add': 'Add',
        'todo.remove': 'Remove',
        'todo.filterAll': 'All',
        'todo.emptyQuad': 'Nothing in this quadrant yet',
        'todo.quad.A': 'Urgent & important',
        'todo.quad.B': 'Important, not urgent',
        'todo.quad.C': 'Urgent, not important',
        'todo.quad.D': 'Neither',
        'pomo.title': 'Focus timer',
        'pomo.done': '{n} done',
        'pomo.focus': 'Focus',
        'pomo.focusRunning': 'Focusing',
        'pomo.break': 'Break',
        'pomo.breakRunning': 'On a break',
        'pomo.start': 'Start',
        'pomo.pause': 'Pause',
        'pomo.reset': 'Reset',
        'pomo.skip': 'Skip',
        'pomo.flashFocus': 'Focus done — take five',
        'pomo.flashBreak': 'Break over — back to it',
        'note.title': 'Scratchpad',
        'note.clear': 'Clear',
        'note.placeholder': 'Jot something down — saved on this machine…',
        'note.stored': 'stored in this browser only',
        'note.chars': '{n} chars',
        'chart.title': 'Spend, last 7 days',
        'chart.refresh': 'Refresh',
        'chart.loading': 'reading usage…',
        'chart.error': 'Failed: {message}',
        'status.title': 'System',
        'status.ok': 'OK',
        'status.model': 'Model',
        'status.provider': 'Provider',
        'status.skin': 'Skin',
        'status.skinDefault': 'default',
        'status.api': 'Usage API',
        'status.apiDown': 'unavailable',
        'status.apiConnecting': 'connecting',
        'status.apiOk': 'OK · {time}',
        'status.date': 'Date',
        'layout.drag': 'Drag this card',
        'layout.remove': 'Remove this card',
        'layout.hidden': '{n} card(s) hidden',
        'layout.restore': 'Restore',
        'layout.hint': 'Hover a card to drag or remove it',
      },
      ja: {
        'panel.name': 'ベントー',
        'head.sub': 'DSH ステータス · {date}',
        'head.live': '稼働中',
        'stat.tokens': '本日の Tokens',
        'stat.tokens.hint': '入力 {input} · 出力 {output}',
        'stat.cost': '本日の費用',
        'stat.cost.hint': '{calls} 回の呼び出し',
        'stat.cache': 'キャッシュヒット',
        'stat.cache.hint': 'prompt cache から読み取り',
        'stat.balance': '残高',
        'stat.balance.hint': 'DeepSeek アカウント',
        'stat.waiting': '使用量データを待機中',
        'stat.usageDown': '使用量 API を利用できません',
        'todo.title': 'やること',
        'todo.count': '未完了 {n} 件',
        'todo.empty': 'まだありません。下から追加してください',
        'todo.placeholder': '追加して Enter',
        'todo.add': '追加',
        'todo.remove': '削除',
        'todo.filterAll': 'すべて',
        'todo.emptyQuad': 'この象限にはまだありません',
        'todo.quad.A': '重要かつ緊急',
        'todo.quad.B': '重要・緊急でない',
        'todo.quad.C': '緊急・重要でない',
        'todo.quad.D': 'どちらでもない',
        'pomo.title': 'ポモドーロ',
        'pomo.done': '{n} 回完了',
        'pomo.focus': '集中',
        'pomo.focusRunning': '集中中',
        'pomo.break': '休憩',
        'pomo.breakRunning': '休憩中',
        'pomo.start': '開始',
        'pomo.pause': '一時停止',
        'pomo.reset': 'リセット',
        'pomo.skip': 'スキップ',
        'pomo.flashFocus': '集中完了。5 分休憩しましょう',
        'pomo.flashBreak': '休憩終了。次のラウンドへ',
        'note.title': 'メモ',
        'note.clear': '消去',
        'note.placeholder': 'メモをどうぞ。この端末に自動保存されます…',
        'note.stored': 'このブラウザにのみ保存されます',
        'note.chars': '{n} 文字',
        'chart.title': '直近 7 日の費用',
        'chart.refresh': '更新',
        'chart.loading': '使用量を読み込み中…',
        'chart.error': '読み込み失敗：{message}',
        'status.title': 'システム',
        'status.ok': '正常',
        'status.model': 'モデル',
        'status.provider': 'プロバイダー',
        'status.skin': 'スキン',
        'status.skinDefault': 'デフォルト',
        'status.api': '使用量 API',
        'status.apiDown': '利用不可',
        'status.apiConnecting': '接続中',
        'status.apiOk': '正常 · {time}',
        'status.date': '日付',
        'layout.drag': 'このカードをドラッグ',
        'layout.remove': 'このカードを削除',
        'layout.hidden': '{n} 枚を非表示中',
        'layout.restore': '元に戻す',
        'layout.hint': 'カードにカーソルを置くと移動・削除できます',
      },
    };

    let pluginCtx = null;

    function localeRuntime() {
      if (!pluginCtx || typeof pluginCtx.get !== 'function') return null;
      try {
        return pluginCtx.get('locale') || null;
      } catch (_) {
        return null;
      }
    }

    /* System language first (via the host locale service, which itself starts
       from navigator.languages), falling back to a plain browser read. */
    function detectLang() {
      const runtime = localeRuntime();
      if (runtime && typeof runtime.getSnapshot === 'function') {
        try {
          const snapshot = runtime.getSnapshot();
          if (snapshot && typeof snapshot.active === 'string' && snapshot.active) return snapshot.active;
        } catch (_) {
          /* fall through to the browser */
        }
      }
      try {
        const list = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
        for (const tag of list) {
          if (!tag) continue;
          const lower = String(tag).toLowerCase();
          const primary = lower.split('-')[0];
          if (DICT[lower]) return lower;
          if (DICT[primary]) return primary;
        }
      } catch (_) {
        /* ignore */
      }
      return 'en';
    }

    function makeT(lang) {
      const tag = String(lang || 'en').toLowerCase();
      const primary = tag.split('-')[0];
      const table = DICT[tag] || DICT[primary] || DICT.en;
      return function t(key, params) {
        let text = table[key];
        if (text === undefined) text = DICT.en[key];
        if (text === undefined) return key;
        if (params) {
          for (const name of Object.keys(params)) {
            text = text.split('{' + name + '}').join(String(params[name]));
          }
        }
        return text;
      };
    }

    const LangContext = createContext('en');

    function useT() {
      return makeT(useContext(LangContext));
    }

    function useLang() {
      const [lang, setLang] = useState(detectLang);
      useEffect(function () {
        let off = null;
        const runtime = localeRuntime();
        if (runtime && typeof runtime.subscribe === 'function') {
          try {
            off = runtime.subscribe(function () { setLang(detectLang()); });
          } catch (_) {
            off = null;
          }
        }
        /* The service may arrive after this mount, or the host may never ship
           one: re-check on a slow tick so the board still follows the browser. */
        const id = setInterval(function () {
          setLang(function (previous) {
            const next = detectLang();
            return next === previous ? previous : next;
          });
        }, 2000);
        return function () {
          if (typeof off === 'function') off();
          clearInterval(id);
        };
      }, []);
      return lang;
    }

    const CSS = [
      '.dshb_root{height:100%;box-sizing:border-box;overflow:auto;padding:26px 30px 44px;font-family:inherit;color:var(--dsw-alias-label-primary,#141413);-webkit-font-smoothing:antialiased}',
      '.dshb_inner{max-width:1060px;margin:0 auto;display:flex;flex-direction:column;gap:16px}',
      '.dshb_head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap}',
      '.dshb_title{margin:0;font-size:22px;font-weight:650;letter-spacing:.2px}',
      '.dshb_sub{margin:6px 0 0;font-size:12.5px;color:var(--dsw-alias-label-secondary,#6b6b66)}',
      '.dshb_live{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:var(--dsw-alias-label-secondary,#6b6b66);padding:7px 13px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:var(--dsw-alias-bg-layer-3,#fff);font-variant-numeric:tabular-nums}',
      '.dshb_dot{width:7px;height:7px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.16)}',
      '.dshb_board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;grid-auto-flow:row dense;align-items:stretch}',
      '@media (max-width:920px){.dshb_board{grid-template-columns:repeat(2,minmax(0,1fr))}.dshb_board>.dshb_tile{grid-column:span 2}.dshb_board>.dshb_tileNarrow{grid-column:span 1}}',
      '.dshb_stat{border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:var(--dsw-alias-bg-layer-3,#fff);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:7px;min-width:0}',
      '.dshb_statLabel{font-size:12px;color:var(--dsw-alias-label-secondary,#6b6b66)}',
      '.dshb_statValue{font-size:23px;font-weight:650;letter-spacing:-.3px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dshb_statValue small{font-size:12px;font-weight:500;color:var(--dsw-alias-label-tertiary,#8f8f88);margin-left:3px}',
      '.dshb_statHint{font-size:11.5px;color:var(--dsw-alias-label-tertiary,#8f8f88);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dshb_card{border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:var(--dsw-alias-bg-layer-3,#fff);border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:13px;min-width:0}',
      '.dshb_cardHead{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.dshb_cardTitle{font-size:13px;font-weight:600;letter-spacing:.2px}',
      '.dshb_cardSub{font-size:11.5px;color:var(--dsw-alias-label-tertiary,#8f8f88)}',
      '.dshb_ghost{appearance:none;font:inherit;font-size:11.5px;color:var(--dsw-alias-label-secondary,#6b6b66);background:transparent;border:1px solid var(--dsw-alias-border-l2,#e6e4dd);border-radius:999px;padding:4px 11px;cursor:pointer}',
      '.dshb_ghost:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}',
      '.dshb_rule{height:1px;background:var(--dsw-alias-border-l2,#e6e4dd);margin:-3px 0 -2px}',
      '.dshb_tile{position:relative;min-width:0;display:flex;flex-direction:column;grid-column:span var(--dshb-span,1)}',
      '.dshb_tile>.dshb_card{flex:1 1 auto}',
      '.dshb_tools{position:absolute;top:-9px;right:9px;display:flex;gap:4px;opacity:0;transition:opacity .12s;z-index:3}',
      '.dshb_tile:hover .dshb_tools,.dshb_tile:focus-within .dshb_tools{opacity:1}',
      '.dshb_tool{appearance:none;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;padding:0;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:var(--dsw-alias-bg-layer-3,#fff);color:var(--dsw-alias-label-secondary,#6b6b66);cursor:pointer;font:inherit;font-size:13px;line-height:1;box-shadow:0 1px 3px rgba(0,0,0,.1)}',
      '.dshb_tool:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#141413)}',
      '.dshb_toolGrip{cursor:grab}',
      '.dshb_toolGrip:active{cursor:grabbing}',
      '.dshb_tileDragging{opacity:.4}',
      '.dshb_tileOver::before{content:"";position:absolute;left:2px;right:2px;top:-3px;height:3px;border-radius:2px;background:var(--dsw-alias-brand-primary,#2f6fed)}',
      '.dshb_tileOverAfter::before{top:auto;bottom:-3px}',
      '.dshb_hidden{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-tertiary,#8f8f88);padding-top:2px}',
      '.dshb_chip{appearance:none;font:inherit;font-size:11.5px;display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:transparent;color:var(--dsw-alias-label-secondary,#6b6b66);cursor:pointer}',
      '.dshb_chip:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#141413)}',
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
      '.dshb_todoEmpty{border:1px dashed var(--dsw-alias-border-l1,#cfcdc4);border-radius:12px;padding:26px 16px;text-align:center;font-size:12.5px;color:var(--dsw-alias-brand-primary,#2f6fed);background:transparent}',
      '.dshb_todoList{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}',
      '.dshb_todoItem{display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid var(--dsw-alias-border-l2,#eeece6)}',
      '.dshb_todoItem:last-child{border-bottom:0}',
      '.dshb_todoMark{appearance:none;flex:none;width:17px;height:17px;margin:1px 0 0;padding:0;border-radius:50%;border:1.5px solid var(--dsw-alias-border-l1,#cfcdc4);background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s,border-color .15s}',
      '.dshb_todoMark:hover{border-color:var(--dsw-alias-brand-primary,#2f6fed)}',
      '.dshb_todoMarkOn{background:var(--dsw-alias-brand-primary,#2f6fed);border-color:var(--dsw-alias-brand-primary,#2f6fed);color:#fff}',
      '.dshb_todoText{flex:1;min-width:0;font-size:12.5px;line-height:1.55;word-break:break-word;white-space:pre-wrap}',
      '.dshb_todoTextDone{text-decoration:line-through;color:var(--dsw-alias-label-tertiary,#8f8f88)}',
      '.dshb_todoDel{appearance:none;flex:none;font:inherit;font-size:14px;line-height:1;color:var(--dsw-alias-label-tertiary,#8f8f88);background:transparent;border:0;border-radius:6px;padding:2px 5px;cursor:pointer;opacity:0;transition:opacity .15s,color .15s}',
      '.dshb_todoItem:hover .dshb_todoDel,.dshb_todoDel:focus-visible{opacity:1}',
      '.dshb_todoDel:hover{color:var(--dsw-alias-label-primary,#141413)}',
      '.dshb_todoFoot{display:flex;align-items:center;gap:8px}',
      '.dshb_todoInput{flex:1;min-width:0;box-sizing:border-box;font:inherit;font-size:12.5px;color:inherit;background:var(--dsw-alias-bg-layer-2,#f7f6f2);border:1px solid transparent;border-radius:11px;padding:9px 12px;outline:none}',
      '.dshb_todoInput::placeholder{color:var(--dsw-alias-label-tertiary,#8f8f88)}',
      '.dshb_todoInput:focus{border-color:var(--dsw-alias-brand-primary,#2f6fed);background:var(--dsw-alias-bg-layer-3,#fff)}',
      '.dshb_todoAdd{appearance:none;flex:none;width:34px;height:34px;border-radius:50%;border:0;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-button-primary-fill,#141413);color:var(--dsw-alias-label-primary-foreground,#fff);transition:filter .15s}',
      '.dshb_todoAdd:hover{filter:brightness(1.25)}',
      '.dshb_todoAdd:disabled{opacity:.35;cursor:default;filter:none}',
      '.dshb_quadRow{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0 0 10px}',
      '.dshb_quadGroup{list-style:none;margin:12px 0 2px;padding:0;font-size:11px;font-weight:600;letter-spacing:.02em;display:flex;align-items:center;gap:5px}',
      '.dshb_quadGroup:first-child{margin-top:2px}',
      '.dshb_quadChip{appearance:none;font:inherit;font-size:11.5px;font-weight:500;line-height:1;padding:6px 11px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,#e6e4dd);background:transparent;color:var(--dsw-alias-label-secondary,#6b6b66);cursor:pointer;transition:background .12s,border-color .12s,color .12s;white-space:nowrap}',
      '.dshb_quadChip:hover{border-color:var(--dsw-alias-border-l1,#cfcdc4);color:var(--dsw-alias-label-primary,#141413)}',
      '.dshb_qcA.dshb_quadChipOn{border-color:#e04a3f;background:rgba(224,74,63,.09);color:#c0392b}',
      '.dshb_qcB.dshb_quadChipOn{border-color:#e08b2f;background:rgba(224,139,47,.1);color:#b8770f}',
      '.dshb_qcC.dshb_quadChipOn{border-color:#3b82f6;background:rgba(59,130,246,.09);color:#2a6fd6}',
      '.dshb_qcD.dshb_quadChipOn{border-color:#2f9e5f;background:rgba(47,158,95,.09);color:#268050}',
      '.dshb_qcAll.dshb_quadChipOn{border-color:#e04a3f;background:rgba(224,74,63,.08);color:#c0392b}',
      '.dshb_triMark{font-size:9px;line-height:1;transform:translateY(-.5px)}',
      '.dshb_triA{color:#e04a3f}',
      '.dshb_triB{color:#e08b2f}',
      '.dshb_triC{color:#3b82f6}',
      '.dshb_triD{color:#2f9e5f}',
      '.dshb_todoQuad{appearance:none;flex:none;font:inherit;font-size:10px;font-weight:700;line-height:1;width:17px;height:17px;margin:1px 0 0;padding:0;border-radius:5px;border:1px solid transparent;cursor:pointer;background:transparent;transition:filter .12s}',
      '.dshb_todoQuad:hover{filter:brightness(.92)}',
      '.dshb_qA{color:#c0392b;background:rgba(192,57,43,.1)}',
      '.dshb_qB{color:#b8770f;background:rgba(224,139,47,.14)}',
      '.dshb_qC{color:#2a6fd6;background:rgba(59,130,246,.1)}',
      '.dshb_qD{color:#268050;background:rgba(47,158,95,.12)}',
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
    function uid() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }
    /* Card order + which cards the reader has removed. Unknown ids are dropped
       and missing ones are appended, so a stale layout never hides a new card. */
    function normalizeLayout(raw) {
      const order = [];
      const hidden = [];
      if (raw && typeof raw === 'object') {
        if (Array.isArray(raw.order)) {
          for (const id of raw.order) {
            if (CARD_ORDER.indexOf(id) >= 0 && order.indexOf(id) < 0) order.push(id);
          }
        }
        if (Array.isArray(raw.hidden)) {
          for (const id of raw.hidden) {
            if (CARD_ORDER.indexOf(id) >= 0 && hidden.indexOf(id) < 0) hidden.push(id);
          }
        }
      }
      for (const id of CARD_ORDER) {
        if (order.indexOf(id) < 0) order.push(id);
      }
      /* A board nobody moved still sits in the 1.5.0 order; lift it to the new default
         so the matching-height pairs land next to each other. */
      if (order.length === ORDER_V1.length && order.every(function (id, i) { return id === ORDER_V1[i]; })) {
        return { order: CARD_ORDER.slice(), hidden: hidden };
      }
      return { order: order, hidden: hidden };
    }
    const CARD_LABEL = {
      tokens: 'stat.tokens',
      cost: 'stat.cost',
      cache: 'stat.cache',
      balance: 'stat.balance',
      todos: 'todo.title',
      pomodoro: 'pomo.title',
      note: 'note.title',
      chart: 'chart.title',
      status: 'status.title',
    };
    /* BCP 47 tag for Intl, given a host locale id. */
    const INTL_TAG = { zh: 'zh-CN', en: 'en-US', ja: 'ja-JP' };
    const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

    function formatDate(d, lang) {
      const id = String(lang || 'en').toLowerCase().split('-')[0];
      if (id === 'zh') {
        return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 星期' + WEEKDAYS[d.getDay()];
      }
      try {
        return new Intl.DateTimeFormat(INTL_TAG[id] || lang || 'en', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        }).format(d);
      } catch (_) {
        return d.toDateString();
      }
    }
    function formatClock(d) {
      return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }
    function formatMinutes(seconds) {
      const s = Math.max(0, Math.round(seconds));
      return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    }
    function formatTokens(n, lang) {
      if (n === null || n === undefined || Number.isNaN(n)) return '—';
      const id = String(lang || 'en').toLowerCase().split('-')[0];
      if (id === 'zh') {
        if (n >= 1e8) return (n / 1e8).toFixed(2) + '亿';
        if (n >= 1e4) return (n / 1e4).toFixed(1) + '万';
        return String(n);
      }
      if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
      if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
      if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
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
    /* icons                                                               */
    /* ------------------------------------------------------------------ */
    function PlusIcon(props) {
      const size = (props && props.size) || 16;
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' },
        h('path', { d: 'M8 3.4v9.2M3.4 8h9.2' })
      );
    }

    /* ------------------------------------------------------------------ */
    /* todo                                                                */
    /* ------------------------------------------------------------------ */
    const QUADS = ['A', 'B', 'C', 'D'];
    const QUAD_RANK = { A: 0, B: 1, C: 2, D: 3 };

    function normalizeTodos(raw) {
      if (!Array.isArray(raw)) return [];
      const out = [];
      for (const item of raw) {
        if (!item || typeof item !== 'object') continue;
        const text = typeof item.text === 'string' ? item.text.trim() : '';
        if (!text) continue;
        out.push({
          id: typeof item.id === 'string' && item.id ? item.id : uid(),
          text: text,
          done: !!item.done,
          at: typeof item.at === 'number' ? item.at : Date.now(),
          q: QUADS.indexOf(item.q) >= 0 ? item.q : 'A',
        });
      }
      out.sort(function (a, b) {
        return QUAD_RANK[a.q] - QUAD_RANK[b.q] || a.at - b.at;
      });
      return out;
    }

    function Todos() {
      const t = useT();
      const [items, setItems] = useState(function () { return normalizeTodos(readJSON(STORE_TODO, [])); });
      const [draft, setDraft] = useState('');
      const [filter, setFilter] = useState('all');
      const inputRef = useRef(null);

      useEffect(function () {
        writeJSON(STORE_TODO, items);
      }, [items]);

      const target = filter === 'all' ? 'A' : filter;

      function add() {
        const text = draft.trim();
        if (!text) return;
        setItems(function (prev) {
          return prev.concat([{ id: uid(), text: text, done: false, at: Date.now(), q: target }]).sort(function (a, b) {
            return QUAD_RANK[a.q] - QUAD_RANK[b.q] || a.at - b.at;
          });
        });
        setDraft('');
        if (inputRef.current) inputRef.current.focus();
      }
      function toggle(id) {
        setItems(function (prev) {
          return prev.map(function (item) {
            return item.id === id ? { id: item.id, text: item.text, done: !item.done, at: item.at, q: item.q } : item;
          });
        });
      }
      function remove(id) {
        setItems(function (prev) { return prev.filter(function (item) { return item.id !== id; }); });
      }
      function cycleQuad(id) {
        setItems(function (prev) {
          return prev.map(function (item) {
            if (item.id !== id) return item;
            const next = QUADS[(QUADS.indexOf(item.q) + 1) % QUADS.length];
            return { id: item.id, text: item.text, done: item.done, at: item.at, q: next };
          }).sort(function (a, b) {
            return QUAD_RANK[a.q] - QUAD_RANK[b.q] || a.at - b.at;
          });
        });
      }

      const open = items.reduce(function (count, item) { return item.done ? count : count + 1; }, 0);
      const canAdd = draft.trim().length > 0;

      const shown = filter === 'all' ? items : items.filter(function (item) { return item.q === filter; });

      const rows = [];
      let prevQuad = null;
      shown.forEach(function (item) {
        if (item.q !== prevQuad) {
          prevQuad = item.q;
          rows.push(h('li', { className: 'dshb_quadGroup dshb_tri' + item.q, key: 'g-' + item.q },
            h('span', { className: 'dshb_triMark' }, '▼'),
            h('span', null, item.q + ' ' + t('todo.quad.' + item.q))
          ));
        }
        rows.push(h('li', { className: 'dshb_todoItem', key: item.id },
          h('button', {
            type: 'button',
            className: 'dshb_todoMark' + (item.done ? ' dshb_todoMarkOn' : ''),
            onClick: function () { toggle(item.id); },
            'aria-pressed': item.done,
            title: item.text,
          }, item.done ? h('svg', { viewBox: '0 0 16 16', width: 10, height: 10, fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d: 'M3 8.4l3.2 3.2L13 5' })) : null),
          h('span', { className: 'dshb_todoText' + (item.done ? ' dshb_todoTextDone' : '') }, item.text),
          h('button', {
            type: 'button',
            className: 'dshb_todoQuad dshb_q' + item.q,
            onClick: function () { cycleQuad(item.id); },
            'aria-label': t('todo.quad.' + item.q),
            title: t('todo.quad.' + item.q),
          }, item.q),
          h('button', {
            type: 'button',
            className: 'dshb_todoDel',
            onClick: function () { remove(item.id); },
            'aria-label': t('todo.remove'),
            title: t('todo.remove'),
          }, '×')
        ));
      });

      const filters = ['all'].concat(QUADS);

      return h('div', { className: 'dshb_card' },
        h('div', { className: 'dshb_cardHead' },
          h('span', { className: 'dshb_cardTitle' }, t('todo.title')),
          open > 0 ? h('span', { className: 'dshb_count' }, t('todo.count', { n: open })) : null
        ),
        h('div', { className: 'dshb_rule' }),
        h('div', { className: 'dshb_quadRow' }, filters.map(function (q) {
          return h('button', {
            type: 'button',
            key: q,
            className: 'dshb_quadChip dshb_qc' + (q === 'all' ? 'All' : q) + (q === filter ? ' dshb_quadChipOn' : ''),
            onClick: function () { setFilter(q); },
            'aria-pressed': q === filter,
            title: q === 'all' ? t('todo.filterAll') : t('todo.quad.' + q),
          }, q === 'all' ? t('todo.filterAll') : q + ' ' + t('todo.quad.' + q));
        })),
        shown.length === 0
          ? h('div', { className: 'dshb_todoEmpty' }, items.length === 0 ? t('todo.empty') : t('todo.emptyQuad'))
          : h('ul', { className: 'dshb_todoList' }, rows),
        h('div', { className: 'dshb_todoFoot' },
          h('input', {
            ref: inputRef,
            className: 'dshb_todoInput',
            type: 'text',
            value: draft,
            placeholder: t('todo.placeholder'),
            'aria-label': t('todo.add'),
            onChange: function (event) { setDraft(event.target.value); },
            onKeyDown: function (event) {
              if (event.key === 'Enter') {
                event.preventDefault();
                add();
              } else if (event.key === 'Escape') {
                setDraft('');
                event.target.blur();
              }
            },
          }),
          h('button', {
            type: 'button',
            className: 'dshb_todoAdd',
            onClick: add,
            disabled: !canAdd,
            'aria-label': t('todo.add'),
            title: t('todo.add'),
          }, h(PlusIcon, { size: 16 }))
        )
      );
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
      const t = useT();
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
      const [flashKey, setFlashKey] = useState('');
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
        setFlashKey(state.mode === 'focus' ? 'pomo.flashFocus' : 'pomo.flashBreak');
        chime();
        const id = setTimeout(function () { setFlashKey(''); }, 6000);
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
        setFlashKey('');
      }

      function reset() {
        setState(function (prev) {
          return { mode: prev.mode, running: false, endAt: null, left: prev.mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS, done: prev.done };
        });
        setFlashKey('');
      }

      function skip() {
        setState(function (prev) {
          const nextMode = prev.mode === 'focus' ? 'break' : 'focus';
          return { mode: nextMode, running: false, endAt: null, left: nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS, done: prev.done };
        });
        setFlashKey('');
      }

      const progress = total > 0 ? Math.min(1, Math.max(0, left / total)) : 0;
      const radius = 82;
      const circumference = 2 * Math.PI * radius;
      const dash = circumference * progress;
      const ringColor = state.mode === 'focus' ? 'var(--dsw-alias-brand-primary,#2f6fed)' : '#22c55e';

      return h('div', { className: 'dshb_card' },
        h('div', { className: 'dshb_cardHead' },
          h('span', { className: 'dshb_cardTitle' }, t('pomo.title')),
          h('span', { className: 'dshb_count' }, t('pomo.done', { n: state.done }))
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
              h('span', { className: 'dshb_modeTag' }, state.mode === 'focus'
                ? (state.running ? t('pomo.focusRunning') : t('pomo.focus'))
                : (state.running ? t('pomo.breakRunning') : t('pomo.break')))
            )
          ),
          h('div', { className: 'dshb_actions' },
            h('button', { type: 'button', className: 'dshb_btn dshb_btnPrimary', onClick: toggle }, state.running ? t('pomo.pause') : t('pomo.start')),
            h('button', { type: 'button', className: 'dshb_btn', onClick: reset }, t('pomo.reset')),
            h('button', { type: 'button', className: 'dshb_btn', onClick: skip }, t('pomo.skip'))
          ),
          h('div', { className: 'dshb_flash' }, flashKey ? t(flashKey) : '')
        )
      );
    }

    /* ------------------------------------------------------------------ */
    /* note                                                                */
    /* ------------------------------------------------------------------ */
    function Note() {
      const t = useT();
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
          h('span', { className: 'dshb_cardTitle' }, t('note.title')),
          h('button', { type: 'button', className: 'dshb_ghost', onClick: function () { setText(''); } }, t('note.clear'))
        ),
        h('textarea', {
          className: 'dshb_note',
          placeholder: t('note.placeholder'),
          value: text,
          onChange: function (event) { setText(event.target.value); },
        }),
        h('div', { className: 'dshb_noteFoot' },
          h('span', null, t('note.stored')),
          h('span', null, t('note.chars', { n: text.length }))
        )
      );
    }

    /* ------------------------------------------------------------------ */
    /* usage-derived cards                                                 */
    /* ------------------------------------------------------------------ */
    function StatusSection() {
      const t = useT();
      const lang = useContext(LangContext);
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

      const layoutParts = useState(function () { return normalizeLayout(readJSON(STORE_LAYOUT, null)); });
      const layout = layoutParts[0];
      const setLayout = layoutParts[1];
      const dragParts = useState(null);
      const dragId = dragParts[0];
      const setDragId = dragParts[1];
      const overParts = useState(null);
      const overId = overParts[0];
      const setOverId = overParts[1];
      const afterParts = useState(false);
      const overAfter = afterParts[0];
      const setOverAfter = afterParts[1];
      const armedParts = useState(null);
      const armed = armedParts[0];
      const setArmed = armedParts[1];

      useEffect(function () {
        writeJSON(STORE_LAYOUT, layout);
      }, [layout]);

      useEffect(function () {
        if (!armed) return undefined;
        function disarm() { setArmed(null); }
        window.addEventListener('mouseup', disarm);
        window.addEventListener('touchend', disarm);
        return function () {
          window.removeEventListener('mouseup', disarm);
          window.removeEventListener('touchend', disarm);
        };
      }, [armed]);

      const hiddenIds = layout.hidden;
      const visible = layout.order.filter(function (id) { return hiddenIds.indexOf(id) < 0; });
      const spans = planSpans(visible);

      function moveCard(fromId, toId, after) {
        if (!fromId || !toId) { setDragId(null); setOverId(null); return; }
        setLayout(function (prev) {
          const order = prev.order.filter(function (id) { return id !== fromId; });
          let at = order.indexOf(toId);
          if (at < 0) at = order.length;
          else if (after) at = at + 1;
          order.splice(at, 0, fromId);
          return { order: order, hidden: prev.hidden };
        });
        setDragId(null);
        setOverId(null);
        setArmed(null);
      }
      function hideCard(id) {
        setLayout(function (prev) {
          if (prev.hidden.indexOf(id) >= 0) return prev;
          return { order: prev.order, hidden: prev.hidden.concat([id]) };
        });
      }
      function restoreCard(id) {
        setLayout(function (prev) {
          return { order: prev.order, hidden: prev.hidden.filter(function (x) { return x !== id; }) };
        });
      }

      const NODES = {
        tokens: h('div', { className: 'dshb_stat' },
          h('span', { className: 'dshb_statLabel' }, t('stat.tokens')),
          h('span', { className: 'dshb_statValue' }, formatTokens(tokens, lang)),
          h('span', { className: 'dshb_statHint' }, totals
            ? t('stat.tokens.hint', { input: formatTokens(totals.inputTokens, lang), output: formatTokens(totals.outputTokens, lang) })
            : t('stat.waiting'))
        ),
        cost: h('div', { className: 'dshb_stat' },
          h('span', { className: 'dshb_statLabel' }, t('stat.cost')),
          h('span', { className: 'dshb_statValue' }, symbol + formatMoney(cost)),
          h('span', { className: 'dshb_statHint' }, calls === null || calls === undefined ? t('stat.waiting') : t('stat.cost.hint', { calls: calls }))
        ),
        cache: h('div', { className: 'dshb_stat' },
          h('span', { className: 'dshb_statLabel' }, t('stat.cache')),
          h('span', { className: 'dshb_statValue' }, totals ? formatTokens(totals.cacheReadTokens, lang) + ' tokens' : '—'),
          h('span', { className: 'dshb_statHint' }, t('stat.cache.hint'))
        ),
        balance: h('div', { className: 'dshb_stat' },
          h('span', { className: 'dshb_statLabel' }, t('stat.balance')),
          h('span', { className: 'dshb_statValue' }, balance === null || balance === undefined ? '—' : symbol + formatMoney(balance)),
          h('span', { className: 'dshb_statHint' }, usage.error ? t('stat.usageDown') : t('stat.balance.hint'))
        ),
        todos: h(Todos),
        pomodoro: h(Pomodoro),
        note: h(Note),
        chart: h('div', { className: 'dshb_card' },
          h('div', { className: 'dshb_cardHead' },
            h('span', { className: 'dshb_cardTitle' }, t('chart.title')),
            h('button', { type: 'button', className: 'dshb_ghost', onClick: refreshUsage }, t('chart.refresh'))
          ),
          days.length === 0
            ? h('div', { className: 'dshb_muted' }, usage.error ? t('chart.error', { message: usage.error }) : t('chart.loading'))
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
        status: h('div', { className: 'dshb_card' },
          h('div', { className: 'dshb_cardHead' },
            h('span', { className: 'dshb_cardTitle' }, t('status.title')),
            h('span', { className: 'dshb_pill' }, t('status.ok'))
          ),
          h('div', { className: 'dshb_rows' },
            row(t('status.model'), current ? (current.displayName || current.provider) + ' · ' + (current.model || '—') : '—'),
            row(t('status.provider'), current && current.provider ? current.provider : '—'),
            row(t('status.skin'), skin ? skin : t('status.skinDefault')),
            row(t('status.api'), usage.error
              ? t('status.apiDown')
              : (usage.at ? t('status.apiOk', { time: formatClock(usage.at) }) : t('status.apiConnecting'))),
            row(t('status.date'), formatDate(now, lang))
          )
        ),
      };

      return h('div', { className: 'dshb_inner' },
        h('header', { className: 'dshb_head' },
          h('div', null,
            h('h1', { className: 'dshb_title' }, t('panel.name')),
            h('p', { className: 'dshb_sub' }, t('head.sub', { date: formatDate(now, lang) }))
          ),
          h('div', { className: 'dshb_live' },
            h('span', { className: 'dshb_dot' }),
            h('span', null, t('head.live')),
            h('span', { style: { color: 'var(--dsw-alias-label-tertiary,#8f8f88)' } }, formatClock(now))
          )
        ),

        h('section', { className: 'dshb_board', title: t('layout.hint') },
          visible.map(function (id) {
            const over = overId === id;
            const cls = ['dshb_tile'];
            if ((CARD_SPAN[id] || 1) === 1) cls.push('dshb_tileNarrow');
            if (dragId === id) cls.push('dshb_tileDragging');
            if (over) cls.push(overAfter ? 'dshb_tileOverAfter' : 'dshb_tileOver');
            return h('div', {
              key: id,
              className: cls.join(' '),
              style: { '--dshb-span': String(spans[id] || 1) },
              draggable: armed === id,
              onDragStart: function (event) {
                setDragId(id);
                try {
                  event.dataTransfer.effectAllowed = 'move';
                  event.dataTransfer.setData('text/plain', id);
                } catch (_) { /* older engines */ }
              },
              onDragEnd: function () {
                setDragId(null); setOverId(null); setArmed(null);
              },
              onDragOver: function (event) {
                if (!dragId || dragId === id) return;
                event.preventDefault();
                try { event.dataTransfer.dropEffect = 'move'; } catch (_) { /* ignore */ }
                const box = event.currentTarget.getBoundingClientRect();
                setOverId(id);
                setOverAfter(event.clientY - box.top > box.height / 2);
              },
              onDragLeave: function () {
                setOverId(function (prev) { return prev === id ? null : prev; });
              },
              onDrop: function (event) {
                event.preventDefault();
                moveCard(dragId, id, overId === id && overAfter);
              },
            },
            h('div', { className: 'dshb_tools' },
              h('button', {
                type: 'button',
                className: 'dshb_tool dshb_toolGrip',
                onMouseDown: function () { setArmed(id); },
                onTouchStart: function () { setArmed(id); },
                'aria-label': t('layout.drag'),
                title: t('layout.drag'),
              }, '⠿'),
              h('button', {
                type: 'button',
                className: 'dshb_tool',
                onClick: function () { hideCard(id); },
                'aria-label': t('layout.remove'),
                title: t('layout.remove'),
              }, '×')
            ),
            NODES[id]
          );
          })
        ),

        hiddenIds.length === 0 ? null : h('div', { className: 'dshb_hidden' },
          h('span', null, t('layout.hidden', { n: hiddenIds.length })),
          hiddenIds.map(function (id) {
            return h('button', {
              type: 'button',
              className: 'dshb_chip',
              key: id,
              onClick: function () { restoreCard(id); },
              title: t('layout.restore'),
            }, '+ ' + t(CARD_LABEL[id]));
          })
        )
      );
    }

    function row(key, value) {
      return h('div', { className: 'dshb_row' },
        h('span', { className: 'dshb_rowKey' }, key),
        h('span', { className: 'dshb_rowVal' }, value)
      );
    }

    function Page() {
      const lang = useLang();
      return h(LangContext.Provider, { value: lang },
        h('div', { className: 'dshb_root' },
          h('style', { 'data-dsh-bento': '1' }, CSS),
          h(StatusSection)
        )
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
        pluginCtx = ctx;
        const slots = ctx.slots;
        const disposers = [];
        disposers.push(slots.inject('sidebar.panellist', function () {
          return slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: PANEL_ORDER,
            label: function () { return makeT(detectLang())('panel.name'); },
          }, RowIcon);
        }));
        disposers.push(slots.inject('main', function () {
          return slots.register({ name: 'main', key: PANEL_ID }, Page);
        }));
        return function () {
          pluginCtx = null;
          for (const dispose of disposers.splice(0)) dispose();
        };
      },
    };
  },
});
