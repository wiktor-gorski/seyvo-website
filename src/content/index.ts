import type { Locale } from "@/i18n/routing";
import type { SiteContent } from "./types";
import de from "./de";
import en from "./en";
import fr from "./fr";
import it from "./it";

const content: Record<Locale, SiteContent> = { de, en, fr, it };

/** Server-side access. Client components receive only the slice they need as props. */
export const getContent = (locale: Locale): SiteContent => content[locale];

export type { SiteContent, AgentContent, PermissionLevel, Actor } from "./types";
