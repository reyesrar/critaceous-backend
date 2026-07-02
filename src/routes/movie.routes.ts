import { Router } from 'express';
import { getAllMovies, getMovie, searchMovies } from '../controllers/movie.controller';

const router = Router();

router.get('/', getAllMovies);
router.get('/search', searchMovies);
router.get('/:tmdbId', getMovie);

export default router;