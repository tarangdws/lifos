import { ApiError } from '../../utils/ApiError.js';
import { noteRepo } from './note.repo.js';

export const noteService = {
  list(userId, query = {}) {
    const filter = {};
    if (query.folder && query.folder !== 'All') {
      filter.folder = query.folder;
    }
    return noteRepo.findAllByUser(userId, filter);
  },

  create(userId, payload) {
    return noteRepo.create({ ...payload, userId });
  },

  async update(userId, id, payload) {
    const note = await noteRepo.updateByIdAndUser(id, userId, payload);
    if (!note) throw new ApiError(404, 'Note not found', 'NOT_FOUND');
    return note;
  },

  async remove(userId, id) {
    const deleted = await noteRepo.deleteByIdAndUser(id, userId);
    if (!deleted) throw new ApiError(404, 'Note not found', 'NOT_FOUND');
    return deleted;
  },
};
