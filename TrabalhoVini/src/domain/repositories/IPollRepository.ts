import { Poll } from '../entities/Poll';

export interface CreatePollInput {
  title: string;
  description?: string;
  visibility: 'PUBLIC' | 'PRIVATE';
  startAt?: Date;
  endAt?: Date;
  expectedVotes?: number;
  categories?: string[];
  options: string[];
  userId: string;
}

export interface IPollRepository {
  create(data: CreatePollInput): Promise<Poll>;
  findById(id: string): Promise<Poll | null>;
  findByTitle(title: string, userId: string): Promise<Poll | null>;
  findAll(filters: any): Promise<any>; 
  updateStatus(id: string, status: 'OPEN' | 'CLOSED'): Promise<void>;
  updateExtension(id: string, endAt: Date, expectedVotes: number): Promise<void>;
  countVotes(pollId: string): Promise<number>;
  getUserHistory(userId: string, type: 'created' | 'voted', page: number, limit: number): Promise<any>;
}