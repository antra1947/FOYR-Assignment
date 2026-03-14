import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['file', 'folder'],
    required: true
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  size: String,
  extension: String
}, {
  timestamps: true
});

export default mongoose.model('Item', itemSchema);