import React, { useEffect, useId, useRef } from "react";

export function PlanDeleteDialog({ name, onCancel, onDelete }) {
  const titleId = useId();
  const messageId = useId();
  const overlay = useRef(null);
  const cancel = useRef(null);
  const confirm = useRef(null);

  useEffect(() => {
    const element = overlay.current;
    const phone = element.parentElement;
    const previous = document.activeElement;
    const fallback = [...phone.querySelectorAll(".discover-plan-more")]
      .find(button => button.getAttribute("aria-label") === name + "的更多操作");
    const siblings = [...phone.children].filter(child => child !== element).map(child => [child, child.inert]);
    siblings.forEach(([child]) => { child.inert = true; });
    cancel.current.focus({preventScroll:true});
    return () => {
      siblings.forEach(([child,inert]) => { child.inert = inert; });
      if (previous?.isConnected && previous !== document.body) previous.focus({preventScroll:true});
      else if (fallback?.isConnected) fallback.focus({preventScroll:true});
    };
  }, [name]);

  function handleKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    } else if (event.key === "Tab") {
      event.preventDefault();
      (event.target === cancel.current ? confirm.current : cancel.current).focus();
    }
  }

  return <div className="sheet-shade frequency-dialog-overlay" ref={overlay}>
    <section className="sheet plan-delete-dialog" role="dialog" aria-modal="true"
      aria-labelledby={titleId} aria-describedby={messageId} onKeyDown={handleKey}>
      <h2 id={titleId}>删除个人计划？</h2>
      <p id={messageId}>将从「我的计划」删除「{name}」。已保存的训练记录和进行中的训练会保留。</p>
      <div className="plan-delete-actions">
        <button type="button" className="btn secondary" ref={cancel} onClick={onCancel}>取消</button>
        <button type="button" className="btn danger" ref={confirm} onClick={onDelete}>确认删除</button>
      </div>
    </section>
  </div>;
}
