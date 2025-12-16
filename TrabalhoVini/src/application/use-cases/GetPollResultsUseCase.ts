import { IPollRepository } from '../../domain/repositories/IPollRepository';
import { IVoteRepository } from '../../domain/repositories/IVoteRepository';

export class GetPollResultsUseCase {
  constructor(
    private pollRepo: IPollRepository,
    private voteRepo: IVoteRepository
  ) {}

  async execute(userId: string, pollId: string) {
    const poll = await this.pollRepo.findById(pollId);
    if (!poll) throw new Error("Enquete não encontrada.");
   
    if (poll.visibility === 'PRIVATE' && poll.createdById !== userId) {
      throw new Error("Acesso negado: Resultados privados.");
    }

    return await this.voteRepo.getResults(pollId);
  }
}