export interface IVoteRepository {
  hasUserVoted(userId: string, pollId: string): Promise<boolean>;
  vote(userId: string, pollId: string, optionId: string): Promise<void>;
  getResults(pollId: string): Promise<any>;
}