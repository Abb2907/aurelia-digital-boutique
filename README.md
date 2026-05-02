# AURELIA | Luxury Fashion & Couture

AURELIA is a cohesive, multi-page luxury fashion web application that blends a high-end, editorial frontend with a robust Python-powered FastAPI backend. It features a minimalist aesthetic, a persistent global cart, and an integrated "AI Concierge" to assist users.

## ✨ Features

- **Premium UI/UX:** A minimalist, editorial design utilizing Obsidian (#0A0A0A), Champagne Gold (#C5A059), and Pure White. Features a transparent-to-solid glassmorphism header and smooth scroll fade-in animations.
- **Global Shopping Cart:** A dynamic cart managed via `localStorage`, persisting user selections across all pages. Includes a sleek slide-out cart drawer.
- **AI Concierge (Dummy Agent):** A fixed floating action button (FAB) that opens a gold-bordered chat window. The concierge uses a sophisticated tone and responds with tailored messages (e.g., mentioning "Italian silk" when asked about "material") via the backend `/chat` endpoint.
- **Simulated Payment Gateway:** A checkout process that securely sends cart data to the backend, simulating a processing delay before returning a successful transaction ID.
- **Private Inquiry System:** A functional contact form that submits directly to the backend API.

## 🛠 Tech Stack

- **Frontend:** HTML5, CSS3 (Vanilla), JavaScript (ES6+), Fetch API.
- **Backend:** Python 3, FastAPI, Uvicorn, Pydantic (for data validation).

## 📂 Project Structure

```text
aurelia/
│
├── backend/
│   └── main.py             # FastAPI application and endpoints
├── frontend/
│   ├── index.html          # Main storefront and collections
│   ├── about.html          # Brand story and atelier details
│   ├── contact.html        # Private inquiry form
│   ├── checkout.html       # Secure checkout and order summary
│   ├── style.css           # Global stylesheet and design system
│   └── script.js           # Frontend logic, cart management, and API calls
├── requirements.txt        # Python backend dependencies
├── agents.md               # AI Agent operating rules (Project Context)
└── README.md               # This file
```

## 🚀 How to Run Locally

### 1. Start the Backend Server
The backend requires Python and FastAPI. Navigate to the root directory of the project and install the dependencies:

```bash
pip install -r requirements.txt
```

Run the FastAPI server using Uvicorn:

```bash
python -m uvicorn backend.main:app --reload --port 8000
```
*The API will be available at `http://localhost:8000`.*

### 2. View the Frontend
Since the frontend uses vanilla HTML/JS and the backend is configured with CORS to accept all origins, you can simply open the HTML files directly in your browser. 

Alternatively, to avoid any strictly-enforced browser CORS policies regarding `file://` protocols, you can serve the frontend folder using Python's built-in HTTP server:

```bash
cd frontend
python -m http.server 8080
```
*The website will be available at `http://localhost:8080`.*

## 📜 API Endpoints

- `GET /products`: Returns a JSON list of luxury items.
- `POST /process-payment`: Accepts cart data and simulates a 2-second payment processing delay.
- `POST /contact-submit`: Receives contact form submissions.
- `POST /chat`: Processes user messages and returns sophisticated responses based on keyword matching.
