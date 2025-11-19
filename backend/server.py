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

# ============ FUNÇÕES AUXILIARES ============
def calc_inss(salary: float) -> tuple:
    total = 0.0
    prev = 0.0
    details = []
    for limit, rate in INSS_BRACKETS:
        if salary > prev:
            taxable = min(limit - prev, max(0.0, salary - prev))
            amount = round(taxable * rate, 2)
            details.append({"from": prev, "to": limit, "rate": rate, "taxable": taxable, "amount": amount})
            total += amount
            prev = limit
        else:
            break
    return round(total, 2), details

def calc_irrf(salary: float, inss: float, other_deductions: float, dependents: int) -> tuple:
    base = salary - inss - other_deductions - dependents * DEPENDENT_DEDUCTION
    base = round(max(base, 0.0), 2)
    for low, high, rate, parcela in IR_TABLE:
        if low <= base <= high:
            ir = round(max(base * rate - parcela, 0.0), 2)
            return ir, rate, parcela, base
    return 0.0, 0.0, 0.0, base

def money(v: float) -> str:
    try:
        return f"R$ {v:,.2f}".replace(',', 'TEMP').replace('.', ',').replace('TEMP', '.')
    except:
        return "R$ 0,00"

def generate_holerite_pdf(emp: dict) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=12*mm, leftMargin=12*mm, topMargin=12*mm, bottomMargin=12*mm)
    elems = []
    
    title_style = ParagraphStyle('title', fontSize=14, alignment=1, textColor=colors.HexColor("#0B5FFF"))
    elems.append(Paragraph("HOLERITE - Folha de Pagamento", title_style))
    elems.append(Spacer(1, 6))
    
    info = [
        ["Funcionário:", emp.get('name', ''), "CPF:", emp.get('cpf', '') or ""],
        ["Cargo:", emp.get('role', '') or "", "Admissão:", emp.get('admission', '') or ""]
    ]
    elems.append(Table(info, colWidths=[40*mm, 70*mm, 25*mm, 40*mm]))
    elems.append(Spacer(1, 8))
    
    salary = float(emp.get('salary_bruto', 0.0))
    other = float(emp.get('other_deductions', 0.0))
    dependents = int(emp.get('dependents', 0))
    
    inss_total, _ = calc_inss(salary)
    ir_total, ir_rate, ir_parcela, base_ir = calc_irrf(salary, inss_total, other, dependents)
    liquido = round(salary - (inss_total + ir_total + other), 2)
    
    rows = [["Descrição", "Proventos", "Descontos"],
            ["Salário Base", money(salary), ""]]
    
    if inss_total > 0:
        rows.append(["INSS (total calculado)", "", money(inss_total)])
    if ir_total > 0:
        rows.append([f"IRRF ({int(ir_rate*100)}%)", "", money(ir_total)])
        rows.append(["Parcela a deduzir (IRRF)", "", money(ir_parcela)])
    if other > 0:
        rows.append(["Outras deduções", "", money(other)])
    
    rows.append(["Total Descontos", "", money(round(inss_total + ir_total + other, 2))])
    rows.append(["Salário Líquido", money(liquido), ""])
    
    t = Table(rows, colWidths=[90*mm, 45*mm, 45*mm])
    style = TableStyle([
        ("BACKGROUND", (0, 0), (2, 0), colors.HexColor("#0B5FFF")),
        ("TEXTCOLOR", (0, 0), (2, 0), colors.white),
        ("ALIGN", (1, 1), (-1, -1), "RIGHT"),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#DDDDDD"))
    ])
    t.setStyle(style)
    elems.append(t)
    
    doc.build(elems)
    buffer.seek(0)
    return buffer

def generate_dre_pdf(dre_dict: dict, period_label: str = "Período") -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=12*mm, leftMargin=12*mm, topMargin=12*mm, bottomMargin=12*mm)
    elems = []
    
    title_style = ParagraphStyle('title', fontSize=13, alignment=1, textColor=colors.HexColor("#063A7A"))
    elems.append(Paragraph("DRE - DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO (LUCRO REAL)", title_style))
    elems.append(Spacer(1, 6))
    elems.append(Paragraph(f"<b>Período:</b> {period_label}", getSampleStyleSheet()['Normal']))
    elems.append(Spacer(1, 8))
    
    rows = [[Paragraph("Item", ParagraphStyle('h', fontSize=9, textColor=colors.white)), 
             Paragraph("Valor", ParagraphStyle('h', fontSize=9, textColor=colors.white, alignment=2))]]
    
    for k, v in dre_dict.items():
        if "Lucro" in k:
            rows.append([Paragraph(k, getSampleStyleSheet()['Normal']), 
                        Paragraph(money(v), ParagraphStyle('n', alignment=2, textColor=colors.green))])
        else:
            rows.append([Paragraph(k, getSampleStyleSheet()['Normal']), 
                        Paragraph(money(v), ParagraphStyle('n', alignment=2))])
    
    t = Table(rows, colWidths=[120*mm, 50*mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#063A7A")),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#DDDDDD")),
        ("ALIGN", (1, 1), (-1, -1), "RIGHT")
    ]))
    elems.append(t)
    elems.append(Spacer(1, 12))
    elems.append(Paragraph("<i>Observações:</i> IRPJ 15% + adicional 10% e CSLL 9%.", 
                          getSampleStyleSheet()['Italic']))
    
    doc.build(elems)
    buffer.seek(0)
    return buffer

