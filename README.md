.
├── src/
│   ├── config/
│   │   ├── database.js          # MongoDB connection configuration
│   │   └── env.js                # Environment variables loader
│   ├── controllers/
│   │   └── postController.js     # Post business logic and handlers
│   ├── middleware/
│   │   ├── errorHandler.js       # Global error handling middleware
│   │   ├── rateLimiter.js        # Rate limiting configuration
│   │   ├── security.js           # Security middleware (Helmet, CORS)
│   │   └── validator.js          # Custom validation middleware
│   ├── models/
│   │   └── Post.js               # Mongoose Post schema and model
│   ├── routes/
│   │   ├── healthRoutes.js       # Health check endpoints
│   │   ├── index.js              # Route aggregator
│   │   └── postRoutes.js         # Post CRUD endpoints
│   ├── utils/
│   │   ├── apiError.js           # Custom error class
│   │   ├── apiResponse.js        # Standardized response formatter
│   │   ├── logger.js             # Winston logger configuration
│   │   └── postValidator.js      # Post validation rules
│   ├── app.js                    # Express app configuration
│   └── server.js                 # HTTP server startup
├── tests/
│   ├── integration/
│   │   └── postRoutes.test.js    # API endpoint integration tests
│   ├── unit/
│   │   └── postController.test.js # Controller unit tests
│   └── setup.js                  # Jest test configuration
├── .env.example                  # Example environment variables
├── .gitignore                    # Git ignore rules
├── jest.config.js                # Jest configuration
├── package.json                  # Project dependencies and scripts
└── README.md                     # Project documentation
