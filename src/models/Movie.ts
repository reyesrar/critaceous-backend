import { Schema, model, Document } from 'mongoose';

export interface IMovie extends Document {
  tmdbId: string;
  title: string;
  synopsis: string;
  genres: string[];
  releaseDate: string;
  actors: string[];
  directors: string[];
  poster: string;
  // movie | series
  type: 'movie' | 'series';
  userRating: number;
  criticRating: number;
  globalRating: number;
  popularity: number;
}

const MovieSchema = new Schema<IMovie>({
  tmdbId:       { type: String, required: true, unique: true },
  title:        { type: String, required: true },
  synopsis:     { type: String },
  genres:       [{ type: String }],
  releaseDate:  { type: String },
  actors:       [{ type: String }],
  directors:    [{ type: String }],
  poster:       { type: String },
  type:         { type: String, enum: ['movie', 'series'], default: 'movie' },
  userRating:   { type: Number, default: 0 },
  criticRating: { type: Number, default: 0 },
  globalRating: { type: Number, default: 0 },
  popularity:   { type: Number, default: 0 },
}, { timestamps: true });

export default model<IMovie>('Movie', MovieSchema);