import axios from 'axios';

const BASE_URL = 'https://api.themoviedb.org/3';

// Read API key at call time to ensure dotenv is loaded
export const fetchMovieFromTMDB = async (tmdbId: string) => {
  const { data } = await axios.get(`${BASE_URL}/movie/${tmdbId}`, {
    params: { api_key: process.env.TMDB_API_KEY, append_to_response: 'credits' },
  });
  return data;
};

export const searchMoviesOnTMDB = async (query: string) => {
  const { data } = await axios.get(`${BASE_URL}/search/movie`, {
    params: { api_key: process.env.TMDB_API_KEY, query },
  });
  return data.results;
};