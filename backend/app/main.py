from datetime import datetime, timedelta, timezone
from decimal import Decimal
import hashlib
from uuid import uuid4

from fastapi import Cookie, Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .db import Base, engine, ensure_schema, get_db, settings
from .models import Category, Order, OrderItem, Product, User, UserSession
from .schemas import CategoryCreate, CategoryResponse, LoginRequest, OrderCreate, OrderResponse, ProductCreate, ProductResponse, RegisterRequest, UserResponse


Base.metadata.create_all(bind=engine)
ensure_schema()
app = FastAPI(title="FreshCart API", version="1.0.0")
allowed_origins = list({settings.frontend_origin, "http://localhost:5173", "http://127.0.0.1:5173"})
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_order_or_404(db: Session, order_id: int) -> Order:
    order = db.scalar(
        select(Order).options(selectinload(Order.items)).where(Order.id == order_id)
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


def password_hash(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def create_session(user: User, db: Session) -> str:
    token = uuid4().hex + uuid4().hex
    db.add(UserSession(user_id=user.id, token_hash=token_hash(token), expires_at=datetime.now(timezone.utc) + timedelta(days=7)))
    db.commit()
    return token


def current_user(session_token: str | None, db: Session) -> User:
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    session = db.scalar(select(UserSession).where(UserSession.token_hash == token_hash(session_token)))
    if not session or session.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    user = db.get(User, session.user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def require_admin(session_token: str | None, db: Session) -> User:
    user = current_user(session_token, db)
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


@app.post("/auth/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, response: Response, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(name=payload.name.strip(), email=email, phone=payload.phone.strip(), password_hash=password_hash(payload.password), role="customer")
    db.add(user)
    db.commit()
    db.refresh(user)
    response.set_cookie("freshcart_session", create_session(user, db), httponly=True, samesite="lax", max_age=604800)
    return user


@app.post("/auth/login", response_model=UserResponse)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    user = db.scalar(select(User).where(User.email == email))
    if not user or user.password_hash != password_hash(payload.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    response.set_cookie("freshcart_session", create_session(user, db), httponly=True, samesite="lax", max_age=604800)
    return user


@app.get("/auth/me", response_model=UserResponse)
def me(freshcart_session: str | None = Cookie(default=None), db: Session = Depends(get_db)):
    return current_user(freshcart_session, db)


@app.post("/auth/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response, freshcart_session: str | None = Cookie(default=None), db: Session = Depends(get_db)):
    if freshcart_session:
        session = db.scalar(select(UserSession).where(UserSession.token_hash == token_hash(freshcart_session)))
        if session:
            db.delete(session)
            db.commit()
    response.delete_cookie("freshcart_session")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/products", response_model=list[ProductResponse])
def list_products(db: Session = Depends(get_db)):
    return db.scalars(select(Product).order_by(Product.name)).all()


@app.get("/categories", response_model=list[CategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    return db.scalars(select(Category).order_by(Category.name)).all()


@app.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(payload: CategoryCreate, freshcart_session: str | None = Cookie(default=None), db: Session = Depends(get_db)):
    require_admin(freshcart_session, db)
    if db.get(Category, payload.id):
        raise HTTPException(status_code=409, detail="Category ID already exists")
    category = Category(**payload.model_dump())
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@app.patch("/categories/{category_id}", response_model=CategoryResponse)
def update_category(category_id: str, payload: CategoryCreate, freshcart_session: str | None = Cookie(default=None), db: Session = Depends(get_db)):
    require_admin(freshcart_session, db)
    category = db.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if payload.id != category_id and db.get(Category, payload.id):
        raise HTTPException(status_code=409, detail="Category ID already exists")
    category.id = payload.id
    category.name = payload.name
    category.emoji = payload.emoji
    db.commit()
    db.refresh(category)
    return category


@app.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: str, freshcart_session: str | None = Cookie(default=None), db: Session = Depends(get_db)):
    require_admin(freshcart_session, db)
    category = db.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if db.scalar(select(Product.id).where(Product.category == category_id)):
        raise HTTPException(status_code=409, detail="Move or delete products in this category first")
    db.delete(category)
    db.commit()


@app.post("/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    product = Product(**payload.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@app.patch("/products/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, payload: ProductCreate, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    for field, value in payload.model_dump().items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


@app.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    freshcart_session: str | None = Cookie(default=None),
    db: Session = Depends(get_db),
):
    require_admin(freshcart_session, db)
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if db.scalar(select(OrderItem.id).where(OrderItem.product_id == product_id)):
        raise HTTPException(status_code=409, detail="This product is used in order history and cannot be deleted")
    db.delete(product)
    db.commit()


@app.post("/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    product_ids = [item.product_id for item in payload.items]
    products = db.scalars(
        select(Product).where(Product.id.in_(product_ids)).with_for_update()
    ).all()
    products_by_id = {product.id: product for product in products}
    if len(products_by_id) != len(set(product_ids)):
        raise HTTPException(status_code=400, detail="One or more products do not exist")

    total = Decimal("0")
    order_items = []
    for requested_item in payload.items:
        product = products_by_id[requested_item.product_id]
        if product.stock < requested_item.quantity:
            raise HTTPException(
                status_code=409,
                detail=f"Only {product.stock} of {product.name} available",
            )
        product.stock -= requested_item.quantity
        total += Decimal(product.price) * requested_item.quantity
        order_items.append(OrderItem(
            product_id=product.id,
            product_name=product.name,
            unit_price=product.price,
            quantity=requested_item.quantity,
        ))

    order = Order(
        order_number=f"FC-{uuid4().hex[:8].upper()}",
        customer_email=payload.customer_email.lower().strip(),
        customer_name=payload.customer_name.strip(),
        phone=payload.phone.strip(),
        address=payload.address.strip(),
        payment=payload.payment,
        total=total,
        items=order_items,
    )
    db.add(order)
    db.commit()
    return get_order_or_404(db, order.id)


@app.get("/orders", response_model=list[OrderResponse])
def list_orders(
    customer_email: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc())
    if customer_email:
        query = query.where(Order.customer_email == customer_email.lower().strip())
    return db.scalars(query).all()


@app.get("/customers/{customer_email}/orders", response_model=list[OrderResponse])
def customer_history(customer_email: str, db: Session = Depends(get_db)):
    query = (
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.customer_email == customer_email.lower().strip())
        .order_by(Order.created_at.desc())
    )
    return db.scalars(query).all()


@app.patch("/orders/{order_id}/bill", response_model=OrderResponse)
def bill_order(order_id: int, db: Session = Depends(get_db)):
    order = get_order_or_404(db, order_id)
    if not order.bill_number:
        order.bill_number = f"INV-{order.order_number}"
        order.billed_at = datetime.now(timezone.utc)
        order.status = "billed"
        db.commit()
    return get_order_or_404(db, order_id)
