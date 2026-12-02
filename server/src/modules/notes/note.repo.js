import { Note } from './note.model.js';

export const noteRepo = {
  findAllByUser(userId, filter = {}) {
    return Note.find({ userId, isArchived: false, ...filter })
      .sort({ isPinned: -1, updatedAt: -1 })
      .lean();
  },

  create(data) {
    return Note.create(data);
  },

  updateByIdAndUser(id, userId, update) {
    return Note.findOneAndUpdate(
      { _id: id, userId },
      { $set: update, $inc: { version: 1 } },
      { new: true, runValidators: true }
    ).lean();
  },

  deleteByIdAndUser(id, userId) {
    return Note.findOneAndDelete({ _id: id, userId }).lean();
  },
};
