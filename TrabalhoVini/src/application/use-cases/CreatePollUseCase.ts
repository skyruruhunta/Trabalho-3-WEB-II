import { IPollRepository } from '../../domain/repositories/IPollRepository';

export class CreatePollUseCase {
  constructor(private pollRepo: IPollRepository) {}

  async execute(data: any) {
    if (!data.options || data.options.length < 2) {
      throw new Error("Mínimo de 2 opções obrigatório.");
    }
    if (!data.endAt && !data.expectedVotes) {
      throw new Error("Defina data de fim ou limite de votos.");
    }

  const alreadyExists = await this.pollRepo.findByTitle(data.title, data.userId); 
  
  if (alreadyExists) {
    throw new Error("Enquete com este título já existe para este usuário.");
  }

    const startAt = data.startAt ? new Date(data.startAt) : new Date();
    
    return await this.pollRepo.create({
      ...data,
      startAt,
      endAt: data.endAt ? new Date(data.endAt) : null,
      options: data.options.map((o: any) => o.text)
    });
  }
}