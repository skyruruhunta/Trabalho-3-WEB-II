import QRCode from 'qrcode';

export class QRCodeService {
  async generate(text: string): Promise<string> {    
    return await QRCode.toDataURL(text);
  }
}