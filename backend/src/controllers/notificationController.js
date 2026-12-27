const Notification = require('../models/Notification');
const { assertObjectId, asyncHandler } = require('../middleware/validate');

const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    $or: [
      { recipient: req.user._id },
      { recipient: null, targetRole: { $in: ['all', req.user.role] } },
    ],
  })
    .populate('createdBy', 'name role')
    .sort({ isPinned: -1, createdAt: -1 })
    .limit(50);

  const items = notifications.map((n) => {
    const obj = n.toObject();
    obj.isRead = n.readBy.some((id) => String(id) === String(req.user._id));
    return obj;
  });

  const unreadCount = items.filter((i) => !i.isRead).length;
  res.status(200).json({ success: true, notifications: items, unreadCount });
});

const markAsRead = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'notification');
  await Notification.findByIdAndUpdate(req.params.id, {
    $addToSet: { readBy: req.user._id },
  });
  res.status(200).json({ success: true });
});

const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    {
      $or: [
        { recipient: req.user._id },
        { recipient: null, targetRole: { $in: ['all', req.user.role] } },
      ],
    },
    { $addToSet: { readBy: req.user._id } }
  );
  res.status(200).json({ success: true });
});

module.exports = { listNotifications, markAsRead, markAllRead };
