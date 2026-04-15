# CV Storage Web Application

Ứng dụng web quản lý CV với khả năng upload, lưu trữ, tìm kiếm và thống kê CV.

## Tech Stack

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy (ORM)
- PostgreSQL 15

### Frontend
- React 18 + TypeScript
- Vite
- TailwindCSS
- React Router
- Axios

---

## Yêu cầu hệ thống

- **Docker** và **Docker Compose**
- **Python 3.11+**
- **Node.js 18+** và **npm**

---

## Hướng dẫn cài đặt và chạy

### Bước 1: Clone project

```bash
cd /home/quocbao/StorageAI
```

### Bước 2: Khởi động Database (PostgreSQL)

```bash
# Khởi động PostgreSQL và pgAdmin
docker-compose up -d

# Kiểm tra container đã chạy
docker ps
```

**Lưu ý:** Đợi khoảng 5-10 giây để PostgreSQL khởi động hoàn tất.

### Bước 3: Cài đặt và chạy Backend

```bash
# Di chuyển vào thư mục backend
cd backend

# Tạo virtual environment
python3 -m venv venv

# Kích hoạt virtual environment
source venv/bin/activate

# Cài đặt dependencies
pip install -r requirements.txt

# Chạy server
uvicorn app.main:app --reload --port 8000
```

Backend sẽ chạy tại: **http://localhost:8000**

### Bước 4: Cài đặt và chạy Frontend (Mở terminal mới)

```bash
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt dependencies
npm install

# Chạy development server
npm run dev
```

Frontend sẽ chạy tại: **http://localhost:5173**

---

## Tóm tắt lệnh (Copy & Paste)

```bash
# Terminal 1 - Database
cd /home/quocbao/StorageAI
docker-compose up -d

# Terminal 2 - Backend
cd /home/quocbao/StorageAI/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Terminal 3 - Frontend
cd /home/quocbao/StorageAI/frontend
npm install
npm run dev
```

---

## Truy cập ứng dụng

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:5173 |
| **Backend API** | http://localhost:8000 |
| **API Docs (Swagger)** | http://localhost:8000/docs |
| **pgAdmin** | http://localhost:5050 |

---

## Thông tin Database

### pgAdmin Login
- **Email:** admin@admin.com
- **Password:** admin123

### Kết nối PostgreSQL trong pgAdmin
- **Host:** cv_storage_db
- **Port:** 5432
- **Database:** cv_storage
- **Username:** postgres
- **Password:** postgres123

---

## API Endpoints

### CRUD Operations

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/cvs` | Lấy danh sách CV (có phân trang, lọc) |
| GET | `/api/cvs/{id}` | Lấy chi tiết CV |
| POST | `/api/cvs` | Tạo CV mới (với file upload) |
| PUT | `/api/cvs/{id}` | Cập nhật CV |
| DELETE | `/api/cvs/{id}` | Xóa CV |
| GET | `/api/cvs/{id}/download` | Download file CV |
| GET | `/api/cvs/{id}/preview` | Xem trước file CV |

### Statistics & Filters

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/stats` | Thống kê CV |
| GET | `/api/roles` | Danh sách vai trò |
| GET | `/api/positions` | Danh sách vị trí |

### Import từ GoClaw

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/cvs/import` | Import 1 CV |
| POST | `/api/cvs/import/bulk` | Import nhiều CV |

---

## Tích hợp với GoClaw

### Import 1 CV

```bash
curl -X POST http://localhost:8000/api/cvs/import \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Nguyen Van A",
    "email": "nguyenvana@email.com",
    "phone": "0901234567",
    "role": "Senior",
    "position": "Backend Developer",
    "experience": "5 năm kinh nghiệm",
    "school": "Đại học Bách Khoa",
    "birth_date": "1995-05-15"
  }'
```

### Import nhiều CV

```bash
curl -X POST http://localhost:8000/api/cvs/import/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "source": "goclaw",
    "cvs": [
      {
        "full_name": "Nguyen Van A",
        "email": "a@email.com",
        "role": "Junior",
        "position": "Frontend Developer"
      },
      {
        "full_name": "Tran Thi B",
        "email": "b@email.com",
        "role": "Senior",
        "position": "Backend Developer"
      }
    ]
  }'
```

### Trong GoClaw (Go code)

```go
import (
    "bytes"
    "encoding/json"
    "net/http"
)

type CVData struct {
    FullName   string `json:"full_name"`
    Phone      string `json:"phone,omitempty"`
    Email      string `json:"email,omitempty"`
    Role       string `json:"role,omitempty"`
    Position   string `json:"position,omitempty"`
    Experience string `json:"experience,omitempty"`
    School     string `json:"school,omitempty"`
    BirthDate  string `json:"birth_date,omitempty"`
}

func SendToStorage(cv CVData) error {
    jsonData, _ := json.Marshal(cv)
    
    resp, err := http.Post(
        "http://localhost:8000/api/cvs/import",
        "application/json",
        bytes.NewBuffer(jsonData),
    )
    if err != nil {
        return err
    }
    defer resp.Body.Close()
    
    return nil
}
```

---

## Dừng ứng dụng

```bash
# Dừng Docker containers
cd /home/quocbao/StorageAI
docker-compose down

# Dừng Backend: Ctrl+C trong terminal backend
# Dừng Frontend: Ctrl+C trong terminal frontend
```

---

## Cấu trúc thư mục

```
StorageAI/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Configuration
│   │   ├── database.py          # Database connection
│   │   ├── models/cv.py         # SQLAlchemy models
│   │   ├── schemas/cv.py        # Pydantic schemas
│   │   ├── routers/cv.py        # API routes
│   │   ├── services/cv_service.py
│   │   └── utils/file_handler.py
│   ├── uploads/                 # File storage
│   ├── venv/                    # Python virtual environment
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── pages/               # Pages (Dashboard, Home)
│   │   ├── services/api.ts      # API client
│   │   ├── hooks/useCV.ts       # Custom hooks
│   │   ├── types/cv.ts          # TypeScript types
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```
