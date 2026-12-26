/** Validation shared by the form and the API route. */
export interface DemoRequest {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  message: string;
}

export type DemoErrors = Partial<Record<keyof DemoRequest, "required" | "email">>;

const LIMITS: Record<keyof DemoRequest, number> = { firstName: 80, lastName: 80, company: 160, email: 200, message: 2000 };

export function parseDemoRequest(input: unknown): { data: DemoRequest; errors: DemoErrors } {
  const src = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const data = Object.fromEntries(
    Object.entries(LIMITS).map(([k, max]) => [k, typeof src[k] === "string" ? (src[k] as string).trim().slice(0, max) : ""]),
  ) as unknown as DemoRequest;
  const errors: DemoErrors = {};
  for (const k of ["firstName", "lastName", "company", "email"] as const) if (!data[k]) errors[k] = "required";
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = "email";
  return { data, errors };
}
