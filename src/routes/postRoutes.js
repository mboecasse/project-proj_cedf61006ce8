// File: src/routes/postRoutes.js
// Generated: 2025-10-08 10:55:32 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_6p5bsx40czmx


const express = require('express');

const { validatePost, validatePostId } = require('../middleware/validator');


const router = express.Router();

const {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
} = require('../controllers/postController');

router.get('/', getAllPosts);

router.get('/:id', validatePostId, getPostById);

router.post('/', validatePost, createPost);

router.put('/:id', validatePostId, validatePost, updatePost);

router.delete('/:id', validatePostId, deletePost);

module.exports = router;
