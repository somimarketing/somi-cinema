// SOMI XL accounts, after the door: what each signed-in person may run today, and the plan that decides it.
//   XL_RUNS_PER_DAY   runs a day for an account on the free plan (default 5). Per UTC day, per person.
// An admin (app_metadata.xl_admin, see server/somi-auth.ts) has no daily limit, sees every run in the history and the
// day's usage of everyone. The studio-wide caps of server/guard.ts still apply to everyone else on top of this
// (FREEFIELD_MAX_RUNS_PER_DAY across all accounts, FREEFIELD_MAX_ACTIVE at once): they keep the GPU bill bounded
// whatever the number of accounts.
//
// Payments are an interface with no provider behind it yet. Billing.plan() decides the allowance and Billing.checkout()
// is where a paid plan will be bought; NoBilling, the one implementation, puts everyone on the free plan and answers
// checkout with "not yet". A provider is a new class behind the same two methods, and nothing else changes.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Account } from "./somi-auth.ts";

export type Plan = {
  id: string;
  /** shown to the person, in Spanish */
  name: string;
  /** null: no daily limit */
  runsPerDay: number | null;
};

export interface Billing {
  /** the payment provider's name, or null while there is none */
  readonly provider: string | null;
  /** the plan this account is on now */
  plan(account: Account): Plan;
  /** start buying a plan: the page to send the person to. Throws BillingUnavailable until a provider exists. */
  checkout(account: Account, planId: string): Promise<{ url: string }>;
}

export class BillingUnavailable extends Error {
  constructor() { super("Los pagos todavía no están disponibles. Escríbenos si necesitas más corridas."); }
}

export class NoBilling implements Billing {
  readonly provider = null;
  private readonly freeRunsPerDay: number;
  constructor(freeRunsPerDay = 5) {
    this.freeRunsPerDay = freeRunsPerDay;
  }

  plan(account: Account): Plan {
    if (account.admin) return { id: "admin", name: "Administrador", runsPerDay: null };
    if (account.runsPerDay !== undefined) return { id: "custom", name: "Personalizado", runsPerDay: account.runsPerDay };
    return { id: "free", name: "Gratis", runsPerDay: this.freeRunsPerDay };
  }

  async checkout(_account: Account, _planId: string): Promise<{ url: string }> {
    throw new BillingUnavailable();
  }
}

type Day = { day: string; users: Record<string, { runs: number; email: string }> };

/** Runs started per account per UTC day, kept in one small file next to the history (<out>/usage.json). */
export class Usage {
  private state: Day;
  private readonly file?: string;
  private readonly now: () => Date;
  constructor(file?: string, now: () => Date = () => new Date()) {
    this.file = file;
    this.now = now;
    this.state = this.load();
  }

  runsToday(id: string): number {
    this.roll();
    return this.state.users[id]?.runs ?? 0;
  }

  /** Why this account may not start another run today, or null when it may. In Spanish: the person reads it. */
  refuse(account: Account, plan: Plan): string | null {
    if (plan.runsPerDay === null) return null;
    const used = this.runsToday(account.id);
    if (used < plan.runsPerDay) return null;
    return plan.runsPerDay === 0
      ? "Tu cuenta todavía no tiene corridas disponibles. Escríbenos para activarla."
      : `Ya usaste tus ${plan.runsPerDay} corridas de hoy. Se renuevan a las 00:00 UTC.`;
  }

  record(account: Account): void {
    this.roll();
    const u = (this.state.users[account.id] ??= { runs: 0, email: account.email });
    u.runs += 1;
    u.email = account.email;
    this.save();
  }

  /** What /api/account says about today. */
  status(account: Account, plan: Plan) {
    const used = this.runsToday(account.id);
    return { runs_today: used, runs_per_day: plan.runsPerDay,
      runs_left: plan.runsPerDay === null ? null : Math.max(0, plan.runsPerDay - used) };
  }

  /** Everyone's runs today, most first: for an admin only. */
  today(): { day: string; accounts: { id: string; email: string; runs: number }[]; runs: number } {
    this.roll();
    const accounts = Object.entries(this.state.users).map(([id, u]) => ({ id, email: u.email, runs: u.runs }))
      .sort((a, b) => b.runs - a.runs || a.email.localeCompare(b.email));
    return { day: this.state.day, accounts, runs: accounts.reduce((n, a) => n + a.runs, 0) };
  }

  private day(): string {
    return this.now().toISOString().slice(0, 10);
  }

  private roll(): void {
    if (this.state.day !== this.day()) this.state = { day: this.day(), users: {} };
  }

  private load(): Day {
    try {
      if (this.file && existsSync(this.file)) {
        const s = JSON.parse(readFileSync(this.file, "utf-8"));
        if (typeof s.day === "string" && s.users && typeof s.users === "object") return { day: s.day, users: s.users };
      }
    } catch { /* a damaged file starts the day's count again */ }
    return { day: this.day(), users: {} };
  }

  private save(): void {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.state) + "\n");
    renameSync(tmp, this.file);
  }
}
