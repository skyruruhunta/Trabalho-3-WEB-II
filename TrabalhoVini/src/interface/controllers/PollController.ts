import { Request, Response } from 'express';
import { CreatePollUseCase } from '../../application/use-cases/CreatePollUseCase';
import { VoteUseCase } from '../../application/use-cases/VoteUseCase';
import { GetPollResultsUseCase } from '../../application/use-cases/GetPollResultsUseCase';
import { GenerateQRCodeUseCase } from '../../application/use-cases/GenerateQRCodeUseCase';
import { PrismaPollRepository } from '../../infrastructure/database/prisma/PrismaPollRepository';
import { PrismaVoteRepository } from '../../infrastructure/database/prisma/PrismaVoteRepository';
import { QRCodeService } from '../../infrastructure/services/QRCodeService';
import { ManagePollUseCase } from '../../application/use-cases/ManagePollUseCase';

const pollRepo = new PrismaPollRepository();
const voteRepo = new PrismaVoteRepository();
const qrService = new QRCodeService();

export class PollController {
  
  async create(req: Request, res: Response) {
    try {
      const useCase = new CreatePollUseCase(pollRepo);
      const userId = req.body.user.id;
      const poll = await useCase.execute({ ...req.body, userId });
      return res.status(201).json(poll);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async vote(req: Request, res: Response) {
    try {
      const useCase = new VoteUseCase(pollRepo, voteRepo);
      const userId = req.body.user.id;
      const { pollId } = req.params;
      const { optionId } = req.body;
      
      await useCase.execute(userId, pollId, optionId);
      return res.status(200).json({ message: "Voto registrado com sucesso." });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
  async getDetails(req: Request, res: Response) {
    try {
      const useCase = new ManagePollUseCase(pollRepo, voteRepo);
      const userId = req.body.user.id;
      const { pollId } = req.params;
      const result = await useCase.getDetails(pollId, userId);
      return res.json(result);
    } catch (error: any) {
      return res.status(404).json({ error: error.message });
    }
  }

  async close(req: Request, res: Response) {
    try {
      const useCase = new ManagePollUseCase(pollRepo, voteRepo);
      const userId = req.body.user.id;
      const { pollId } = req.params;
      await useCase.close(pollId, userId);
      return res.json({ message: "Enquete encerrada com sucesso." });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async extend(req: Request, res: Response) {
    try {
      const useCase = new ManagePollUseCase(pollRepo, voteRepo);
      const userId = req.body.user.id;
      const { pollId } = req.params;
      const { endAt, expectedVotes } = req.body;
      await useCase.extend(pollId, userId, endAt, expectedVotes);
      return res.json({ message: "Enquete estendida com sucesso." });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async results(req: Request, res: Response) {
    try {
      const useCase = new GetPollResultsUseCase(pollRepo, voteRepo);
      const userId = req.body.user.id;
      const { pollId } = req.params;
      
      const results = await useCase.execute(userId, pollId);
      return res.status(200).json(results);
    } catch (error: any) {
      return res.status(403).json({ error: error.message });
    }
  }

  async list(req: Request, res: Response) {
      const filters = req.query;
      const result = await pollRepo.findAll(filters);
      return res.json(result);
  }

  async history(req: Request, res: Response) {
      const userId = req.body.user.id;
      const type = req.path.includes('created') ? 'created' : 'voted';
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      
      const history = await pollRepo.getUserHistory(userId, type, page, limit);
      return res.json(history);
  }

  async getQRCode(req: Request, res: Response) {
      try {
          const useCase = new GenerateQRCodeUseCase(qrService);
          const { pollId } = req.params;
          const result = await useCase.execute(pollId);
          res.json(result);
      } catch (error: any) {
          res.status(500).json({ error: error.message });
      }
  }
}