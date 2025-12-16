import { IVoteRepository } from '../../../domain/repositories/IVoteRepository';
import { prisma } from './PrismaClient';

export class PrismaVoteRepository implements IVoteRepository {
  async hasUserVoted(userId: string, pollId: string): Promise<boolean> {
    const count = await prisma.vote.count({ where: { userId, pollId } });
    return count > 0;
  }

  async vote(userId: string, pollId: string, optionId: string): Promise<void> {
    await prisma.vote.create({
      data: { userId, pollId, optionId }
    });
  }

  async getResults(pollId: string): Promise<any> {
    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      include: { options: { include: { _count: { select: { votes: true } } } } }
    });

    if (!poll) return null;

    const totalVotes = poll.options.reduce((acc, opt) => acc + opt._count.votes, 0);
    
    return {
      pollId: poll.id,
      title: poll.title,
      totalVotes,
      status: poll.status,
      options: poll.options.map(opt => ({
        id: opt.id,
        text: opt.text,
        votes: opt._count.votes,
        percentage: totalVotes === 0 ? 0 : Number(((opt._count.votes / totalVotes) * 100).toFixed(2))
      }))
    };
  }
}