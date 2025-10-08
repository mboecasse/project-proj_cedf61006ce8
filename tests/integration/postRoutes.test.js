// File: tests/integration/postRoutes.test.js
// Generated: 2025-10-08 10:56:20 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_h0np736bxj48


const Post = require('../../src/models/Post');


const app = require('../../src/app');


const mongoose = require('mongoose');


const request = require('supertest');

describe('Post API Integration Tests', () => {
  beforeAll(async () => {
    const testDbUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/blog_test';

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }

    await mongoose.connect(testDbUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Post.deleteMany({});
  });

  describe('GET /api/posts', () => {
    it('should return empty array when no posts exist', async () => {
      const response = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
    });

    it('should return all posts', async () => {
      const testPosts = [
        { title: 'First Post', content: 'First content', author: 'Author 1' },
        { title: 'Second Post', content: 'Second content', author: 'Author 2' }
      ];

      await Post.insertMany(testPosts);

      const response = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0]).toHaveProperty('title', 'First Post');
      expect(response.body.data[1]).toHaveProperty('title', 'Second Post');
    });

    it('should return posts in descending order by creation date', async () => {
      const firstPost = await Post.create({
        title: 'Older Post',
        content: 'Older content',
        author: 'Author 1'
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const secondPost = await Post.create({
        title: 'Newer Post',
        content: 'Newer content',
        author: 'Author 2'
      });

      const response = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data[0].title).toBe('Newer Post');
      expect(response.body.data[1].title).toBe('Older Post');
    });
  });

  describe('GET /api/posts/:id', () => {
    it('should return a single post by id', async () => {
      const post = await Post.create({
        title: 'Test Post',
        content: 'Test content',
        author: 'Test Author'
      });

      const response = await request(app)
        .get(`/api/posts/${post._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('title', 'Test Post');
      expect(response.body.data).toHaveProperty('content', 'Test content');
      expect(response.body.data).toHaveProperty('author', 'Test Author');
    });

    it('should return 404 for non-existent post', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/posts/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 for invalid post id format', async () => {
      const response = await request(app)
        .get('/api/posts/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/posts', () => {
    it('should create a new post with valid data', async () => {
      const newPost = {
        title: 'New Post',
        content: 'New post content',
        author: 'New Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(newPost)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('title', 'New Post');
      expect(response.body.data).toHaveProperty('content', 'New post content');
      expect(response.body.data).toHaveProperty('author', 'New Author');
      expect(response.body.data).toHaveProperty('_id');

      const savedPost = await Post.findById(response.body.data._id);
      expect(savedPost).toBeTruthy();
      expect(savedPost.title).toBe('New Post');
    });

    it('should return 400 when title is missing', async () => {
      const invalidPost = {
        content: 'Content without title',
        author: 'Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeTruthy();
    });

    it('should return 400 when content is missing', async () => {
      const invalidPost = {
        title: 'Title without content',
        author: 'Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeTruthy();
    });

    it('should return 400 when author is missing', async () => {
      const invalidPost = {
        title: 'Title',
        content: 'Content'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeTruthy();
    });

    it('should return 400 when title is too short', async () => {
      const invalidPost = {
        title: 'AB',
        content: 'Valid content',
        author: 'Valid Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 when content is too short', async () => {
      const invalidPost = {
        title: 'Valid Title',
        content: 'Short',
        author: 'Valid Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/posts/:id', () => {
    it('should update an existing post', async () => {
      const post = await Post.create({
        title: 'Original Title',
        content: 'Original content',
        author: 'Original Author'
      });

      const updates = {
        title: 'Updated Title',
        content: 'Updated content',
        author: 'Updated Author'
      };

      const response = await request(app)
        .put(`/api/posts/${post._id}`)
        .send(updates)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('title', 'Updated Title');
      expect(response.body.data).toHaveProperty('content', 'Updated content');
      expect(response.body.data).toHaveProperty('author', 'Updated Author');

      const updatedPost = await Post.findById(post._id);
      expect(updatedPost.title).toBe('Updated Title');
      expect(updatedPost.content).toBe('Updated content');
    });

    it('should update only provided fields', async () => {
      const post = await Post.create({
        title: 'Original Title',
        content: 'Original content',
        author: 'Original Author'
      });

      const updates = {
        title: 'Updated Title Only'
      };

      const response = await request(app)
        .put(`/api/posts/${post._id}`)
        .send(updates)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Updated Title Only');
      expect(response.body.data.content).toBe('Original content');
      expect(response.body.data.author).toBe('Original Author');
    });

    it('should return 404 for non-existent post', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const updates = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put(`/api/posts/${fakeId}`)
        .send(updates)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid post id format', async () => {
      const updates = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/posts/invalid-id')
        .send(updates)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 when update violates validation', async () => {
      const post = await Post.create({
        title: 'Original Title',
        content: 'Original content',
        author: 'Original Author'
      });

      const invalidUpdates = {
        title: 'AB'
      };

      const response = await request(app)
        .put(`/api/posts/${post._id}`)
        .send(invalidUpdates)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/posts/:id', () => {
    it('should delete an existing post', async () => {
      const post = await Post.create({
        title: 'Post to Delete',
        content: 'Content to delete',
        author: 'Author'
      });

      const response = await request(app)
        .delete(`/api/posts/${post._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');

      const deletedPost = await Post.findById(post._id);
      expect(deletedPost).toBeNull();
    });

    it('should return 404 for non-existent post', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/posts/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid post id format', async () => {
      const response = await request(app)
        .delete('/api/posts/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Error Handling', () => {
    it('should handle database connection errors gracefully', async () => {
      await mongoose.connection.close();

      const response = await request(app)
        .get('/api/posts')
        .expect(500);

      expect(response.body.success).toBe(false);

      const testDbUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/blog_test';
      await mongoose.connect(testDbUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
    });

    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should handle malformed JSON in request body', async () => {
      const response = await request(app)
        .post('/api/posts')
        .set('Content-Type', 'application/json')
        .send('{"title": "Incomplete JSON"')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});
