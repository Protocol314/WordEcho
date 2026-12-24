(function () {
  const NAME = 'word-echo';

  function clear() {
    CSS.highlights.delete(NAME);
  }

  function highlight(text) {
    clear();
    // 빈 선택만 무시. 한 글자/공백/특수문자도 허용
    if (!text || text.length > 500) return;

    const ranges = [];
    const lower = text.toLowerCase();
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          const p = node.parentElement;
          if (!p || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT'].includes(p.tagName)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    let node;
    while ((node = walker.nextNode())) {
      const content = node.textContent;
      const lowerContent = content.toLowerCase();
      let idx = 0;
      while ((idx = lowerContent.indexOf(lower, idx)) !== -1) {
        const range = new Range();
        range.setStart(node, idx);
        range.setEnd(node, idx + text.length);
        ranges.push(range);
        idx += lower.length;
      }
    }

    if (ranges.length) {
      CSS.highlights.set(NAME, new Highlight(...ranges));
    }
  }

  let timer;
  document.addEventListener('selectionchange', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const sel = getSelection();
      // trim 하지 않음 > 공백/특수문자 그대로 인식
      highlight(sel ? sel.toString() : '');
    }, 80);
  });
})();
