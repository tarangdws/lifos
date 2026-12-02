import mongoose from 'mongoose';
import { Widget } from './widget.model.js';

const DEFAULT_WIDGETS = [
  { widgetKey: 'briefing', title: 'Daily Briefing', order: 0, isVisible: true, size: 'lg' },
  { widgetKey: 'tasks', title: "Today's Tasks", order: 1, isVisible: true, size: 'md' },
  { widgetKey: 'events', title: 'Upcoming Events', order: 2, isVisible: true, size: 'md' },
  { widgetKey: 'expenses', title: 'Expense Summary', order: 3, isVisible: true, size: 'md' },
  { widgetKey: 'notes', title: 'Recent Notes', order: 4, isVisible: true, size: 'md' },
  { widgetKey: 'quick_actions', title: 'Quick Actions', order: 5, isVisible: true, size: 'sm' },
];

export const dashboardRepo = {
  async findOrInitWidgets(userId) {
    let widgets = await Widget.find({ userId }).sort({ order: 1 }).lean();
    if (widgets.length === 0) {
      const docs = DEFAULT_WIDGETS.map((w) => ({ ...w, userId }));
      await Widget.insertMany(docs);
      widgets = await Widget.find({ userId }).sort({ order: 1 }).lean();
    }
    return widgets;
  },

  async bulkUpdateWidgets(userId, widgets) {
    const ops = widgets.map((w) => ({
      updateOne: {
        filter: { userId, widgetKey: w.widgetKey },
        update: {
          $set: {
            order: w.order,
            isVisible: w.isVisible,
            ...(w.size ? { size: w.size } : {}),
          },
        },
      },
    }));

    if (ops.length > 0) {
      await Widget.bulkWrite(ops);
    }

    return Widget.find({ userId }).sort({ order: 1 }).lean();
  },

  /**
   * Safely query a collection if its model has been registered in a later phase.
   */
  async safeQueryCollection(collectionName, filter, options = {}) {
    const db = mongoose.connection.db;
    if (!db) return [];
    const collections = await db.listCollections({ name: collectionName }).toArray();
    if (collections.length === 0) return [];

    const cursor = db.collection(collectionName).find(filter);
    if (options.sort) cursor.sort(options.sort);
    if (options.limit) cursor.limit(options.limit);
    return cursor.toArray();
  },
};
