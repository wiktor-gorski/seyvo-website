/** Stable ids and accent colours of the six illustrative agent roles. */
export const AGENT_IDS = [
  "communication",
  "administration",
  "organisation",
  "sales",
  "research",
  "knowledge",
] as const;

export type AgentId = (typeof AGENT_IDS)[number];

export const AGENT_COLORS: Record<AgentId, string> = {
  communication: "#6DE5FF",
  administration: "#93A9FF",
  organisation: "#62E6B8",
  sales: "#C7A0FF",
  research: "#4F92FF",
  knowledge: "#DCE6F5",
};
