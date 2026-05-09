const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');
const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateMyComplaint,
  deleteMyComplaint,
  getAllComplaints,
  adminUpdateComplaint,
} = require('../controllers/complaintController');

/**
 * @swagger
 * /api/complaints:
 *   post:
 *     summary: Submit a new complaint
 *     tags: [Complaints - User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, category]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Wi-Fi not working in block B
 *               description:
 *                 type: string
 *                 example: The Wi-Fi has been down since Monday morning.
 *               category:
 *                 type: string
 *                 enum: [wifi, hostel, lab, canteen, water, electricity, other]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, critical]
 *     responses:
 *       201:
 *         description: Complaint submitted
 *       401:
 *         description: Not authorized
 */
router.post('/', protect, createComplaint);

/**
 * @swagger
 * /api/complaints/my:
 *   get:
 *     summary: Get all complaints submitted by logged-in user
 *     tags: [Complaints - User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's complaints
 */
router.get('/my', protect, getMyComplaints);

/**
 * @swagger
 * /api/complaints/admin/all:
 *   get:
 *     summary: Get all complaints (admin only) with optional filters
 *     tags: [Complaints - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [open, assigned, in-progress, resolved, closed]
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [wifi, hostel, lab, canteen, water, electricity, other]
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high, critical]
 *     responses:
 *       200:
 *         description: All complaints returned
 *       403:
 *         description: Admins only
 */
router.get('/admin/all', protect, adminOnly, getAllComplaints);

/**
 * @swagger
 * /api/complaints/{id}:
 *   get:
 *     summary: Get a single complaint by ID
 *     tags: [Complaints - User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Complaint details
 *       404:
 *         description: Not found
 */
router.get('/:id', protect, getComplaintById);

/**
 * @swagger
 * /api/complaints/{id}:
 *   put:
 *     summary: Update own complaint (only if still open)
 *     tags: [Complaints - User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               priority:
 *                 type: string
 *     responses:
 *       200:
 *         description: Complaint updated
 *       400:
 *         description: Already being processed
 */
router.put('/:id', protect, updateMyComplaint);

/**
 * @swagger
 * /api/complaints/{id}:
 *   delete:
 *     summary: Delete own complaint (only if still open)
 *     tags: [Complaints - User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Deleted successfully
 */
router.delete('/:id', protect, deleteMyComplaint);

/**
 * @swagger
 * /api/complaints/admin/{id}:
 *   put:
 *     summary: Admin updates complaint status/priority/note
 *     tags: [Complaints - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [open, assigned, in-progress, resolved, closed]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, critical]
 *               adminNote:
 *                 type: string
 *                 example: Forwarded to network team
 *     responses:
 *       200:
 *         description: Updated by admin
 */
router.put('/admin/:id', protect, adminOnly, adminUpdateComplaint);

module.exports = router;