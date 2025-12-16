import { IPollRepository } from '../../domain/repositories/IPollRepository';
import { IVoteRepository } from '../../domain/repositories/IVoteRepository';

export class VoteUseCase {
  constructor(
    private pollRepo: IPollRepository,
    private voteRepo: IVoteRepository 
  ) {}

  async execute(userId: string, pollId: string, optionId: string) {
    const poll = await this.pollRepo.findById(pollId);
    if (!poll) throw new Error("Enquete não encontrada.");

    if (!poll.isActive()) throw new Error("Enquete fechada ou fora do prazo.");

    if (poll.expectedVotes) {
      const currentVotes = await this.pollRepo.countVotes(pollId);
      if (currentVotes >= poll.expectedVotes) {
        await this.pollRepo.updateStatus(poll.id, 'CLOSED');
        throw new Error("Limite de votos atingido.");
      }
    }

    const alreadyVoted = await this.voteRepo.hasUserVoted(userId, pollId);
    if (alreadyVoted) throw new Error("Usuário já votou nesta enquete.");

    await this.voteRepo.vote(userId, pollId, optionId);
    
    
    if (poll.expectedVotes) {
        const newTotal = await this.pollRepo.countVotes(pollId);
        if (newTotal >= poll.expectedVotes) {
            await this.pollRepo.updateStatus(poll.id, 'CLOSED');
        }
    }
  }
}