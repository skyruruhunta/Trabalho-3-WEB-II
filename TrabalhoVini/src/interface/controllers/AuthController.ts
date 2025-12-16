import { Request, Response } from 'express';
import { prisma } from '../../infrastructure/database/prisma/PrismaClient';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class AuthController {
  async register(req: Request, res: Response) {
    const { name, email, password } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 8);
      const user = await prisma.user.create({
        data: { name, email, password: hashedPassword }
      });
      return res.status(201).json({ id: user.id, name: user.name, email: user.email });
    } catch (error) {
      return res.status(400).json({ error: "E-mail já cadastrado ou dados inválidos." });
    }
  }

  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });

    return res.json({
      accessToken: token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  }
}