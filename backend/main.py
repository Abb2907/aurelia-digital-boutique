from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import asyncio
import os
from typing import List
app = FastAPI(title="AURELIA API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Models ---

class Product(BaseModel):
    id: int
    name: str
    price: float
    image_url: str

class CartItem(BaseModel):
    id: int
    quantity: int

class PaymentRequest(BaseModel):
    cart: List[CartItem]
    total_amount: float
    customer_name: str
    customer_email: str

class ContactRequest(BaseModel):
    name: str
    email: str
    message: str

class ChatRequest(BaseModel):
    message: str

# --- Mock Data ---

mock_products = [
    Product(id=1, name="Obsidian Silk Evening Gown", price=2500.00, image_url="https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&q=80&w=800"),
    Product(id=2, name="Champagne Cashmere Overcoat", price=3200.00, image_url="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=800"),
    Product(id=3, name="Golden Horizon Stiletto", price=850.00, image_url="https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=800"),
    Product(id=4, name="Pure White Tailored Suit", price=4100.00, image_url="https://images.unsplash.com/photo-1594938298596-03ef6671c667?auto=format&fit=crop&q=80&w=800"),
]

# --- Endpoints ---

@app.get("/products", response_model=List[Product])
async def get_products():
    """Returns a JSON list of luxury items."""
    return mock_products

@app.post("/process-payment")
async def process_payment(request: PaymentRequest):
    """Accepts cart data and returns a 'Payment Successful' status after a 2-second simulated delay."""
    # Simulate payment processing delay
    await asyncio.sleep(2)
    return {"status": "success", "message": "Payment Successful", "transaction_id": "TXN" + str(hash(request.customer_email))[-8:]}

@app.post("/contact-submit")
async def contact_submit(request: ContactRequest):
    """Handles contact form submissions."""
    return {"status": "success", "message": "Thank you for reaching out. An Aurelia representative will contact you shortly."}

@app.post("/chat")
async def chat_with_concierge(request: ChatRequest):
    """Python-powered AI Concierge (Dummy Agent)."""
    user_message = request.message.lower()
    
    # Keyword matching logic
    if "material" in user_message or "fabric" in user_message:
        reply = "Our garments are crafted from the finest Italian silk and hand-sourced cashmere, ensuring unparalleled elegance and comfort."
    elif "shipping" in user_message or "delivery" in user_message:
        reply = "We offer complimentary white-glove delivery worldwide for all our esteemed clients."
    elif "price" in user_message or "cost" in user_message:
        reply = "Aurelia pieces are an investment in timeless luxury. Our collection ranges from select accessories to bespoke couture."
    elif "hello" in user_message or "hi" in user_message or "greetings" in user_message:
        reply = "Welcome to Aurelia. I am your personal digital concierge. How may I assist you with your curation today?"
    else:
        reply = "I understand. Please allow me a moment to consult our style advisors, or feel free to inquire about our materials, shipping, or collections."

    return {"reply": reply}

# Mount the frontend directory to serve static files
frontend_dir = os.path.join(os.path.dirname(__file__), "..", "frontend")
app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")
