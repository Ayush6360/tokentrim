/*
 * Abuse and cost guards for the intake endpoint.
 *
 * Both live in server memory, which is enough for one instance and a demo:
 * they reset when the server restarts, and each serverless instance has its
 * own copy. A shared store (the Day 5 database) would make them global.
 */

export interface Clock {
  now(): number;
}
const systemClock: Clock = { now: () => Date.now() };

/** Sliding-window limit per key (client IP): at most `max` calls per `windowMs`. */
export class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private max: number,
    private windowMs: number,
    private clock: Clock = systemClock,
  ) {}

  /** Records a hit and returns true if it is allowed. */
  allow(key: string): boolean {
    const now = this.clock.now();
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.max) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }
}

/** Stops calling the LLM once today's estimated spend (UTC day) reaches the cap. */
export class DailySpendCap {
  private day = "";
  private spentUsd = 0;

  constructor(
    private capUsd: number,
    private clock: Clock = systemClock,
  ) {}

  private rollover(): void {
    const today = new Date(this.clock.now()).toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.spentUsd = 0;
    }
  }

  canSpend(): boolean {
    this.rollover();
    return this.spentUsd < this.capUsd;
  }

  record(usd: number): void {
    this.rollover();
    this.spentUsd += usd;
  }

  get spent(): number {
    this.rollover();
    return this.spentUsd;
  }
}
