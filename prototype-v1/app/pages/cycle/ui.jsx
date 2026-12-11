import React, { useRef } from "react";
import { Icon } from "../../visuals.jsx";

export function useHorizontalDrag() {
  const drag = useRef(null);
  return {
    onPointerDown(event) {
      const strip = event.currentTarget;
      drag.current = event.pointerType === "mouse" && event.button === 0 && strip.scrollWidth > strip.clientWidth
        ? {x:event.clientX,left:strip.scrollLeft,moved:false} : null;
    },
    onPointerMove(event) {
      const gesture = drag.current;
      if (!gesture || !(event.buttons & 1)) return;
      const offset = event.clientX - gesture.x;
      const strip = event.currentTarget;
      if (!gesture.moved) {
        if (Math.abs(offset) < 6) return;
        gesture.moved = true;
        strip.setPointerCapture(event.pointerId);
      }
      strip.scrollLeft = gesture.left - offset;
    },
    onPointerCancel() { drag.current = null; },
    onClickCapture(event) {
      if (drag.current?.moved) event.stopPropagation();
      drag.current = null;
    },
  };
}

export function Choices({ items, value, onChange, label }) {
  const values = Array.isArray(value) ? value : [value];
  return (
    <div className="cycle-choices" role="group" aria-label={label}>
      {items.map((item) => {
        const [key, name] = Array.isArray(item) ? item : [item, item];
        return (
          <button
            type="button"
            key={key}
            aria-pressed={values.includes(key)}
            onClick={() => onChange(key)}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
export const toggle = (xs, k) =>
  xs.includes(k) ? xs.filter((x) => x !== k) : [...xs, k];
export function Header({ title, back, backLabel = "返回", action }) {
  return (
    <header className="cycle-header">
      {back && (
        <button className="iconbtn" aria-label={backLabel} onClick={back}>
          <Icon name="back" className="lb-icon-control" />
        </button>
      )}
      <h2>{title}</h2>
      {action}
    </header>
  );
}
export function Page({ title, back, backLabel, action, header, children, footer, floatingFooter = false, error }) {
  return (
    <>
      <div className="screen cycle-page">
        {header ?? <Header {...{ title, back, backLabel, action }} />}
        {children}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {footer && floatingFooter && <div className="cycle-footer cycle-footer-floating">{footer}</div>}
      </div>
      {footer && !floatingFooter && <div className="footer cycle-footer">{footer}</div>}
    </>
  );
}
export function Button({ children, onClick, secondary, disabled, className = "" }) {
  return (
    <button
      className={["btn", secondary && "secondary", className].filter(Boolean).join(" ")}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
export function Field({ title, children }) {
  return (
    <section className="cycle-field">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
export function Scope({ value, onChange }) {
  return (
    <Field title="应用范围">
      <Choices
        items={[
          [false, "仅本次"],
          [true, "本次及后续"],
        ]}
        value={value}
        onChange={onChange}
      />
    </Field>
  );
}
