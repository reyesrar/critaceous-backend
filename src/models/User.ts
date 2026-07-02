import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  // user | critic | admin
  role: 'user' | 'critic' | 'admin';
  profilePicture?: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name:           { type: String, required: true },
  email:          { type: String, required: true, unique: true },
  password:       { type: String, required: true },
  role:           { type: String, enum: ['user', 'critic', 'admin'], default: 'user' },
  profilePicture: { type: String },
}, { timestamps: true });

export default model<IUser>('User', UserSchema);