# RenovationOS

AI-powered renovation workflow system for construction management.

## 🎯 Core Goals

- **Reduce construction mistakes** - Track issues and workflow stages
- **Reduce forgotten tools/materials** - Auto-generated departure checklists
- **Improve site workflow management** - Task tracking with stages
- **Mobile-first experience** - Optimized for phones
- **Offline-first support** - PWA ready
- **Photo-based workflow tracking** - Visual documentation
- **Docker-based deployment** - One-command setup
- **Self-hosted architecture** - Full control of your data

## 🏗️ Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | FastAPI (Python 3.11) |
| Frontend | Next.js 14 (React) |
| Database | PostgreSQL 15 |
| Object Storage | MinIO |
| Cache | Redis 7 |
| Deployment | Docker Compose |
| Target OS | Debian Server |

## 📦 MVP Modules

### 1. Site Task System
- Create renovation projects
- Create daily tasks
- Track workflow stages (Planning → Preparation → Demolition → Construction → Finishing → Inspection → Completed)
- Assign responsible workers

### 2. Departure Checklist System
- Auto-generate tool checklist based on workflow stage
- Auto-generate material checklist
- Reminder before leaving for site

### 3. Site Photo System
- Upload site photos
- Auto-group by project and stage
- Timeline view

### 4. Site Issue Tracking
- Report construction issues
- Assign responsible person
- Add photos and notes
- Track resolution status

## 🚀 Quick Start

### Prerequisites

- Docker 20.10+
- Docker Compose 2.0+

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/renovation-os.git
cd renovation-os

# Copy environment file
cp .env.example .env

# Edit environment variables
nano .env

# Start all services
docker-compose up -d

# Check service status
docker-compose ps
```

### Access the Application

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| MinIO Console | http://localhost:9001 |

### Default Login

- **Username:** `admin`
- **Password:** `admin123`

⚠️ **Change the default password immediately after first login!**

## 📱 Mobile Usage

RenovationOS is designed as a Progressive Web App (PWA):

1. Open the app in your mobile browser
2. Add to home screen for app-like experience
3. Works offline with cached data

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_USER` | PostgreSQL username | `renovation` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `renovation_secret` |
| `POSTGRES_DB` | Database name | `renovation_db` |
| `MINIO_ROOT_USER` | MinIO access key | `minioadmin` |
| `MINIO_ROOT_PASSWORD` | MinIO secret key | `minioadmin_secret` |
| `JWT_SECRET` | JWT signing key | (change in production) |
| `CORS_ORIGINS` | Allowed origins | `http://localhost:3000` |

### Production Deployment

1. Copy `.env.production.example` to `.env`
2. Update all secret values
3. Configure reverse proxy (nginx/traefik)
4. Enable HTTPS
5. Run `docker-compose up -d`

## 🗂️ Project Structure

```
renovation-os/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── routers/        # API endpoints
│   │   ├── models.py       # Database models
│   │   ├── schemas.py      # Pydantic schemas
│   │   ├── auth.py         # Authentication
│   │   └── main.py         # Application entry
│   ├── database/
│   │   └── init.sql        # Database initialization
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # Pages (App Router)
│   │   ├── components/    # React components
│   │   └── lib/           # Utilities & API
│   ├── public/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `GET /api/projects/{id}` - Get project
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project
- `POST /api/projects/{id}/advance-stage` - Advance workflow stage

### Tasks
- `GET /api/tasks` - List tasks
- `GET /api/tasks/today` - Get today's tasks
- `POST /api/tasks` - Create task
- `POST /api/tasks/{id}/complete` - Complete task

### Photos
- `GET /api/photos` - List photos
- `POST /api/photos/upload` - Upload photo
- `GET /api/photos/{id}/url` - Get photo URL

### Issues
- `GET /api/issues` - List issues
- `POST /api/issues` - Create issue
- `POST /api/issues/{id}/resolve` - Resolve issue

### Checklists
- `GET /api/checklists` - List checklists
- `POST /api/checklists/generate-departure/{project_id}` - Generate departure checklist
- `POST /api/checklists/{id}/items/{item_id}/toggle` - Toggle checklist item

## 🎨 UI Features

- **Mobile-first design** - Large buttons, touch-friendly
- **Dark mode support** - Automatic theme detection
- **Fast loading** - Optimized for slow connections
- **Simple navigation** - Bottom tab bar

## 📄 License

This project is licensed under the GNU Affero General Public License v3.0 (AGPL-3.0).

See [LICENSE](LICENSE) for details.

## 🌐 Internationalization

- English (default)
- Chinese (i18n ready)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 Development

### Backend Development

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

## 🔮 Future Plans

- [ ] Local AI integration for smart suggestions
- [ ] Voice-to-text for hands-free operation
- [ ] Barcode scanning for materials
- [ ] Integration with hardware sensors
- [ ] Advanced analytics dashboard

---

Built with ❤️ for construction professionals
