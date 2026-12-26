import type { AgentId } from "@/core/agents";

export type PermissionLevel = "auto" | "approval" | "blocked";
export type Actor = AgentId | "human" | "core";

export interface AgentContent {
  name: string;
  /** One sentence: what this role is for. */
  role: string;
  tasks: string[];
  example: { trigger: string; action: string; result: string };
  worksWith: AgentId[];
}

/** Closing thought of a section, followed by the demo CTA. */
export interface Outro {
  title: string;
  text: string;
}

/** Every language file has to satisfy this shape, so a missing translation is a type error. */
export interface SiteContent {
  meta: { title: string; description: string; ogAlt: string; siteDescription: string };
  common: {
    skip: string;
    planned: string;
    inDevelopment: string;
    example: string;
    preview: string;
    demoCta: string;
    close: string;
    language: string;
    menuOpen: string;
    menuClose: string;
    home: string;
    mainNav: string;
    footerNav: string;
    coreAlt: string;
  };
  nav: { demo: string; features: string; useCases: string; security: string; setup: string; faq: string };
  hero: { eyebrow: string; title: string[]; sub: string; secondary: string; status: string };
  problem: {
    title: string;
    text: string;
    before: string;
    after: string;
    tasks: { source: string; title: string; detail: string; result: string; human?: boolean }[];
    closing: string;
  };
  solution: {
    title: [string, string];
    text: string;
    steps: { title: string; text: string }[];
    note: string;
  };
  agents: {
    title: string;
    text: string;
    hint: string;
    tabsLabel: string;
    back: string;
    tasksTitle: string;
    exampleTitle: string;
    withTitle: string;
    exampleLabels: { trigger: string; action: string; result: string };
    note: string;
    items: Record<AgentId, AgentContent>;
  };
  demo: {
    title: string;
    text: string;
    label: string;
    company: string;
    teamTitle: string;
    logTitle: string;
    human: string;
    controls: { start: string; pause: string; resume: string; next: string; prev: string; restart: string; step: string; of: string };
    waiting: string;
    approveHint: string;
    steps: { title: string; text: string; actor: Actor; log: string }[];
    mail: { from: string; address: string; subject: string; time: string; body: string[]; new: string };
    classify: { title: string; rows: { label: string; value: string }[] };
    knowledge: { title: string; object: string; rows: { label: string; value: string }[]; source: string };
    calendar: { title: string; who: string; days: string[]; busy: string; free: string; slots: string[] };
    /** "{slot}" is replaced with the chosen appointment. */
    reply: { title: string; to: string; body: string[]; draft: string };
    approval: { title: string; question: string; slotLabel: string; approve: string; note: string };
    confirm: { title: string; text: string; simulated: string };
    record: { title: string; rows: { label: string; value: string }[]; done: string };
    outro: Outro;
  };
  knowledge: {
    title: [string, string];
    text: string;
    layers: { id: string; name: string; detail: string }[];
    askLabel: string;
    questions: { q: string; a: string; uses: { layer: string; excerpt: string }[] }[];
    sourcesLabel: string;
    note: string;
  };
  integrations: {
    title: [string, string];
    text: string;
    listLabel: string;
    items: { name: string; kind: "mail" | "calendar" | "suite" | "finance" | "api"; inflow: string; outflow: string }[];
    inLabel: string;
    outLabel: string;
    note: string;
  };
  useCases: {
    title: string;
    text: string;
    tabsLabel: string;
    labels: { situation: string; task: string; decision: string; benefit: string };
    items: { id: string; name: string; headline: string; situation: string; task: string; decision: string; benefit: string }[];
    note: string;
    outro: Outro;
  };
  benefits: {
    title: string;
    text: string;
    without: string;
    with: string;
    switchLabel: string;
    dayWithout: string;
    dayWith: string;
    blocks: { focus: string; customer: string; admin: string; search: string; approve: string };
    legend: string;
    items: { title: string; text: string }[];
    goal: string;
  };
  security: {
    title: string;
    text: string;
    panelTitle: string;
    levels: Record<PermissionLevel, string>;
    actions: { name: string; level: PermissionLevel; outcome: Record<PermissionLevel, string> }[];
    outcomeLabel: string;
    reset: string;
    principles: { title: string; text: string }[];
    note: string;
    errors: { title: string; text: string; items: { title: string; text: string }[] };
    /** What exists, what is being built, what is only planned. In that order. */
    status: { title: string; text: string; groups: { label: string; items: string[] }[] };
  };
  process: { title: string; text: string; youLabel: string; steps: { title: string; text: string; you: string }[] };
  faq: { title: string; text: string; items: { q: string; a: string }[] };
  final: { title: string; text: string; /** Shown with the booking link only; must match the booking page. */ booking: string; founders: { title: string; text: string } };
  footer: { text: string; sections: string; legal: string; imprint: string; privacy: string; rights: string; contact: string };
  modal: {
    title: string;
    text: string;
    fields: { name: string; company: string; email: string; message: string; optional: string };
    errors: { required: string; email: string; summary: string };
    submit: string;
    sending: string;
    success: { title: string; text: string };
    failure: string;
    privacy: string;
    preview: { badge: string; text: string; submit: string; result: string };
    closed: { title: string; text: string; expectTitle: string; expect: string[]; prepare: string };
  };
  legal: {
    back: string;
    draft: string;
    imprint: { title: string; intro: string; missingTitle: string; missing: string[] };
    privacy: { title: string; intro: string; sections: { title: string; text: string }[]; missingTitle: string; missing: string[] };
  };
  notFound: { title: string; text: string; cta: string };
}
