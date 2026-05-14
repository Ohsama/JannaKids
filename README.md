# 🛍️ JanaKids

![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python)
![Flask](https://img.shields.io/badge/Flask-3.0.0-lightgrey?logo=flask)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-green)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows)

**JanaKids** is a full-stack, production-ready e-commerce web application designed for the Algerian market. Built with Flask and served via Waitress + Nginx, it provides a high-converting customer landing page and a powerful admin dashboard — all deployable publicly in seconds via Cloudflare Tunnel.

---

## ✨ Key Features

- 🛒 **Order Management System** — Customers place orders directly from the landing page with full name, phone, wilaya, commune, color, size, and delivery preferences.
- 📦 **Bundle Offers** — Configurable bundle product offers (e.g. buy 2 and save) with automatic price calculation.
- 🗺️ **Algeria-Aware** — Integrated wilaya & commune selectors covering all 58 Algerian wilayas with real commune data.
- 🚚 **Dynamic Shipping Rules** — Admins set desk and domicile delivery prices per wilaya from the dashboard.
- 🔒 **Secure Admin Dashboard** — Password-protected admin panel with order status tracking and revenue statistics.
- 📊 **Real-Time Stats** — Dashboard displays total orders, pending confirmations, and total revenue from delivered orders.
- 🌐 **Cloudflare Tunnel Integration** — One-command public URL generation — no port-forwarding or DNS configuration needed.
- ⚡ **Production-Ready** — Served via Waitress (multi-threaded WSGI) behind Nginx as a reverse proxy.
- 🖼️ **Product Image Carousel** — Dynamic image slideshow on the landing page.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Flask 3.0, Python 3.10+ |
| ORM | Flask-SQLAlchemy 3.1 |
| Database | SQLite (via SQLAlchemy) |
| WSGI Server | Waitress 3.0 |
| Reverse Proxy | Nginx 1.24 |
| Tunnel | Cloudflare Tunnel (`cloudflared`) |
| Frontend | Vanilla HTML, CSS, JavaScript |

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or higher
- pip
- (For production) Nginx 1.24 and Cloudflare `cloudflared` binary in the project root

### Installation

**1. Clone the repository:**
```bash
git clone https://github.com/Ohsama/JannaKids.git
cd JannaKids
```

**2. Create and activate a virtual environment:**
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Linux / macOS
source venv/bin/activate
```

**3. Install dependencies:**
```bash
pip install -r requirements.txt
```

**4. Configure environment variables:**
```bash
# Copy the example file and fill in your own values
copy .env.example .env
```

Edit `.env`:
```env
SECRET_KEY=your-very-secret-key-here
ADMIN_PASSWORD=your-secure-admin-password-here
```

### Running the Application

**Development mode:**
```bash
python app.py
```
Then open `http://localhost:5000` in your browser.

**Production mode (Windows):**

Simply double-click `start_website.bat`. This will:
1. Start the Waitress WSGI server (port 5000)
2. Start Nginx as a reverse proxy (port 8080)
3. Open a Cloudflare Tunnel and print your public URL

> ⚠️ **Production prerequisites:** Place `cloudflared32.exe` and the `nginx-1.24.0/` directory in the project root. These are not included in the repository due to size constraints. Download them from their official sources.

---

## 📁 Project Structure

```
JanaKids/
├── app.py                  # Main Flask application & all API routes
├── models.py               # SQLAlchemy models (Order, ShippingRule)
├── run_prod.py             # Waitress production server launcher
├── fetch_cities.py         # Algeria wilaya/commune data generator
├── start_website.bat       # Windows one-click production launcher
├── requirements.txt        # Python dependencies
├── .env.example            # Environment variable template
├── static/
│   ├── css/
│   │   ├── style.css       # Landing page styles
│   │   └── admin.css       # Admin dashboard styles
│   ├── js/
│   │   ├── app.js          # Customer-facing order logic
│   │   ├── admin.js        # Admin dashboard logic
│   │   └── algeria_data.js # Complete Algeria wilaya/commune dataset
│   └── img/
│       └── carousel/       # Product images
└── templates/
    ├── index.html          # Customer landing page
    ├── admin.html          # Admin dashboard
    └── login.html          # Admin login
```

---

## 🔐 Security Notice

> **⚠️ Important:** Before deploying to production, ensure you:
>
> 1. Set a strong, random `SECRET_KEY` in your `.env` file.
> 2. Change the default `ADMIN_PASSWORD` from `admin123` to a strong password via `.env`.
> 3. **Never** commit your `.env` file or the `instance/jamaa.db` database to version control.

The default fallback values in `app.py` are for local development only and must be overridden in any production environment.

---

## 📄 License

This project is licensed under the **MIT License**.
Copyright © 2026 **Boukhalfa Oussama** — see the [LICENSE](LICENSE) file for details.
