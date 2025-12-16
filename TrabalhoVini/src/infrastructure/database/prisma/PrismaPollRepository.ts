import { IPollRepository, CreatePollInput } from '../../../domain/repositories/IPollRepository';
import { Poll } from '../../../domain/entities/Poll';
import { prisma } from './PrismaClient';

export class PrismaPollRepository implements IPollRepository {
  async create(data: CreatePollInput): Promise<Poll> {

    const categoryToSave = data.categories && data.categories.length > 0 
      ? data.categories[0] 
      : null;

    const created = await prisma.poll.create({
      data: {
        title: data.title,
        description: data.description,
        category: categoryToSave,
        visibility: data.visibility,
        status: 'OPEN',
        startAt: data.startAt || new Date(),
        endAt: data.endAt,
        expectedVotes: data.expectedVotes,
        createdById: data.userId,
        options: {
          create: data.options.map(text => ({ text }))
        }
      },
      include: { options: true }
    });

    return new Poll(
      created.id, created.title, created.description, created.visibility as any, 
      created.status as any, created.startAt, created.endAt, created.expectedVotes, 
      created.createdById, created.options
    );
  }

  async findById(id: string): Promise<Poll | null> {
    const found = await prisma.poll.findUnique({ where: { id }, include: { options: true } });
    if (!found) return null;
    return new Poll(
      found.id, found.title, found.description, found.visibility as any, 
      found.status as any, found.startAt, found.endAt, found.expectedVotes, 
      found.createdById, found.options
    );
  }

  async findByTitle(title: string, userId: string): Promise<Poll | null> {
    const found = await prisma.poll.findFirst({
      where: { 
        title: title,
        createdById: userId
      },
      include: { options: true }
    });

    if (!found) return null;
    
    return new Poll(
      found.id, found.title, found.description, found.visibility as any, 
      found.status as any, found.startAt, found.endAt, found.expectedVotes, 
      found.createdById, found.options
    );
  }

  async findAll(filters: any): Promise<any> {
    const { page = 1, limit = 10, category, status, visibility, createdFrom, createdTo } = filters;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    if (status) where.status = status;
    if (category) where.category = category;
    
    if (visibility) where.visibility = visibility; 

    if (createdFrom || createdTo) {
      where.createdAt = {};
      if (createdFrom) where.createdAt.gte = new Date(createdFrom);
      if (createdTo) where.createdAt.lte = new Date(createdTo);
    }

    const [total, polls] = await Promise.all([
      prisma.poll.count({ where }),
      prisma.poll.findMany({ 
        where, 
        skip, 
        take: Number(limit), 
        include: { options: true },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    return { total, page: Number(page), limit: Number(limit), data: polls };
  }

  async updateStatus(id: string, status: 'OPEN' | 'CLOSED'): Promise<void> {
    await prisma.poll.update({ where: { id }, data: { status } });
  }

  async updateExtension(id: string, endAt: Date, expectedVotes: number): Promise<void> {
    await prisma.poll.update({ where: { id }, data: { endAt, expectedVotes } });
  }

  async countVotes(pollId: string): Promise<number> {
    return await prisma.vote.count({ where: { pollId } });
  }

  async getUserHistory(userId: string, type: 'created' | 'voted', page: number, limit: number): Promise<any> {
    const skip = (Number(page) - 1) * Number(limit);
    if (type === 'created') {
      return prisma.poll.findMany({ where: { createdById: userId }, skip, take: Number(limit) });
    } else {
      const votes = await prisma.vote.findMany({
        where: { userId },
        include: { poll: true, option: true },
        skip,
        take: Number(limit)
      });
      return votes.map(v => ({
        pollId: v.pollId,
        title: v.poll.title,
        votedAt: v.createdAt,
        optionChosen: v.option.text
      }));
    }
  }
}