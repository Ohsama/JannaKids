# ðŸ›ï¸ JanaKids

![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python)
![Flask](https://img.shields.io/badge/Flask-3.0.0-lightgrey?logo=flask)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-green)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows)

**JanaKids** is a full-stack, production-ready e-commerce web application designed for the Algerian market. Built with Flask and served via Waitress + Nginx, it provides a high-converting customer landing page and a powerful admin dashboard â€” all deployable publicly in seconds via Cloudflare Tunnel.

---

## âœ¨ Key Features

- ðŸ›’ **Order Management System** â€” Customers place orders directly from the landing page with full name, phone, wilaya, commune, color, size, and delivery preferences.
- ðŸ“¦ **Bundle Offers** â€” Configurable bundle product offers (e.g. buy 2 and save) with automatic price calculation.
- ðŸ—ºï¸ **Algeria-Aware** â€” Integrated wilaya & commune selectors covering all 58 Algerian wilayas with real commune data.
- ðŸšš **Dynamic Shipping Rules** â€” Admins set desk and domicile delivery prices per wilaya from the dashboard.
- ðŸ”’ **Secure Admin Dashboard** â€” Password-protected admin panel with order status tracking and revenue statistics.
- ðŸ“Š **Real-Time Stats** â€” Dashboard displays total orders, pending confirmations, and total revenue from delivered orders.
- ðŸŒ **Cloudflare Tunnel Integration** â€” One-command public URL generation â€” no port-forwarding or DNS configuration needed.
- âš¡ **Production-Ready** â€” Served via Waitress (multi-threaded WSGI) behind Nginx as a reverse proxy.
- ðŸ–¼ï¸ **Product Image Carousel** â€” Dynamic image slideshow on the landing page.

---

## ðŸ› ï¸ Tech Stack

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

## ðŸš€ Getting Started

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

> âš ï¸ **Production prerequisites:** Place `cloudflared32.exe` and the `nginx-1.24.0/` directory in the project root. These are not included in the repository due to size constraints. Download them from their official sources.

---

## ðŸ“ Project Structure

```
JanaKids/
â”œâ”€â”€ app.py                  # Main Flask application & all API routes
â”œâ”€â”€ models.py               # SQLAlchemy models (Order, ShippingRule)
â”œâ”€â”€ run_prod.py             # Waitress production server launcher
â”œâ”€â”€ fetch_cities.py         # Algeria wilaya/commune data generator
â”œâ”€â”€ start_website.bat       # Windows one-click production launcher
â”œâ”€â”€ requirements.txt        # Python dependencies
â”œâ”€â”€ .env.example            # Environment variable template
â”œâ”€â”€ static/
â”‚   â”œâ”€â”€ css/
â”‚   â”‚   â”œâ”€â”€ style.css       # Landing page styles
â”‚   â”‚   â””â”€â”€ admin.css       # Admin dashboard styles
â”‚   â”œâ”€â”€ js/
â”‚   â”‚   â”œâ”€â”€ app.js          # Customer-facing order logic
â”‚   â”‚   â”œâ”€â”€ admin.js        # Admin dashboard logic
â”‚   â”‚   â””â”€â”€ algeria_data.js # Complete Algeria wilaya/commune dataset
â”‚   â””â”€â”€ img/
â”‚       â””â”€â”€ carousel/       # Product images
â””â”€â”€ templates/
    â”œâ”€â”€ index.html          # Customer landing page
    â”œâ”€â”€ admin.html          # Admin dashboard
    â””â”€â”€ login.html          # Admin login
```

---

## ðŸ” Security Notice

> **âš ï¸ Important:** Before deploying to production, ensure you:
>
> 1. Set a strong, random `SECRET_KEY` in your `.env` file.
> 2. Change the default `ADMIN_PASSWORD` from `admin123` to a strong password via `.env`.
> 3. **Never** commit your `.env` file or the `instance/jamaa.db` database to version control.

The default fallback values in `app.py` are for local development only and must be overridden in any production environment.

---

## ðŸ“„ License

This project is licensed under the ****.
Copyright Â© 2026 **Boukhalfa Oussama** â€” see the [LICENSE](LICENSE) file for details.
---

## License

**All Rights Reserved (c) 2024-2026 Oussama Boukhalfa**

This project is published for **portfolio and showcase purposes only**.
You may view the source code, but you may not copy, modify, distribute,
sublicense, or use it commercially without explicit written permission.

See [LICENSE](./LICENSE) for full terms.
