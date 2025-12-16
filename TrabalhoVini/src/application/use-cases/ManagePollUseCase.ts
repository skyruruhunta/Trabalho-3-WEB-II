import { IPollRepository } from '../../domain/repositories/IPollRepository';
import { IVoteRepository } from '../../domain/repositories/IVoteRepository';

export class ManagePollUseCase {
  constructor(
    private pollRepo: IPollRepository,
    private voteRepo: IVoteRepository 
  ) {}

  async getDetails(pollId: string, userId: string) {
    const poll = await this.pollRepo.findById(pollId);
    if (!poll) throw new Error("Enquete não encontrada.");

    const userVoted = await this.voteRepo.hasUserVoted(userId, pollId);
    
    return {
      ...poll,
      userVoted
    };
  }

  async close(pollId: string, userId: string) {
    const poll = await this.pollRepo.findById(pollId);
    if (!poll) throw new Error("Enquete não encontrada.");

    if (poll.createdById !== userId) {
      throw new Error("Apenas o criador pode encerrar a enquete.");
    }

    await this.pollRepo.updateStatus(pollId, 'CLOSED');
  }

  async extend(pollId: string, userId: string, endAt: string, expectedVotes: number) {
    const poll = await this.pollRepo.findById(pollId);
    if (!poll) throw new Error("Enquete não encontrada.");

    if (poll.createdById !== userId) {
      throw new Error("Apenas o criador pode estender a enquete.");
    }

    const newEndDate = new Date(endAt);
    if (newEndDate < new Date()) {
        throw new Error("A nova data deve ser no futuro.");
    }

    await this.pollRepo.updateExtension(pollId, newEndDate, expectedVotes);
  }
}