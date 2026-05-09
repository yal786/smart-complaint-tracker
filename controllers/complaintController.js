// Add this import at the top of complaintController.js
const { suggestPriority } = require('../utils/priorityEngine');

const createComplaint = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    // ── RULE ENGINE (new) ──────────────────────────────
    const engineResult = suggestPriority(title, description);

    // User's manual priority wins if provided; else use engine suggestion
    const finalPriority = priority || engineResult.suggestedPriority;
    // ──────────────────────────────────────────────────

    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority: finalPriority,
      user: req.user._id,
    });

    res.status(201).json({
      message: 'Complaint submitted',
      complaint,
      priorityEngine: engineResult   // ← visible in API response
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const Complaint = require('../models/Complaint');

// ─── USER CONTROLLERS ─────────────────────────────────────

// @route  POST /api/complaints
// @access Private (user)
const createComplaint = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority,
      user: req.user._id,
    });

    res.status(201).json({ message: 'Complaint submitted', complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  GET /api/complaints/my
// @access Private (user) — only own complaints
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ count: complaints.length, complaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  GET /api/complaints/:id
// @access Private (user can view own, admin can view any)
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('user', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Users can only view their own complaints
    if (req.user.role !== 'admin' && complaint.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this complaint' });
    }

    res.status(200).json({ complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  PUT /api/complaints/:id
// @access Private (user — only if status is still 'open')
const updateMyComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this complaint' });
    }

    if (complaint.status !== 'open') {
      return res.status(400).json({ message: 'Cannot edit a complaint that is already being processed' });
    }

    const { title, description, category, priority } = req.body;
    complaint.title = title || complaint.title;
    complaint.description = description || complaint.description;
    complaint.category = category || complaint.category;
    complaint.priority = priority || complaint.priority;

    const updated = await complaint.save();
    res.status(200).json({ message: 'Complaint updated', complaint: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  DELETE /api/complaints/:id
// @access Private (user — only if status is 'open')
const deleteMyComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this complaint' });
    }

    if (complaint.status !== 'open') {
      return res.status(400).json({ message: 'Cannot delete a complaint already being processed' });
    }

    await complaint.deleteOne();
    res.status(200).json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── ADMIN CONTROLLERS ────────────────────────────────────

// @route  GET /api/complaints/admin/all
// @access Private (admin only)
const getAllComplaints = async (req, res) => {
  try {
    const { status, category, priority } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    const complaints = await Complaint.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ count: complaints.length, complaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route  PUT /api/complaints/admin/:id
// @access Private (admin only) — update status, priority, adminNote
const adminUpdateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const { status, priority, adminNote } = req.body;

    if (status) complaint.status = status;
    if (priority) complaint.priority = priority;
    if (adminNote !== undefined) complaint.adminNote = adminNote;

    const updated = await complaint.save();
    res.status(200).json({ message: 'Complaint updated by admin', complaint: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateMyComplaint,
  deleteMyComplaint,
  getAllComplaints,
  adminUpdateComplaint,
};