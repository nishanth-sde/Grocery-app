from sqlalchemy import select

from app.db import Base, SessionLocal, engine, ensure_schema
from app.models import Category, Product
from app.models import User
import hashlib

PRODUCTS = [
    (1, "Banana", "6 pcs", 42, 48, "fruits", "🍌"),
    (2, "Tomato", "500 g", 25, 30, "fruits", "🍅"),
    (3, "Spinach", "200 g", 18, 20, "fruits", "🥬"),
    (4, "Carrot", "500 g", 22, 25, "fruits", "🥕"),
    (5, "Amul Milk", "500 ml", 30, 30, "dairy", "🥛"),
    (6, "Farm Eggs", "6 pcs", 45, 50, "dairy", "🥚"),
    (7, "Paneer", "200 g", 80, 90, "dairy", "🧀"),
    (8, "Lays Chips", "52 g", 20, 20, "snacks", "🍟"),
    (9, "Salted Peanuts", "150 g", 35, 40, "snacks", "🥜"),
    (10, "Coca-Cola", "750 ml", 39, 40, "drinks", "🥤"),
    (11, "Real Orange Juice", "1 L", 110, 120, "drinks", "🧃"),
    (12, "Brown Bread", "400 g", 45, 45, "bakery", "🍞"),
    (13, "Digestive Biscuits", "250 g", 40, 45, "bakery", "🍪"),
    (14, "Hand Wash", "250 ml", 65, 75, "personal", "🧴"),
    (15, "Toothpaste", "150 g", 55, 60, "personal", "🪥"),
]

CATEGORIES = [
    ("fruits", "Fruits & Vegetables", "🥦"),
    ("dairy", "Dairy & Eggs", "🥚"),
    ("snacks", "Snacks & Munchies", "🍟"),
    ("drinks", "Cold Drinks & Juices", "🥤"),
    ("bakery", "Bakery & Biscuits", "🍞"),
    ("personal", "Personal Care", "🧴"),
]


Base.metadata.create_all(bind=engine)
ensure_schema()
with SessionLocal() as db:
    if db.scalar(select(User).where(User.email == "admin@freshcart.com")) is None:
        db.add(User(name="FreshCart Admin", email="admin@freshcart.com", phone="0000000000", password_hash=hashlib.sha256(b"admin123").hexdigest(), role="admin"))
    for category_id, name, emoji in CATEGORIES:
        if db.get(Category, category_id) is None:
            db.add(Category(id=category_id, name=name, emoji=emoji))
    for product_id, name, unit, price, mrp, category, emoji in PRODUCTS:
        product = db.scalar(select(Product).where(Product.id == product_id))
        if product is None:
            db.add(Product(
                id=product_id,
                name=name,
                unit=unit,
                price=price,
                mrp=mrp,
                category=category,
                emoji=emoji,
                stock=10,
            ))
    db.commit()

print(f"Seeded {len(PRODUCTS)} products.")
