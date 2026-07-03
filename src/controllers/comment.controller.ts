import { Response, Request } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import Comment from '../models/Comment';
import Movie from '../models/Movie';
import { fetchMovieFromTMDB } from '../utils/tmdb';
import User from '../models/User';

const recalculateRatings = async (movieId: string): Promise<void> => {
  const comments = await Comment.find({ movie: movieId });
  const userComments = comments.filter(c => !c.isCritic);
  const criticComments = comments.filter(c => c.isCritic);
  const avg = (arr: typeof comments) =>
    arr.length ? arr.reduce((s, c) => s + c.rating, 0) / arr.length : 0;
  await Movie.findByIdAndUpdate(movieId, {
    userRating: avg(userComments),
    criticRating: avg(criticComments),
    globalRating: avg(comments),
  });
};

export const createComment = async (req: AuthRequest, res: Response): Promise<void> => {
  const { tmdbId, content, rating } = req.body;

  // Read current role from DB, not from JWT
  const user = await User.findById(req.user?.userId);
  if (!user) { res.status(404).json({ message: 'User not found' }); return; }
  const isCritic = user.role === 'critic';

  let movie = await Movie.findOne({ tmdbId });
  if (!movie) {
    const data = await fetchMovieFromTMDB(tmdbId);
    movie = await Movie.create({
      tmdbId: String(data.id),
      title: data.title,
      synopsis: data.overview,
      genres: data.genres.map((g: { name: string }) => g.name),
      releaseDate: data.release_date,
      actors: data.credits.cast.slice(0, 10).map((c: { name: string }) => c.name),
      directors: data.credits.crew
        .filter((c: { job: string }) => c.job === 'Director')
        .map((c: { name: string }) => c.name),
      poster: `https://image.tmdb.org/t/p/w500${data.poster_path}`,
      type: 'movie',
      popularity: data.popularity,
    });
  }

  const comment = await Comment.create({
    user: req.user?.userId,
    movie: movie._id,
    content,
    rating: Number(rating),
    isCritic,
  });

  await recalculateRatings(String(movie._id));
  res.status(201).json(comment);
};

export const getCommentsByMovie = async (req: Request, res: Response): Promise<void> => {
  const movie = await Movie.findOne({ tmdbId: req.params.tmdbId });
  if (!movie) { res.json([]); return; }
  const comments = await Comment.find({ movie: movie._id })
    .populate('user', 'name role profilePicture');
  res.json(comments);
};

export const deleteComment = async (req: AuthRequest, res: Response): Promise<void> => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) { res.status(404).json({ message: 'Comment not found' }); return; }
  if (comment.user.toString() !== req.user?.userId && req.user?.role !== 'admin') {
    res.status(403).json({ message: 'Forbidden' }); return;
  }
  await comment.deleteOne();
  await recalculateRatings(comment.movie.toString());
  res.json({ message: 'Comment deleted' });
};