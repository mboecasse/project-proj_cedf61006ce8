// File: src/controllers/postController.js
// Generated: 2025-10-08 10:55:36 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_0fygehze8d7q


const ApiError = require('../utils/apiError');


const ApiResponse = require('../utils/apiResponse');


const Post = require('../models/Post');


const logger = require('../utils/logger');

/**
 * Get all posts with pagination
 * @route GET /api/posts
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    logger.info('Fetching all posts', { page, limit });

    const [posts, total] = await Promise.all([
      Post.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments()
    ]);

    const totalPages = Math.ceil(total / limit);

    logger.info('Posts fetched successfully', {
      count: posts.length,
      total,
      page,
      totalPages
    });

    return res.status(200).json(
      ApiResponse.success(
        {
          posts,
          pagination: {
            currentPage: page,
            totalPages,
            totalPosts: total,
            postsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          }
        },
        'Posts retrieved successfully'
      )
    );
  } catch (error) {
    logger.error('Error fetching posts', {
      error: error.message,
      stack: error.stack
    });
    next(error);
  }
};

/**
 * Get single post by ID
 * @route GET /api/posts/:id
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info('Fetching post by ID', { postId: id });

    const post = await Post.findById(id).lean();

    if (!post) {
      logger.warn('Post not found', { postId: id });
      throw new ApiError('Post not found', 404);
    }

    logger.info('Post fetched successfully', { postId: id });

    return res.status(200).json(
      ApiResponse.success(post, 'Post retrieved successfully')
    );
  } catch (error) {
    logger.error('Error fetching post by ID', {
      postId: req.params.id,
      error: error.message,
      stack: error.stack
    });
    next(error);
  }
};

/**
 * Create new post
 * @route POST /api/posts
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, author } = req.body;

    logger.info('Creating new post', { title, author });

    const post = new Post({
      title,
      content,
      author
    });

    await post.save();

    logger.info('Post created successfully', {
      postId: post._id,
      title: post.title
    });

    return res.status(201).json(
      ApiResponse.success(post, 'Post created successfully')
    );
  } catch (error) {
    logger.error('Error creating post', {
      error: error.message,
      stack: error.stack,
      body: req.body
    });
    next(error);
  }
};

/**
 * Update existing post
 * @route PUT /api/posts/:id
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, author } = req.body;

    logger.info('Updating post', { postId: id });

    const post = await Post.findById(id);

    if (!post) {
      logger.warn('Post not found for update', { postId: id });
      throw new ApiError('Post not found', 404);
    }

    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (author !== undefined) post.author = author;

    await post.save();

    logger.info('Post updated successfully', {
      postId: post._id,
      title: post.title
    });

    return res.status(200).json(
      ApiResponse.success(post, 'Post updated successfully')
    );
  } catch (error) {
    logger.error('Error updating post', {
      postId: req.params.id,
      error: error.message,
      stack: error.stack,
      body: req.body
    });
    next(error);
  }
};

/**
 * Delete post
 * @route DELETE /api/posts/:id
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info('Deleting post', { postId: id });

    const post = await Post.findByIdAndDelete(id);

    if (!post) {
      logger.warn('Post not found for deletion', { postId: id });
      throw new ApiError('Post not found', 404);
    }

    logger.info('Post deleted successfully', { postId: id });

    return res.status(200).json(
      ApiResponse.success(null, 'Post deleted successfully')
    );
  } catch (error) {
    logger.error('Error deleting post', {
      postId: req.params.id,
      error: error.message,
      stack: error.stack
    });
    next(error);
  }
};
