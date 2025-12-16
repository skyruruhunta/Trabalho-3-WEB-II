import { QRCodeService } from '../../infrastructure/services/QRCodeService';

export class GenerateQRCodeUseCase {
  constructor(private qrCodeService: QRCodeService) {}

  async execute(pollId: string) {   
    const url = `http://localhost:3000/polls/${pollId}`;
    const qrCodeImage = await this.qrCodeService.generate(url);
    return { pollId, url, qrCodeImage };
  }
}