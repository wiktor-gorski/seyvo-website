"use client";

import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from "react";
import type { DemoConfig } from "@/config/site";
import type { SiteContent } from "@/content";
import type { Locale } from "@/i18n/routing";
import { DemoDialog } from "./DemoDialog";
import { Icon } from "./Icon";

interface Ctx {
  open: () => void;
  config: DemoConfig;
  label: string;
}

const DemoContext = createContext<Ctx | null>(null);

/** One dialog for the whole page; every CTA goes through <DemoButton>. */
export function DemoProvider({ children, config, content, common, locale }: { children: ReactNode; config: DemoConfig; content: SiteContent["modal"]; common: Pick<SiteContent["common"], "demoCta" | "close"> & { demoLink: string }; locale: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = useCallback(() => dialog.current?.showModal(), []);
  const value = useMemo(() => ({ open, config, label: common.demoCta }), [open, config, common.demoCta]);
  return (
    <DemoContext.Provider value={value}>
      {children}
      {config.mode !== "booking" && <DemoDialog ref={dialog} mode={config.mode} content={content} closeLabel={common.close} demoLink={common.demoLink} locale={locale} />}
    </DemoContext.Provider>
  );
}

export function DemoButton({ size = "md", className, onOpen }: { size?: "sm" | "md" | "lg"; className?: string; onOpen?: () => void }) {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("DemoButton must be used inside DemoProvider");
  const cls = `btn btn--primary btn--${size} ${className ?? ""}`;
  const inner = (
    <>
      <span>{ctx.label}</span>
      <Icon name="arrow" size={size === "sm" ? 16 : 20} className="btn__icon" />
    </>
  );
  if (ctx.config.mode === "booking" && ctx.config.bookingUrl)
    return (
      <a className={cls} href={ctx.config.bookingUrl} rel="noopener">
        {inner}
      </a>
    );
  return (
    <button
      type="button"
      className={cls}
      aria-haspopup="dialog"
      onClick={() => {
        onOpen?.();
        ctx.open();
      }}
    >
      {inner}
    </button>
  );
}
