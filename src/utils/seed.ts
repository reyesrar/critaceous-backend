import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import axios from 'axios';
import { connectDB } from '../config/db';
import User from '../models/User';
import Movie from '../models/Movie';
import Comment from '../models/Comment';
import { hashPassword } from './hash';

const TMDB_KEY = process.env.TMDB_API_KEY;
const TMDB = 'https://api.themoviedb.org/3';

const userComments = [
  // Positive
  'Absolutely loved it! A must watch.',
  'One of the best films of the year.',
  'Incredible soundtrack and cinematography.',
  'Watched it twice already, so good!',
  'Great pacing and an amazing cast.',
  'Left me thinking for days after.',
  'Surprisingly emotional and well crafted.',
  'The ending blew my mind completely.',
  // Neutral
  'Decent movie but a bit too long.',
  'The story was predictable but enjoyable.',
  'A solid film but not groundbreaking.',
  'Had its moments but nothing special.',
  'Worth watching once but not twice.',
  'Some great scenes buried in filler.',
  // Negative
  'Not my cup of tea, felt slow.',
  'Overrated in my opinion.',
  'A bit disappointing given the hype.',
  'The plot made no sense at all.',
  'Terrible pacing, I almost fell asleep.',
  'Save your time and skip this one.',
  'The worst film I have seen this year.',
  'Bland characters and a forgettable story.',
];

const criticComments = [
  // Positive
  'A masterful work of modern cinema.',
  'The director shows unparalleled vision.',
  'Technically flawless with deep thematic resonance.',
  'The performances elevate an already strong script.',
  'A cinematic achievement worth celebrating.',
  'Nuanced storytelling with exceptional production design.',
  // Neutral
  'An ambitious project that mostly delivers.',
  'A thought-provoking piece that demands attention.',
  'Competent filmmaking without pushing boundaries.',
  'Some inspired moments in an otherwise uneven film.',
  // Negative
  'A disappointing effort from a talented director.',
  'Style over substance with little emotional payoff.',
  'The script fails to justify its runtime.',
  'A muddled narrative that never finds its footing.',
];

const recalculateRatings = async (movieId: mongoose.Types.ObjectId) => {
  const comments = await Comment.find({ movie: movieId });
  const userC = comments.filter(c => !c.isCritic);
  const criticC = comments.filter(c => c.isCritic);
  const avg = (arr: typeof comments) =>
    arr.length ? Math.round((arr.reduce((s, c) => s + c.rating, 0) / arr.length) * 10) / 10 : 0;
  await Movie.findByIdAndUpdate(movieId, {
    userRating: avg(userC),
    criticRating: avg(criticC),
    globalRating: avg(comments),
  });
};

const fetchPopularMovies = async (): Promise<any[]> => {
  const results: any[] = [];
  // Fetch 3 pages of popular movies (20 per page = 60, we take 50)
  for (let page = 1; page <= 3; page++) {
    const { data } = await axios.get(`${TMDB}/movie/popular`, {
      params: { api_key: TMDB_KEY, page },
    });
    results.push(...data.results);
  }
  return results.slice(0, 50);
};

const fetchMovieDetails = async (tmdbId: number): Promise<any> => {
  const { data } = await axios.get(`${TMDB}/movie/${tmdbId}`, {
    params: { api_key: TMDB_KEY, append_to_response: 'credits' },
  });
  return data;
};

const seed = async () => {
  await connectDB();
  console.log('Seeding database...');

  // Clear existing data
  await Comment.deleteMany({});
  await Movie.deleteMany({});
  await User.deleteMany({});

  // Create users
  const hashedPass = await hashPassword('Password123!');
  const users = await User.insertMany([
    { name: 'Alice Johnson', email: 'alice@test.com', password: hashedPass, role: 'user' },
    { name: 'Bob Martinez', email: 'bob@test.com', password: hashedPass, role: 'user' },
    { name: 'Carol White', email: 'carol@test.com', password: hashedPass, role: 'user' },
    { name: 'David Lee', email: 'david@test.com', password: hashedPass, role: 'user' },
    { name: 'Emma Davis', email: 'emma@test.com', password: hashedPass, role: 'user' },
    { name: 'CriticMark', email: 'mark@critic.com', password: hashedPass, role: 'critic' },
    { name: 'CriticSarah', email: 'sarah@critic.com', password: hashedPass, role: 'critic' },
    { name: 'CriticJohn', email: 'john@critic.com', password: hashedPass, role: 'critic' },
  ]);

  const normalUsers = users.filter(u => u.role === 'user');
  const criticUsers = users.filter(u => u.role === 'critic');

  // Fetch 50 popular movies from TMDB
  console.log('Fetching movies from TMDB...');
  const popularMovies = await fetchPopularMovies();

  for (const m of popularMovies) {
    try {
      const details = await fetchMovieDetails(m.id);

      const movie = await Movie.create({
        tmdbId: String(details.id),
        title: details.title,
        synopsis: details.overview,
        genres: details.genres.map((g: any) => g.name),
        releaseDate: details.release_date,
        actors: details.credits.cast.slice(0, 10).map((c: any) => c.name),
        directors: details.credits.crew
          .filter((c: any) => c.job === 'Director')
          .map((c: any) => c.name),
        poster: `https://image.tmdb.org/t/p/w500${details.poster_path}`,
        type: 'movie',
        popularity: details.popularity,
      });

      // 5 user comments with varied ratings
      for (let i = 0; i < 5; i++) {
        const user = normalUsers[i % normalUsers.length];
        const content = userComments[Math.floor(Math.random() * userComments.length)];
        const rating = Math.random() < 0.2
          ? Math.floor(Math.random() * 4) + 1   // 20% bad (1-4)
          : Math.random() < 0.4
          ? Math.floor(Math.random() * 3) + 5   // 40% average (5-7)
          : Math.floor(Math.random() * 3) + 8;  // 40% good (8-10)
        await Comment.create({ user: user._id, movie: movie._id, content, rating, isCritic: false });
      }

      // 2 critic comments with varied ratings
      for (let i = 0; i < 2; i++) {
        const critic = criticUsers[i % criticUsers.length];
        const content = criticComments[Math.floor(Math.random() * criticComments.length)];
        const rating = Math.random() < 0.15
          ? Math.floor(Math.random() * 4) + 1   // 15% bad (1-4)
          : Math.random() < 0.35
          ? Math.floor(Math.random() * 3) + 5   // 35% average (5-7)
          : Math.floor(Math.random() * 3) + 8;  // 50% good (8-10)
        await Comment.create({ user: critic._id, movie: movie._id, content, rating, isCritic: true });
      }

      await recalculateRatings(movie._id as mongoose.Types.ObjectId);
      console.log(`✔ Seeded: ${movie.title}`);

      // Avoid TMDB rate limiting
      await new Promise(r => setTimeout(r, 300));
    } catch (err) {
      console.error(`✘ Failed: ${m.title}`, err);
    }
  }

  console.log('Seed complete!');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });