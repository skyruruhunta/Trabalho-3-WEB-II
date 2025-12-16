import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { PollController } from '../controllers/PollController';
import { authMiddleware } from '../middlewares/AuthMiddleware';

const router = Router();
const authController = new AuthController();
const pollController = new PollController();

router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

router.post('/polls', authMiddleware, pollController.create);
router.get('/polls', authMiddleware, pollController.list);
router.post('/polls/:pollId/votes', authMiddleware, pollController.vote);
router.get('/polls/:pollId/results', authMiddleware, pollController.results);

router.get('/polls/:pollId', authMiddleware, pollController.getDetails);

router.post('/polls/:pollId/close', authMiddleware, pollController.close);

router.patch('/polls/:pollId/extend', authMiddleware, pollController.extend);

router.get('/me/polls/created', authMiddleware, pollController.history);
router.get('/me/polls/voted', authMiddleware, pollController.history);

router.get('/polls/:pollId/qrcode', authMiddleware, pollController.getQRCode);

export { router };