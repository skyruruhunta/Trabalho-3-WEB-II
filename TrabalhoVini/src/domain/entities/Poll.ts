export type PollStatus = 'OPEN' | 'CLOSED';
export type PollVisibility = 'PUBLIC' | 'PRIVATE';

export class Poll {
  constructor(
    public readonly id: string,
    public title: string,
    public description: string | null,
    public visibility: PollVisibility,
    public status: PollStatus,
    public startAt: Date,
    public endAt: Date | null,
    public expectedVotes: number | null,
    public createdById: string,
    public options?: { id: string; text: string }[]
  ) {}

  public isExpired(): boolean {
    if (this.status === 'CLOSED') return true;
    const now = new Date();
    if (this.endAt && now > this.endAt) return true;
    return false;
  }

  public isActive(): boolean {
    const now = new Date();
    return this.status === 'OPEN' && now >= this.startAt && !this.isExpired();
  }
}