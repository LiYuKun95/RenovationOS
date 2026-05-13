# RenovationOS Backend

FastAPI backend for the RenovationOS application.

## Structure

```
app/
├── routers/          # API endpoints
│   ├── auth.py       # Authentication endpoints
│   ├── projects.py   # Project management
│   ├── tasks.py      # Task management
│   ├── photos.py     # Photo upload/management
│   ├── issues.py     # Issue tracking
│   └── checklists.py # Checklist management
├── services/         # Business logic
│   ├── cache.py      # Redis caching
│   ├── storage.py    # MinIO storage
│   └── checklist.py  # Checklist generation
├── models.py         # SQLAlchemy models
├── schemas.py        # Pydantic schemas
├── auth.py           # Authentication utilities
├── config.py         # Configuration
├── database.py       # Database connection
└── main.py           # Application entry point
```

## Development

```bash
# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn app.main:app --reload

# Run tests
pytest tests/
```

## API Documentation

Access the interactive API documentation at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
