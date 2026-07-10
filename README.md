# GeoEnergy AI - Solar & Wind Deployment Intelligence Platform

**GeoEnergy AI** is a comprehensive geospatial AI planning and resource suitability forecasting application designed for the deployment of solar, wind, and hybrid clean energy systems. Using **Smart Renewable Energy Intelligence**, this platform enables renewable energy planners, GIS analysts, project managers, and administrators to locate, analyze, score, and optimize clean energy sites globally.

---

## 📋 Objectives
- **Resource Sizing**: Generate high-fidelity monthly electrical yield estimates from custom coordinates.
- **Geospatial Intelligence**: Run slope contours, nature preserve proximity checks, and grid accessibility scores.
- **Audit Compliance**: Provide role-based authorization (RBAC) and audit log tracking for all planning actions.
- **Optimization**: Size capital investments, compute tech splits (PV vs Turbine), and formulate phased development guides.

---

## ⚡ Tech Stack

### Backend (FastAPI)
- **FastAPI**: Asynchronous RESTful API framework.
- **SQLAlchemy (sqlite)**: Database ORM and persistent storage.
- **PyJWT & Bcrypt**: Secure token-based OAuth2 auth and password hashing.
- **NumPy & Pandas & Scikit-learn**: Simulation math, sizing optimizations, and resource suitability scaling models.

### Frontend (React + Vite)
- **Vite**: Ultra-fast build tool and bundler.
- **React**: Single Page Application structure.
- **Leaflet & OpenStreetMap**: Interactive geospatial mapping.
- **Recharts**: Responsive vector graphs for seasonal yield forecasts and suitability vectors.
- **Lucide Icons**: Clean vector iconography.

---

## 📂 Folder Structure

```text
solar-wind-platform/
│
├── backend/
│   ├── app/
│   │   ├── config.py              # Loads .env configurations
│   │   ├── database.py            # SQLite session and bcrypt hashing helpers
│   │   ├── models.py              # SQLAlchemy schemas and Pydantic validators
│   │   ├── auth.py                # JWT authentication & signup/login controllers
│   │   ├── engine_environmental.py # Geospatial & topography data simulator
│   │   ├── engine_solar.py         # Monthly PV GHI electricity output engine
│   │   ├── engine_wind.py          # Turbine capacity factor and power density engine
│   │   ├── engine_suitability.py   # Multi-variable suitability ranking matrix
│   │   ├── engine_optimization.py  # CAPEX/OPEX sizing and phased expansion guides
│   │   ├── notifications.py       # Weather/protected zone warnings compiler
│   │   ├── reports.py             # CSV export generation services
│   │   └── main.py                # FastAPI routes & setup
│   │
│   ├── .env                       # Environment parameters (DATABASE_URL, SECRET_KEY, etc.)
│   ├── solar_wind.db              # SQLite Database file
│   └── requirements.txt           # Python packages
│
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI widgets (MapView, AnalyticsCharts, Sidebar)
│   │   ├── views/                 # Dashboards (Planner, GIS, Manager, Admin, Login, Notifications)
│   │   ├── App.jsx                # Router, user context, and central sync state
│   │   ├── main.jsx               # React DOM Entrypoint
│   │   └── index.css              # Glassmorphic dark styling tokens
│   │
│   ├── package.json               # Node packages
│   └── vite.config.js             # Vite configuration with API Proxy mapping
│
├── .gitignore                     # Git tracking exclusions
└── README.md                      # Documentation
```

---

## ⚙️ Installation & Running

### Prerequisites
- **Python**: 3.10 or higher
- **Node.js**: 18.0 or higher

### 1. Running the Backend (FastAPI)
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Virtual Environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Linux/macOS:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the Uvicorn development server:
   ```bash
   python -m uvicorn app.main:app --port 8000
   ```
   *The backend will automatically create the database and seed the default user accounts.*

### 2. Running the Frontend (Vite)
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Access the web app at **[http://localhost:5173/](http://localhost:5173/)**.

---

## 🔑 Seeding User Profiles
Log in to test role-restricted control actions using the default credentials:

| Access Role | Username | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` |
| **Renewable Energy Planner** | `planner` | `planner123` |
| **GIS Analyst** | `analyst` | `analyst123` |
| **Project Manager** | `manager` | `manager123` |

---

## 📖 API Documentation
FastAPI automatically exposes rich, interactive API documentation that updates dynamically based on model schemas:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 🔮 Future Scope
- **Real Copernicus/NASA API Integration**: Plug in real Sentinel and NASA POWER API keys.
- **Machine Learning Suitability Models**: Feed historical capacity factors into Scikit-learn random forests to automate site selections.
- **Alembic Database Migrations**: Integrate Alembic for production-grade schema migration tracking.
