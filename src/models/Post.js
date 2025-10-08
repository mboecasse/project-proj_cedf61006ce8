// File: src/models/Post.js
// Generated: 2025-10-08 10:55:13 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_epe9e4hg0try


const mongoose = require('mongoose');


const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters long'],
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true,
    minlength: [10, 'Content must be at least 10 characters long'],
    maxlength: [50000, 'Content cannot exceed 50000 characters']
  },
  author: {
    type: String,
    required: [true, 'Author is required'],
    trim: true,
    minlength: [2, 'Author name must be at least 2 characters long'],
    maxlength: [100, 'Author name cannot exceed 100 characters']
  },
  published: {
    type: Boolean,
    default: false
  },
  slug: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

postSchema.index({ title: 'text', content: 'text' });
postSchema.index({ createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ published: 1, createdAt: -1 });

postSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();
  }
  next();
});

postSchema.virtual('excerpt').get(function() {
  if (!this.content) return '';
  const maxLength = 150;
  if (this.content.length <= maxLength) return this.content;
  return this.content.substring(0, maxLength).trim() + '...';
});

postSchema.methods.toPublicJSON = function() {
  return {
    id: this._id,
    title: this.title,
    content: this.content,
    author: this.author,
    published: this.published,
    slug: this.slug,
    excerpt: this.excerpt,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

postSchema.statics.findPublished = function() {
  return this.find({ published: true }).sort({ createdAt: -1 });
};

postSchema.statics.findByAuthor = function(author) {
  return this.find({ author }).sort({ createdAt: -1 });
};

postSchema.statics.searchPosts = function(query) {
  return this.find(
    { $text: { $search: query } },
    { score: { $meta: 'textScore' } }
  ).sort({ score: { $meta: 'textScore' } });
};


const Post = mongoose.model('Post', postSchema);

module.exports = Post;
