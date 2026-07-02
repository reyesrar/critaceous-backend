import { Schema, model, Document, Types } from 'mongoose';

export interface IComment extends Document {
  user: Types.ObjectId;
  movie: Types.ObjectId;
  content: string;
  rating: number;
  // Marks comment as critic review
  isCritic: boolean;
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>({
  user:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
  movie:    { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
  content:  { type: String, required: true },
  rating:   { type: Number, required: true, min: 1, max: 10 },
  isCritic: { type: Boolean, default: false },
}, { timestamps: true });

export default model<IComment>('Comment', CommentSchema);