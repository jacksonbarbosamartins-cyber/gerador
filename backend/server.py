from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Sistema de Folha de Pagamento")
api_router = APIRouter(prefix="/api")

# ============ TABELAS DE IMPOSTOS ============
INSS_BRACKETS = [
    (1518.00, 0.075),
    (2793.88, 0.09),
    (4190.83, 0.12),
    (8157.41, 0.14),
]

IR_TABLE = [
    (0.00, 2428.80, 0.0, 0.0),
    (2428.81, 2826.65, 0.075, 182.16),
    (2826.66, 3751.05, 0.15, 394.16),
    (3751.06, 4664.68, 0.225, 675.49),
    (4664.69, float('inf'), 0.275, 908.73),
]

DEPENDENT_DEDUCTION = 189.59

# ============ MODELS ============
class Employee(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    cpf: Optional[str] = None
    role: Optional[str] = None
    admission: Optional[str] = None
    salary_bruto: float = 0.0
    dependents: int = 0
    benefits: float = 0.0
    other_deductions: float = 0.0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class EmployeeCreate(BaseModel):
    name: str
    cpf: Optional[str] = None
    role: Optional[str] = None
    admission: Optional[str] = None
    salary_bruto: float = 0.0
    dependents: int = 0
    benefits: float = 0.0
    other_deductions: float = 0.0

class Service(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    description: str
    value: float
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ServiceCreate(BaseModel):
    description: str
    value: float

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    description: str
    quantity: int = 0
    unit_value: float = 0.0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ProductCreate(BaseModel):
    description: str
    quantity: int = 0
    unit_value: float = 0.0

class Sale(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    kind: str
    ref_id: str
    qty: int = 1
    total: float
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class SaleCreate(BaseModel):
    kind: str
    ref_id: str
    qty: int = 1
    total: float

class Cost(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    description: str
    amount: float
    kind: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class CostCreate(BaseModel):
    description: str
    amount: float
    kind: str

class ServiceCost(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    service_id: str
    cost_id: str
    portion: float
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ServiceCostCreate(BaseModel):
    service_id: str
    cost_id: str
    portion: float

class Config(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    iva_rate: float = 0.12
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ConfigUpdate(BaseModel):
    iva_rate: float
