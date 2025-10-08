// File: tests/unit/postController.test.js
// Generated: 2025-10-08 10:56:10 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_vafz9r32kuxk


const Post = require('../../src/models/Post');


const logger = require('../../src/utils/logger');

const { getAllPosts, getPostById, createPost, updatePost, deletePost } = require('../../src/controllers/postController');

jest.mock('../../src/models/Post');
jest.mock('../../src/utils/logger');

describe('Post Controller', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      params: {},
      body: {},
      query: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('getAllPosts', () => {
    it('should return all posts with default pagination', async () => {
      const mockPosts = [
        { _id: '1', title: 'Post 1', content: 'Content 1', author: 'Author 1' },
        { _id: '2', title: 'Post 2', content: 'Content 2', author: 'Author 2' }
      ];
      const mockTotal = 2;

      Post.countDocuments.mockResolvedValue(mockTotal);
      Post.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockPosts)
      });

      await getAllPosts(req, res, next);

      expect(Post.countDocuments).toHaveBeenCalled();
      expect(Post.find).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPosts,
        message: 'Posts retrieved successfully',
        pagination: {
          page: 1,
          limit: 10,
          total: mockTotal,
          pages: 1
        }
      });
      expect(logger.info).toHaveBeenCalledWith('Posts retrieved', expect.any(Object));
    });

    it('should return posts with custom pagination', async () => {
      req.query = { page: '2', limit: '5' };
      const mockPosts = [
        { _id: '3', title: 'Post 3', content: 'Content 3', author: 'Author 3' }
      ];
      const mockTotal = 15;

      Post.countDocuments.mockResolvedValue(mockTotal);
      Post.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockPosts)
      });

      await getAllPosts(req, res, next);

      expect(Post.find).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPosts,
        message: 'Posts retrieved successfully',
        pagination: {
          page: 2,
          limit: 5,
          total: mockTotal,
          pages: 3
        }
      });
    });

    it('should handle database errors', async () => {
      const mockError = new Error('Database connection failed');
      Post.countDocuments.mockRejectedValue(mockError);

      await getAllPosts(req, res, next);

      expect(logger.error).toHaveBeenCalledWith('Error retrieving posts', expect.objectContaining({
        error: mockError.message
      }));
      expect(next).toHaveBeenCalledWith(mockError);
    });
  });

  describe('getPostById', () => {
    it('should return a post by id', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      const mockPost = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Post',
        content: 'Test Content',
        author: 'Test Author'
      };

      Post.findById.mockResolvedValue(mockPost);

      await getPostById(req, res, next);

      expect(Post.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPost,
        message: 'Post retrieved successfully'
      });
      expect(logger.info).toHaveBeenCalledWith('Post retrieved', expect.any(Object));
    });

    it('should return 404 when post not found', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      Post.findById.mockResolvedValue(null);

      await getPostById(req, res, next);

      expect(Post.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Post not found'
      });
      expect(logger.warn).toHaveBeenCalledWith('Post not found', expect.any(Object));
    });

    it('should handle database errors', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      const mockError = new Error('Database error');
      Post.findById.mockRejectedValue(mockError);

      await getPostById(req, res, next);

      expect(logger.error).toHaveBeenCalledWith('Error retrieving post', expect.objectContaining({
        error: mockError.message,
        postId: '507f1f77bcf86cd799439011'
      }));
      expect(next).toHaveBeenCalledWith(mockError);
    });
  });

  describe('createPost', () => {
    it('should create a new post', async () => {
      req.body = {
        title: 'New Post',
        content: 'New Content',
        author: 'New Author'
      };
      const mockPost = {
        _id: '507f1f77bcf86cd799439011',
        ...req.body,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      Post.prototype.save = jest.fn().mockResolvedValue(mockPost);
      Post.mockImplementation(() => ({
        save: Post.prototype.save
      }));

      await createPost(req, res, next);

      expect(Post).toHaveBeenCalledWith(req.body);
      expect(Post.prototype.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPost,
        message: 'Post created successfully'
      });
      expect(logger.info).toHaveBeenCalledWith('Post created', expect.any(Object));
    });

    it('should handle validation errors', async () => {
      req.body = {
        title: 'New Post',
        content: 'New Content',
        author: 'New Author'
      };
      const mockError = new Error('Validation failed');
      mockError.name = 'ValidationError';

      Post.prototype.save = jest.fn().mockRejectedValue(mockError);
      Post.mockImplementation(() => ({
        save: Post.prototype.save
      }));

      await createPost(req, res, next);

      expect(logger.error).toHaveBeenCalledWith('Error creating post', expect.objectContaining({
        error: mockError.message
      }));
      expect(next).toHaveBeenCalledWith(mockError);
    });

    it('should handle database errors', async () => {
      req.body = {
        title: 'New Post',
        content: 'New Content',
        author: 'New Author'
      };
      const mockError = new Error('Database connection failed');

      Post.prototype.save = jest.fn().mockRejectedValue(mockError);
      Post.mockImplementation(() => ({
        save: Post.prototype.save
      }));

      await createPost(req, res, next);

      expect(logger.error).toHaveBeenCalledWith('Error creating post', expect.objectContaining({
        error: mockError.message
      }));
      expect(next).toHaveBeenCalledWith(mockError);
    });
  });

  describe('updatePost', () => {
    it('should update an existing post', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      req.body = {
        title: 'Updated Post',
        content: 'Updated Content'
      };
      const mockPost = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Updated Post',
        content: 'Updated Content',
        author: 'Original Author',
        updatedAt: new Date()
      };

      Post.findByIdAndUpdate.mockResolvedValue(mockPost);

      await updatePost(req, res, next);

      expect(Post.findByIdAndUpdate).toHaveBeenCalledWith(
        '507f1f77bcf86cd799439011',
        req.body,
        { new: true, runValidators: true }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPost,
        message: 'Post updated successfully'
      });
      expect(logger.info).toHaveBeenCalledWith('Post updated', expect.any(Object));
    });

    it('should return 404 when post not found', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      req.body = {
        title: 'Updated Post',
        content: 'Updated Content'
      };

      Post.findByIdAndUpdate.mockResolvedValue(null);

      await updatePost(req, res, next);

      expect(Post.findByIdAndUpdate).toHaveBeenCalledWith(
        '507f1f77bcf86cd799439011',
        req.body,
        { new: true, runValidators: true }
      );
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Post not found'
      });
      expect(logger.warn).toHaveBeenCalledWith('Post not found for update', expect.any(Object));
    });

    it('should handle validation errors', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      req.body = {
        title: 'Updated Post',
        content: 'Updated Content'
      };
      const mockError = new Error('Validation failed');
      mockError.name = 'ValidationError';

      Post.findByIdAndUpdate.mockRejectedValue(mockError);

      await updatePost(req, res, next);

      expect(logger.error).toHaveBeenCalledWith('Error updating post', expect.objectContaining({
        error: mockError.message,
        postId: '507f1f77bcf86cd799439011'
      }));
      expect(next).toHaveBeenCalledWith(mockError);
    });

    it('should handle database errors', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      req.body = {
        title: 'Updated Post',
        content: 'Updated Content'
      };
      const mockError = new Error('Database error');

      Post.findByIdAndUpdate.mockRejectedValue(mockError);

      await updatePost(req, res, next);

      expect(logger.error).toHaveBeenCalledWith('Error updating post', expect.objectContaining({
        error: mockError.message,
        postId: '507f1f77bcf86cd799439011'
      }));
      expect(next).toHaveBeenCalledWith(mockError);
    });
  });

  describe('deletePost', () => {
    it('should delete an existing post', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      const mockPost = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Deleted Post',
        content: 'Deleted Content',
        author: 'Deleted Author'
      };

      Post.findByIdAndDelete.mockResolvedValue(mockPost);

      await deletePost(req, res, next);

      expect(Post.findByIdAndDelete).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {},
        message: 'Post deleted successfully'
      });
      expect(logger.info).toHaveBeenCalledWith('Post deleted', expect.any(Object));
    });

    it('should return 404 when post not found', async () => {
      req.params.id = '507f1f77bcf86cd799439011';

      Post.findByIdAndDelete.mockResolvedValue(null);

      await deletePost(req, res, next);

      expect(Post.findByIdAndDelete).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Post not found'
      });
      expect(logger.warn).toHaveBeenCalledWith('Post not found for deletion', expect.any(Object));
    });

    it('should handle database errors', async () => {
      req.params.id = '507f1f77bcf86cd799439011';
      const mockError = new Error('Database error');

      Post.findByIdAndDelete.mockRejectedValue(mockError);

      await deletePost(req, res, next);

      expect(logger.error).toHaveBeenCalledWith('Error deleting post', expect.objectContaining({
        error: mockError.message,
        postId: '507f1f77bcf86cd799439011'
      }));
      expect(next).toHaveBeenCalledWith(mockError);
    });
  });
});
