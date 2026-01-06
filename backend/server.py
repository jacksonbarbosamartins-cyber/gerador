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

# MongoDB connection - Configuração otimizada
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(
    mongo_url,
    serverSelectionTimeoutMS=300000,  # 5 minutos
    socketTimeoutMS=300000,  # 5 minutos
    connectTimeoutMS=30000,  # 30 segundos
    maxIdleTimeMS=600000  # 10 minutos (conexão pode ficar ociosa)
)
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

# Tabela de IRRF 2024 (atualizada pela MP 1.206/2024)
IR_TABLE = [
    (0.00, 2259.20, 0.0, 0.0),           # Isento
    (2259.21, 2826.65, 0.075, 169.44),   # 7,5%
    (2826.66, 3751.05, 0.15, 381.44),    # 15%
    (3751.06, 4664.68, 0.225, 662.77),   # 22,5%
    (4664.69, float('inf'), 0.275, 896.00),  # 27,5%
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
    kind: str  # "Produto" ou "Serviço"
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
    kind: str  # "Direct" ou "Indirect"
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

# ============ MODELOS DE INVESTIMENTOS ============
class Investment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    initial_investment: float  # Investimento inicial
    cash_flows: List[float]  # Fluxos de caixa por período
    discount_rate: float  # Taxa de desconto anual (%)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class InvestmentCreate(BaseModel):
    name: str
    initial_investment: float
    cash_flows: List[float]
    discount_rate: float

# ============ MODELOS DE NOTAS FISCAIS ============
class NotaFiscal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    numero: int
    tipo: str  # "servico_prestado", "servico_tomado", "compra", "venda"
    data_emissao: str
    # Dados do emitente/destinatário
    nome_cliente: str
    cpf_cnpj: str
    endereco: str
    # Itens/Serviços
    descricao: str
    valor_total: float
    # Impostos
    iss: float = 0.0
    cofins: float = 0.0
    pis: float = 0.0
    ir: float = 0.0
    csll: float = 0.0
    inss: float = 0.0
    # Observações
    observacoes: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class NotaFiscalCreate(BaseModel):
    tipo: str
    nome_cliente: str
    cpf_cnpj: str
    endereco: str
    descricao: str
    valor_total: float
    iss: float = 0.0
    cofins: float = 0.0
    pis: float = 0.0
    ir: float = 0.0
    csll: float = 0.0
    inss: float = 0.0
    observacoes: str = ""

# ============ MODELOS CONTÁBEIS (Livro Razão) ============
class Account(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str  # Ex: 1.1.01
    name: str  # Ex: Caixa
    type: str  # Ativo, Passivo, Receita, Despesa, Patrimônio Líquido
    category: str  # Circulante, Não Circulante, etc
    balance: float = 0.0  # Saldo atual
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class AccountCreate(BaseModel):
    code: str
    name: str
    type: str
    category: str

class Entry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str  # Data do lançamento
    description: str  # Histórico
    debit_account_id: str  # Conta debitada
    credit_account_id: str  # Conta creditada
    amount: float  # Valor
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class EntryCreate(BaseModel):
    date: str
    description: str
    debit_account_id: str
    credit_account_id: str
    amount: float

# ============ FUNÇÕES AUXILIARES ============
def calc_inss(salary: float) -> tuple:
    """
    Calcula INSS com alíquotas progressivas de 2024
    Faixas:
    - Até R$ 1.518,00: 7,5%
    - De R$ 1.518,01 até R$ 2.793,88: 9%
    - De R$ 2.793,89 até R$ 4.190,83: 12%
    - De R$ 4.190,84 até R$ 8.157,41: 14%
    Teto: R$ 8.157,41
    """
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
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=15*mm, leftMargin=15*mm, topMargin=15*mm, bottomMargin=15*mm)
    elems = []
    
    # Estilos
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle('title', 
        fontSize=16, 
        alignment=1, 
        textColor=colors.HexColor("#1E3A8A"),
        fontName='Helvetica-Bold',
        spaceAfter=6
    )
    
    subtitle_style = ParagraphStyle('subtitle', 
        fontSize=10, 
        alignment=1, 
        textColor=colors.black,
        spaceAfter=12
    )
    
    # Cabeçalho
    elems.append(Paragraph("DEMONSTRATIVO DE PAGAMENTO", title_style))
    meses_pt = {
        'January': 'Janeiro', 'February': 'Fevereiro', 'March': 'Março',
        'April': 'Abril', 'May': 'Maio', 'June': 'Junho',
        'July': 'Julho', 'August': 'Agosto', 'September': 'Setembro',
        'October': 'Outubro', 'November': 'Novembro', 'December': 'Dezembro'
    }
    mes_atual = datetime.now().strftime('%B')
    ano_atual = datetime.now().strftime('%Y')
    mes_pt = meses_pt.get(mes_atual, mes_atual)
    elems.append(Paragraph(f"Período: {mes_pt}/{ano_atual}", subtitle_style))
    elems.append(Spacer(1, 8))
    
    # Dados do Funcionário
    salary = float(emp.get('salary_bruto', 0.0))
    other = float(emp.get('other_deductions', 0.0))
    dependents = int(emp.get('dependents', 0))
    benefits = float(emp.get('benefits', 0.0))
    
    inss_total, inss_details = calc_inss(salary)
    ir_total, ir_rate, ir_parcela, base_ir = calc_irrf(salary, inss_total, other, dependents)
    
    # Tabela de dados do funcionário
    func_data = [
        ["Cadastro:", emp.get('id', '')[:8], "Nome:", emp.get('name', '')],
        ["CPF:", emp.get('cpf', '') or "N/A", "Cargo:", emp.get('role', '') or "N/A"],
        ["Admissão:", emp.get('admission', '') or "N/A", "Dependentes:", str(dependents)]
    ]
    
    func_table = Table(func_data, colWidths=[25*mm, 65*mm, 25*mm, 65*mm])
    func_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.black),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#F3F4F6")),
        ("BACKGROUND", (2, 0), (2, -1), colors.HexColor("#F3F4F6")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    elems.append(func_table)
    elems.append(Spacer(1, 12))
    
    # Tabela de Eventos (Proventos e Descontos)
    events_header = ["Evento", "Descrição", "Referência", "Proventos", "Descontos"]
    events_data = [events_header]
    
    # Proventos
    events_data.append(["001", "Salário Base", "30 Dias", money(salary), ""])
    
    if benefits > 0:
        events_data.append(["002", "Benefícios", "", money(benefits), ""])
    
    # Descontos
    if inss_total > 0:
        events_data.append(["101", "INSS", f"{inss_total/salary*100:.2f}%", "", money(inss_total)])
    
    if ir_total > 0:
        events_data.append(["102", f"IRRF", f"{int(ir_rate*100)}%", "", money(ir_total)])
    
    if other > 0:
        events_data.append(["103", "Outras Deduções", "", "", money(other)])
    
    # Totais
    total_proventos = salary + benefits
    total_descontos = round(inss_total + ir_total + other, 2)
    liquido = round(total_proventos - total_descontos, 2)
    
    events_data.append(["", "TOTAIS", "", money(total_proventos), money(total_descontos)])
    
    events_table = Table(events_data, colWidths=[20*mm, 70*mm, 30*mm, 30*mm, 30*mm])
    events_table.setStyle(TableStyle([
        # Cabeçalho
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1E3A8A")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 10),
        ("ALIGN", (0, 0), (-1, 0), "CENTER"),
        
        # Corpo da tabela
        ("FONTNAME", (0, 1), (-1, -2), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -2), 9),
        ("ALIGN", (0, 1), (2, -1), "LEFT"),
        ("ALIGN", (3, 1), (-1, -1), "RIGHT"),
        
        # Linha de totais
        ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#F3F4F6")),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, -1), (-1, -1), 10),
        
        # Bordas
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ("LINEABOVE", (0, -1), (-1, -1), 1.5, colors.HexColor("#1E3A8A")),
        
        # Padding
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    elems.append(events_table)
    elems.append(Spacer(1, 12))
    
    # Resumo Final
    resumo_data = [
        ["TOTAL DE PROVENTOS:", money(total_proventos)],
        ["TOTAL DE DESCONTOS:", money(total_descontos)],
        ["VALOR LÍQUIDO A RECEBER:", money(liquido)]
    ]
    
    resumo_table = Table(resumo_data, colWidths=[130*mm, 50*mm])
    resumo_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 1), 10),
        ("FONTSIZE", (0, 2), (-1, 2), 12),
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("TEXTCOLOR", (0, 2), (-1, 2), colors.HexColor("#059669")),
        ("BACKGROUND", (0, 2), (-1, 2), colors.HexColor("#D1FAE5")),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elems.append(resumo_table)
    elems.append(Spacer(1, 15))
    
    # Bases de cálculo
    bases_data = [
        ["Salário Base", "Base INSS", "Base FGTS", "FGTS Mês (8%)", "Base IRRF", "Dependentes"],
        [money(salary), money(salary), money(salary), money(salary * 0.08), money(base_ir), str(dependents)]
    ]
    
    bases_table = Table(bases_data, colWidths=[30*mm, 30*mm, 30*mm, 30*mm, 30*mm, 30*mm])
    bases_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E5E7EB")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTNAME", (0, 1), (-1, 1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    elems.append(bases_table)
    elems.append(Spacer(1, 15))
    
    # Linha de assinatura
    elems.append(Spacer(1, 8))
    assinatura_style = ParagraphStyle('assinatura', fontSize=9, textColor=colors.black)
    elems.append(Paragraph(f"Recebi em: ____/____/______", assinatura_style))
    elems.append(Spacer(1, 10))
    elems.append(Paragraph("_____________________________________", assinatura_style))
    elems.append(Paragraph("Assinatura do Funcionário", assinatura_style))
    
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
    elems.append(Paragraph("<i>Observações:</i> IRPJ 15% + adicional 10% (sobre parcela excedente) e CSLL 9% calculados automaticamente.", 
                          getSampleStyleSheet()['Italic']))
    
    doc.build(elems)
    buffer.seek(0)
    return buffer

def generate_nota_fiscal_pdf(nota: dict) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=15*mm, leftMargin=15*mm, topMargin=15*mm, bottomMargin=15*mm)
    elems = []
    
    # Estilos
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle('title', 
        fontSize=18, 
        alignment=1, 
        textColor=colors.HexColor("#1E3A8A"),
        fontName='Helvetica-Bold',
        spaceAfter=12
    )
    
    # Tipo de nota
    tipo_map = {
        "servico_prestado": "NOTA FISCAL DE SERVIÇO - PRESTADO",
        "servico_tomado": "NOTA FISCAL DE SERVIÇO - TOMADO",
        "compra": "NOTA FISCAL DE COMPRA",
        "venda": "NOTA FISCAL DE VENDA"
    }
    
    elems.append(Paragraph(tipo_map.get(nota['tipo'], 'NOTA FISCAL'), title_style))
    elems.append(Paragraph(f"Nº {nota['numero']}", ParagraphStyle('subtitle', fontSize=12, alignment=1, spaceAfter=12)))
    elems.append(Spacer(1, 10))
    
    # Dados da empresa (emitente)
    empresa_data = [
        ["EMITENTE"],
        ["Razão Social:", "Empresa Exemplo LTDA"],
        ["CNPJ:", "00.000.000/0001-00"],
        ["Endereço:", "Rua Exemplo, 123 - Centro - Cidade/UF"]
    ]
    
    empresa_table = Table(empresa_data, colWidths=[40*mm, 140*mm])
    empresa_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1E3A8A")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 11),
        ("FONTNAME", (0, 1), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    elems.append(empresa_table)
    elems.append(Spacer(1, 10))
    
    # Dados do cliente/destinatário
    cliente_data = [
        ["DESTINATÁRIO" if nota['tipo'] in ['servico_prestado', 'venda'] else "FORNECEDOR"],
        ["Nome/Razão Social:", nota['nome_cliente']],
        ["CPF/CNPJ:", nota['cpf_cnpj']],
        ["Endereço:", nota['endereco']]
    ]
    
    cliente_table = Table(cliente_data, colWidths=[40*mm, 140*mm])
    cliente_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#059669")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 11),
        ("FONTNAME", (0, 1), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    elems.append(cliente_table)
    elems.append(Spacer(1, 10))
    
    # Data de emissão
    data_table = Table([["Data de Emissão:", nota['data_emissao']]], colWidths=[40*mm, 140*mm])
    data_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    elems.append(data_table)
    elems.append(Spacer(1, 10))
    
    # Descrição dos serviços/produtos
    desc_data = [
        ["DESCRIÇÃO DOS SERVIÇOS/PRODUTOS"],
        [nota['descricao']]
    ]
    
    desc_table = Table(desc_data, colWidths=[180*mm])
    desc_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E5E7EB")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 10),
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    elems.append(desc_table)
    elems.append(Spacer(1, 10))
    
    # Cálculo dos impostos
    impostos_data = [
        ["DISCRIMINAÇÃO DOS IMPOSTOS", "VALOR"],
        ["Valor Bruto", money(nota['valor_total'])],
    ]
    
    total_impostos = 0.0
    if nota.get('iss', 0) > 0:
        impostos_data.append(["(-) ISS", money(nota['iss'])])
        total_impostos += nota['iss']
    if nota.get('cofins', 0) > 0:
        impostos_data.append(["(-) COFINS", money(nota['cofins'])])
        total_impostos += nota['cofins']
    if nota.get('pis', 0) > 0:
        impostos_data.append(["(-) PIS", money(nota['pis'])])
        total_impostos += nota['pis']
    if nota.get('ir', 0) > 0:
        impostos_data.append(["(-) IR", money(nota['ir'])])
        total_impostos += nota['ir']
    if nota.get('csll', 0) > 0:
        impostos_data.append(["(-) CSLL", money(nota['csll'])])
        total_impostos += nota['csll']
    if nota.get('inss', 0) > 0:
        impostos_data.append(["(-) INSS", money(nota['inss'])])
        total_impostos += nota['inss']
    
    valor_liquido = nota['valor_total'] - total_impostos
    impostos_data.append(["VALOR LÍQUIDO", money(valor_liquido)])
    
    impostos_table = Table(impostos_data, colWidths=[140*mm, 40*mm])
    impostos_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E5E7EB")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 10),
        ("FONTSIZE", (0, 1), (-1, -2), 9),
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#059669")),
        ("TEXTCOLOR", (0, -1), (-1, -1), colors.white),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, -1), (-1, -1), 11),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    elems.append(impostos_table)
    elems.append(Spacer(1, 10))
    
    # Observações
    if nota.get('observacoes'):
        obs_data = [
            ["OBSERVAÇÕES"],
            [nota['observacoes']]
        ]
        obs_table = Table(obs_data, colWidths=[180*mm])
        obs_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E5E7EB")),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 10),
            ("FONTSIZE", (0, 1), (-1, -1), 8),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        elems.append(obs_table)
    
    doc.build(elems)
    buffer.seek(0)
    return buffer

# ============ ENDPOINTS ============

@api_router.get("/")
async def root():
    return {"message": "Sistema de Folha de Pagamento API"}

# --- Employees ---
@api_router.post("/employees", response_model=Employee)
async def create_employee(input: EmployeeCreate):
    emp = Employee(**input.model_dump())
    doc = emp.model_dump()
    await db.employees.insert_one(doc)
    return emp

@api_router.get("/employees", response_model=List[Employee])
async def get_employees():
    employees = await db.employees.find({}, {"_id": 0}).to_list(1000)
    return employees

@api_router.get("/employees/{emp_id}", response_model=Employee)
async def get_employee(emp_id: str):
    emp = await db.employees.find_one({"id": emp_id}, {"_id": 0})
    if not emp:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")
    return emp

@api_router.put("/employees/{emp_id}", response_model=Employee)
async def update_employee(emp_id: str, input: EmployeeCreate):
    result = await db.employees.update_one(
        {"id": emp_id},
        {"$set": input.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")
    return await get_employee(emp_id)

@api_router.delete("/employees/{emp_id}")
async def delete_employee(emp_id: str):
    result = await db.employees.delete_one({"id": emp_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")
    return {"message": "Funcionário deletado"}

# --- Services ---
@api_router.post("/services", response_model=Service)
async def create_service(input: ServiceCreate):
    srv = Service(**input.model_dump())
    doc = srv.model_dump()
    await db.services.insert_one(doc)
    return srv

@api_router.get("/services", response_model=List[Service])
async def get_services():
    services = await db.services.find({}, {"_id": 0}).to_list(1000)
    return services

@api_router.delete("/services/{srv_id}")
async def delete_service(srv_id: str):
    result = await db.services.delete_one({"id": srv_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Serviço não encontrado")
    return {"message": "Serviço deletado"}

# --- Products ---
@api_router.post("/products", response_model=Product)
async def create_product(input: ProductCreate):
    prod = Product(**input.model_dump())
    doc = prod.model_dump()
    await db.products.insert_one(doc)
    return prod

@api_router.get("/products", response_model=List[Product])
async def get_products():
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    return products

@api_router.delete("/products/{prod_id}")
async def delete_product(prod_id: str):
    result = await db.products.delete_one({"id": prod_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return {"message": "Produto deletado"}

# --- Sales ---
@api_router.post("/sales", response_model=Sale)
async def create_sale(input: SaleCreate):
    sale = Sale(**input.model_dump())
    doc = sale.model_dump()
    await db.sales.insert_one(doc)
    return sale

@api_router.get("/sales", response_model=List[Sale])
async def get_sales():
    sales = await db.sales.find({}, {"_id": 0}).to_list(1000)
    return sales

@api_router.delete("/sales/{sale_id}")
async def delete_sale(sale_id: str):
    result = await db.sales.delete_one({"id": sale_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
    return {"message": "Venda deletada"}

# --- Costs ---
@api_router.post("/costs", response_model=Cost)
async def create_cost(input: CostCreate):
    cost = Cost(**input.model_dump())
    doc = cost.model_dump()
    await db.costs.insert_one(doc)
    return cost

@api_router.get("/costs", response_model=List[Cost])
async def get_costs():
    costs = await db.costs.find({}, {"_id": 0}).to_list(1000)
    return costs

@api_router.delete("/costs/{cost_id}")
async def delete_cost(cost_id: str):
    result = await db.costs.delete_one({"id": cost_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Custo não encontrado")
    return {"message": "Custo deletado"}

# --- Service Costs ---
@api_router.post("/service-costs", response_model=ServiceCost)
async def create_service_cost(input: ServiceCostCreate):
    sc = ServiceCost(**input.model_dump())
    doc = sc.model_dump()
    await db.service_costs.insert_one(doc)
    return sc

@api_router.get("/service-costs/{service_id}", response_model=List[Dict[str, Any]])
async def get_service_costs(service_id: str):
    service_costs = await db.service_costs.find({"service_id": service_id}, {"_id": 0}).to_list(1000)
    
    # Enriquecer com informações de serviço e custo
    result = []
    for sc in service_costs:
        service = await db.services.find_one({"id": sc["service_id"]}, {"_id": 0})
        cost = await db.costs.find_one({"id": sc["cost_id"]}, {"_id": 0})
        result.append({
            **sc,
            "service_description": service.get("description") if service else "",
            "cost_description": cost.get("description") if cost else ""
        })
    return result

# --- Config ---
@api_router.get("/config", response_model=Config)
async def get_config():
    config = await db.config.find_one({}, {"_id": 0})
    if not config:
        # Criar config padrão
        default_config = Config()
        await db.config.insert_one(default_config.model_dump())
        return default_config
    return config

@api_router.put("/config", response_model=Config)
async def update_config(input: ConfigUpdate):
    config = await get_config()
    config_id = config.id if hasattr(config, 'id') else config.get('id')
    await db.config.update_one(
        {"id": config_id},
        {"$set": {"iva_rate": input.iva_rate, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return await get_config()

# --- Cálculos ---
@api_router.get("/calculate/payroll/{emp_id}")
async def calculate_payroll(emp_id: str):
    emp = await db.employees.find_one({"id": emp_id}, {"_id": 0})
    if not emp:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")
    
    salary = float(emp.get('salary_bruto', 0.0))
    other = float(emp.get('other_deductions', 0.0))
    dependents = int(emp.get('dependents', 0))
    
    inss_total, inss_details = calc_inss(salary)
    ir_total, ir_rate, ir_parcela, base_ir = calc_irrf(salary, inss_total, other, dependents)
    liquido = round(salary - (inss_total + ir_total + other), 2)
    
    return {
        "employee": emp,
        "salary_bruto": salary,
        "inss_total": inss_total,
        "inss_details": inss_details,
        "ir_total": ir_total,
        "ir_rate": ir_rate,
        "ir_parcela": ir_parcela,
        "base_ir": base_ir,
        "other_deductions": other,
        "total_deductions": round(inss_total + ir_total + other, 2),
        "salary_liquido": liquido
    }

# --- PDFs ---
@api_router.get("/pdf/holerite/{emp_id}")
async def download_holerite(emp_id: str):
    emp = await db.employees.find_one({"id": emp_id}, {"_id": 0})
    if not emp:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")
    
    pdf_buffer = generate_holerite_pdf(emp)
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=holerite_{emp['name'].replace(' ', '_')}.pdf"}
    )

@api_router.get("/pdf/dre")
async def download_dre():
    config = await get_config()
    iva_rate = config.iva_rate if hasattr(config, 'iva_rate') else config.get('iva_rate', 0.12)
    
    # Calcular receitas
    sales = await db.sales.find({}, {"_id": 0}).to_list(1000)
    receita_produtos = sum([s['total'] for s in sales if s['kind'] == 'Produto'])
    receita_servicos = sum([s['total'] for s in sales if s['kind'] == 'Serviço'])
    receita_bruta = receita_produtos + receita_servicos
    
    # Calcular impostos
    iva = round(receita_bruta * iva_rate, 2)
    deducoes = iva
    
    # Calcular custos
    costs = await db.costs.find({}, {"_id": 0}).to_list(1000)
    cpv = sum([c['amount'] for c in costs if c['kind'] == 'Direct'])
    despesas = sum([c['amount'] for c in costs if c['kind'] == 'Indirect'])
    
    # Folha de pagamento
    employees = await db.employees.find({}, {"_id": 0}).to_list(1000)
    folha = sum([e['salary_bruto'] + e.get('benefits', 0) for e in employees])
    
    receita_liquida = receita_bruta - deducoes
    lucro_operacional = round(receita_liquida - cpv - despesas - folha, 2)
    
    # Calcular IRPJ e CSLL
    if lucro_operacional > 0:
        irpj = round(lucro_operacional * 0.15, 2)
        adicional_irpj = round(max(0.0, (lucro_operacional - 20000.0) * 0.10), 2)
        csll = round(lucro_operacional * 0.09, 2)
    else:
        irpj = adicional_irpj = csll = 0.0
    
    lucro_liquido = round(lucro_operacional - irpj - adicional_irpj - csll, 2)
    
    dre_dict = {
        "Receita Bruta": receita_bruta,
        "(-) IVA (simulado)": iva,
        "Receita Líquida": receita_liquida,
        "(-) CPV": cpv,
        "(-) Despesas Operacionais (inclui folha)": (despesas + folha),
        "Lucro Operacional": lucro_operacional,
        "(-) IRPJ (15%)": irpj,
        "(-) Adicional IRPJ (10%)": adicional_irpj,
        "(-) CSLL (9%)": csll,
        "Lucro Líquido (Real)": lucro_liquido
    }
    
    pdf_buffer = generate_dre_pdf(dre_dict, period_label=datetime.now().strftime("%B %Y"))
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=DRE_Lucro_Real.pdf"}
    )

# --- DRE (dados) ---
@api_router.get("/dre")
async def get_dre():
    config = await get_config()
    iva_rate = config.iva_rate if hasattr(config, 'iva_rate') else config.get('iva_rate', 0.12)
    
    # Calcular receitas
    sales = await db.sales.find({}, {"_id": 0}).to_list(1000)
    receita_produtos = sum([s['total'] for s in sales if s['kind'] == 'Produto'])
    receita_servicos = sum([s['total'] for s in sales if s['kind'] == 'Serviço'])
    receita_bruta = receita_produtos + receita_servicos
    
    # Calcular impostos
    iva = round(receita_bruta * iva_rate, 2)
    deducoes = iva
    
    # Calcular custos
    costs = await db.costs.find({}, {"_id": 0}).to_list(1000)
    cpv = sum([c['amount'] for c in costs if c['kind'] == 'Direct'])
    despesas = sum([c['amount'] for c in costs if c['kind'] == 'Indirect'])
    
    # Folha de pagamento
    employees = await db.employees.find({}, {"_id": 0}).to_list(1000)
    folha = sum([e['salary_bruto'] + e.get('benefits', 0) for e in employees])
    
    receita_liquida = receita_bruta - deducoes
    lucro_operacional = round(receita_liquida - cpv - despesas - folha, 2)
    
    # Calcular IRPJ e CSLL
    if lucro_operacional > 0:
        irpj = round(lucro_operacional * 0.15, 2)
        adicional_irpj = round(max(0.0, (lucro_operacional - 20000.0) * 0.10), 2)
        csll = round(lucro_operacional * 0.09, 2)
    else:
        irpj = adicional_irpj = csll = 0.0
    
    lucro_liquido = round(lucro_operacional - irpj - adicional_irpj - csll, 2)
    
    return {
        "receita_bruta": receita_bruta,
        "iva": iva,
        "receita_liquida": receita_liquida,
        "cpv": cpv,
        "despesas_operacionais": despesas + folha,
        "lucro_operacional": lucro_operacional,
        "irpj": irpj,
        "adicional_irpj": adicional_irpj,
        "csll": csll,
        "lucro_liquido": lucro_liquido
    }

# --- Indicadores ---
@api_router.get("/indicators")
async def get_indicators():
    config = await get_config()
    iva_rate = config.iva_rate if hasattr(config, 'iva_rate') else config.get('iva_rate', 0.12)
    
    # Receitas
    sales = await db.sales.find({}, {"_id": 0}).to_list(1000)
    receita = sum([s['total'] for s in sales])
    
    # Custos
    costs = await db.costs.find({}, {"_id": 0}).to_list(1000)
    custos = sum([c['amount'] for c in costs])
    
    # Impostos
    impostos = round(receita * iva_rate, 2)
    
    # Lucro
    lucro = receita - custos - impostos
    margem = (lucro / receita * 100) if receita > 0 else 0.0
    
    # Contadores
    employees_count = await db.employees.count_documents({})
    services_count = await db.services.count_documents({})
    products_count = await db.products.count_documents({})
    
    return {
        "receita": receita,
        "custos": custos,
        "impostos": impostos,
        "lucro": lucro,
        "margem": round(margem, 2),
        "employees_count": employees_count,
        "services_count": services_count,
        "products_count": products_count,
        "sales_data": sales
    }

# ============ ENDPOINTS CONTÁBEIS (Livro Razão) ============

# --- Contas ---
@api_router.post("/accounts", response_model=Account)
async def create_account(input: AccountCreate):
    acc = Account(**input.model_dump())
    doc = acc.model_dump()
    await db.accounts.insert_one(doc)
    return acc

@api_router.get("/accounts", response_model=List[Account])
async def get_accounts():
    accounts = await db.accounts.find({}, {"_id": 0}).to_list(1000)
    return accounts

@api_router.get("/accounts/{acc_id}", response_model=Account)
async def get_account(acc_id: str):
    acc = await db.accounts.find_one({"id": acc_id}, {"_id": 0})
    if not acc:
        raise HTTPException(status_code=404, detail="Conta não encontrada")
    return acc

@api_router.delete("/accounts/{acc_id}")
async def delete_account(acc_id: str):
    result = await db.accounts.delete_one({"id": acc_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conta não encontrada")
    return {"message": "Conta deletada"}

# --- Lançamentos ---
@api_router.post("/entries", response_model=Entry)
async def create_entry(input: EntryCreate):
    # Validar se as contas existem
    debit_acc = await db.accounts.find_one({"id": input.debit_account_id})
    credit_acc = await db.accounts.find_one({"id": input.credit_account_id})
    
    if not debit_acc:
        raise HTTPException(status_code=404, detail="Conta de débito não encontrada")
    if not credit_acc:
        raise HTTPException(status_code=404, detail="Conta de crédito não encontrada")
    
    # Criar lançamento
    entry = Entry(**input.model_dump())
    doc = entry.model_dump()
    await db.entries.insert_one(doc)
    
    # Atualizar saldos das contas
    # Débito aumenta ativo e despesa / diminui passivo e receita
    if debit_acc['type'] in ['Ativo', 'Despesa']:
        await db.accounts.update_one(
            {"id": input.debit_account_id},
            {"$inc": {"balance": input.amount}}
        )
    else:
        await db.accounts.update_one(
            {"id": input.debit_account_id},
            {"$inc": {"balance": -input.amount}}
        )
    
    # Crédito aumenta passivo e receita / diminui ativo e despesa
    if credit_acc['type'] in ['Passivo', 'Receita', 'Patrimônio Líquido']:
        await db.accounts.update_one(
            {"id": input.credit_account_id},
            {"$inc": {"balance": input.amount}}
        )
    else:
        await db.accounts.update_one(
            {"id": input.credit_account_id},
            {"$inc": {"balance": -input.amount}}
        )
    
    return entry

@api_router.get("/entries", response_model=List[Dict[str, Any]])
async def get_entries():
    entries = await db.entries.find({}, {"_id": 0}).to_list(1000)
    
    # Enriquecer com nomes das contas
    result = []
    for entry in entries:
        debit_acc = await db.accounts.find_one({"id": entry["debit_account_id"]}, {"_id": 0})
        credit_acc = await db.accounts.find_one({"id": entry["credit_account_id"]}, {"_id": 0})
        result.append({
            **entry,
            "debit_account_name": debit_acc.get("name") if debit_acc else "",
            "debit_account_code": debit_acc.get("code") if debit_acc else "",
            "credit_account_name": credit_acc.get("name") if credit_acc else "",
            "credit_account_code": credit_acc.get("code") if credit_acc else ""
        })
    return result

@api_router.delete("/entries/{entry_id}")
async def delete_entry(entry_id: str):
    entry = await db.entries.find_one({"id": entry_id})
    if not entry:
        raise HTTPException(status_code=404, detail="Lançamento não encontrado")
    
    # Reverter saldos antes de deletar
    debit_acc = await db.accounts.find_one({"id": entry["debit_account_id"]})
    credit_acc = await db.accounts.find_one({"id": entry["credit_account_id"]})
    
    if debit_acc:
        if debit_acc['type'] in ['Ativo', 'Despesa']:
            await db.accounts.update_one(
                {"id": entry["debit_account_id"]},
                {"$inc": {"balance": -entry["amount"]}}
            )
        else:
            await db.accounts.update_one(
                {"id": entry["debit_account_id"]},
                {"$inc": {"balance": entry["amount"]}}
            )
    
    if credit_acc:
        if credit_acc['type'] in ['Passivo', 'Receita', 'Patrimônio Líquido']:
            await db.accounts.update_one(
                {"id": entry["credit_account_id"]},
                {"$inc": {"balance": -entry["amount"]}}
            )
        else:
            await db.accounts.update_one(
                {"id": entry["credit_account_id"]},
                {"$inc": {"balance": entry["amount"]}}
            )
    
    result = await db.entries.delete_one({"id": entry_id})
    return {"message": "Lançamento deletado"}

# Livro Razão de uma conta
@api_router.get("/ledger/{account_id}")
async def get_ledger(account_id: str):
    account = await db.accounts.find_one({"id": account_id}, {"_id": 0})
    if not account:
        raise HTTPException(status_code=404, detail="Conta não encontrada")
    
    # Buscar todos os lançamentos dessa conta
    entries = await db.entries.find({
        "$or": [
            {"debit_account_id": account_id},
            {"credit_account_id": account_id}
        ]
    }, {"_id": 0}).sort("date", 1).to_list(1000)
    
    # Montar razão com saldo progressivo
    ledger = []
    balance = 0.0
    
    for entry in entries:
        is_debit = entry["debit_account_id"] == account_id
        
        if is_debit:
            if account['type'] in ['Ativo', 'Despesa']:
                balance += entry["amount"]
            else:
                balance -= entry["amount"]
        else:
            if account['type'] in ['Passivo', 'Receita', 'Patrimônio Líquido']:
                balance += entry["amount"]
            else:
                balance -= entry["amount"]
        
        contra_account_id = entry["credit_account_id"] if is_debit else entry["debit_account_id"]
        contra_account = await db.accounts.find_one({"id": contra_account_id}, {"_id": 0})
        
        ledger.append({
            "date": entry["date"],
            "description": entry["description"],
            "contra_account": contra_account.get("name") if contra_account else "",
            "debit": entry["amount"] if is_debit else 0,
            "credit": entry["amount"] if not is_debit else 0,
            "balance": balance
        })
    
    return {
        "account": account,
        "ledger": ledger,
        "final_balance": balance
    }

# Balancete de Verificação
@api_router.get("/trial-balance")
async def get_trial_balance():
    accounts = await db.accounts.find({}, {"_id": 0}).to_list(1000)
    
    # Agrupar por tipo
    result = {
        "Ativo": [],
        "Passivo": [],
        "Patrimônio Líquido": [],
        "Receita": [],
        "Despesa": []
    }
    
    totals = {
        "total_debit": 0.0,
        "total_credit": 0.0
    }
    
    for acc in accounts:
        balance = acc.get("balance", 0.0)
        acc_type = acc.get("type")
        
        # Classificar débito/crédito conforme natureza da conta
        if acc_type in ['Ativo', 'Despesa']:
            debit_balance = max(balance, 0)
            credit_balance = max(-balance, 0)
        else:  # Passivo, PL, Receita
            credit_balance = max(balance, 0)
            debit_balance = max(-balance, 0)
        
        totals["total_debit"] += debit_balance
        totals["total_credit"] += credit_balance
        
        result[acc_type].append({
            **acc,
            "debit_balance": debit_balance,
            "credit_balance": credit_balance
        })
    
    return {
        **result,
        **totals
    }

# ============ ENDPOINTS DE INVESTIMENTOS ============

@api_router.post("/investments", response_model=Investment)
async def create_investment(input: InvestmentCreate):
    inv = Investment(**input.model_dump())
    doc = inv.model_dump()
    await db.investments.insert_one(doc)
    return inv

@api_router.get("/investments", response_model=List[Investment])
async def get_investments():
    investments = await db.investments.find({}, {"_id": 0}).to_list(1000)
    return investments

@api_router.get("/investments/{inv_id}")
async def get_investment_analysis(inv_id: str):
    inv = await db.investments.find_one({"id": inv_id}, {"_id": 0})
    if not inv:
        raise HTTPException(status_code=404, detail="Investimento não encontrado")
    
    initial_investment = inv["initial_investment"]
    cash_flows = inv["cash_flows"]
    discount_rate = inv["discount_rate"] / 100  # Converter % para decimal
    
    # Cálculo do Payback Simples
    accumulated_simple = 0
    payback_simple = None
    accumulated_simple_array = []
    
    for i, flow in enumerate(cash_flows):
        accumulated_simple += flow
        accumulated_simple_array.append(accumulated_simple)
        if accumulated_simple >= initial_investment and payback_simple is None:
            # Interpolação para período exato
            if i > 0:
                excess = accumulated_simple - initial_investment
                payback_simple = i + 1 - (excess / flow)
            else:
                payback_simple = (initial_investment / flow) if flow > 0 else None
    
    # Se não recuperou o investimento
    if payback_simple is None:
        payback_simple = "Não recupera" if accumulated_simple < initial_investment else len(cash_flows)
    
    # Cálculo do Payback Descontado (VPL)
    accumulated_discounted = 0
    payback_discounted = None
    accumulated_discounted_array = []
    npv = -initial_investment  # VPL começa negativo (investimento inicial)
    
    for i, flow in enumerate(cash_flows):
        period = i + 1
        discounted_flow = flow / ((1 + discount_rate) ** period)
        accumulated_discounted += discounted_flow
        accumulated_discounted_array.append(accumulated_discounted)
        npv += discounted_flow
        
        if accumulated_discounted >= initial_investment and payback_discounted is None:
            # Interpolação para período exato
            if i > 0:
                excess = accumulated_discounted - initial_investment
                payback_discounted = i + 1 - (excess / discounted_flow)
            else:
                payback_discounted = (initial_investment / discounted_flow) if discounted_flow > 0 else None
    
    # Se não recuperou o investimento
    if payback_discounted is None:
        payback_discounted = "Não recupera" if accumulated_discounted < initial_investment else len(cash_flows)
    
    # Calcular TIR (Taxa Interna de Retorno) - aproximação
    tir = None
    try:
        # Tentativa simples de calcular TIR por aproximação
        all_flows = [-initial_investment] + cash_flows
        # Usar método da bissecção simplificado
        low, high = -0.99, 10.0
        for _ in range(100):
            mid = (low + high) / 2
            npv_test = sum([flow / ((1 + mid) ** i) for i, flow in enumerate(all_flows)])
            if abs(npv_test) < 0.01:
                tir = mid * 100  # Converter para %
                break
            if npv_test > 0:
                low = mid
            else:
                high = mid
    except:
        tir = None
    
    return {
        "investment": inv,
        "analysis": {
            "payback_simple": payback_simple,
            "payback_discounted": payback_discounted,
            "npv": round(npv, 2),
            "tir": round(tir, 2) if tir else None,
            "accumulated_simple": accumulated_simple_array,
            "accumulated_discounted": accumulated_discounted_array,
            "total_return_simple": round(accumulated_simple, 2),
            "total_return_discounted": round(accumulated_discounted, 2)
        }
    }

@api_router.delete("/investments/{inv_id}")
async def delete_investment(inv_id: str):
    result = await db.investments.delete_one({"id": inv_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Investimento não encontrado")
    return {"message": "Investimento deletado"}

# ============ ENDPOINTS DE NOTAS FISCAIS ============

@api_router.post("/notas-fiscais", response_model=NotaFiscal)
async def create_nota_fiscal(input: NotaFiscalCreate):
    # Gerar número sequencial
    last_nota = await db.notas_fiscais.find_one(sort=[("numero", -1)])
    numero = (last_nota["numero"] + 1) if last_nota else 1
    
    nota = NotaFiscal(
        numero=numero,
        data_emissao=datetime.now().strftime("%d/%m/%Y"),
        **input.model_dump()
    )
    doc = nota.model_dump()
    await db.notas_fiscais.insert_one(doc)
    return nota

@api_router.get("/notas-fiscais", response_model=List[NotaFiscal])
async def get_notas_fiscais():
    notas = await db.notas_fiscais.find({}, {"_id": 0}).sort("numero", -1).to_list(1000)
    return notas

@api_router.get("/notas-fiscais/{nota_id}")
async def get_nota_fiscal(nota_id: str):
    nota = await db.notas_fiscais.find_one({"id": nota_id}, {"_id": 0})
    if not nota:
        raise HTTPException(status_code=404, detail="Nota fiscal não encontrada")
    return nota

@api_router.get("/notas-fiscais/{nota_id}/pdf")
async def download_nota_fiscal_pdf(nota_id: str):
    nota = await db.notas_fiscais.find_one({"id": nota_id}, {"_id": 0})
    if not nota:
        raise HTTPException(status_code=404, detail="Nota fiscal não encontrada")
    
    pdf_buffer = generate_nota_fiscal_pdf(nota)
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=nota_fiscal_{nota['numero']}.pdf"}
    )

@api_router.delete("/notas-fiscais/{nota_id}")
async def delete_nota_fiscal(nota_id: str):
    result = await db.notas_fiscais.delete_one({"id": nota_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Nota fiscal não encontrada")
    return {"message": "Nota fiscal deletada"}

# Balanço Patrimonial
@api_router.get("/balance-sheet")
async def get_balance_sheet():
    accounts = await db.accounts.find({}, {"_id": 0}).to_list(1000)
    
    # Estrutura do balanço
    balance_sheet = {
        "ativo": {
            "circulante": [],
            "nao_circulante": [],
            "total": 0.0
        },
        "passivo": {
            "circulante": [],
            "nao_circulante": [],
            "total": 0.0
        },
        "patrimonio_liquido": {
            "contas": [],
            "total": 0.0
        }
    }
    
    for acc in accounts:
        balance = acc.get("balance", 0.0)
        acc_type = acc.get("type")
        category = acc.get("category", "Circulante")
        
        if acc_type == "Ativo":
            # Ativo tem natureza devedora - saldo positivo representa valores a receber/bens
            valor_ativo = abs(balance)  # Sempre mostrar valor positivo no Balanço
            if category == "Circulante":
                balance_sheet["ativo"]["circulante"].append({**acc, "valor": valor_ativo})
            else:
                balance_sheet["ativo"]["nao_circulante"].append({**acc, "valor": valor_ativo})
            balance_sheet["ativo"]["total"] += valor_ativo
            
        elif acc_type == "Passivo":
            # Passivo tem natureza credora - saldo positivo representa obrigações
            valor_passivo = abs(balance)  # Sempre mostrar valor positivo no Balanço
            if category == "Circulante":
                balance_sheet["passivo"]["circulante"].append({**acc, "valor": valor_passivo})
            else:
                balance_sheet["passivo"]["nao_circulante"].append({**acc, "valor": valor_passivo})
            balance_sheet["passivo"]["total"] += valor_passivo
            
        elif acc_type == "Patrimônio Líquido":
            # PL tem natureza credora - saldo positivo representa recursos próprios
            valor_pl = abs(balance)  # Sempre mostrar valor positivo no Balanço
            balance_sheet["patrimonio_liquido"]["contas"].append({**acc, "valor": valor_pl})
            balance_sheet["patrimonio_liquido"]["total"] += valor_pl
    
    # Calcular total do lado direito (Passivo + PL)
    total_passivo_pl = balance_sheet["passivo"]["total"] + balance_sheet["patrimonio_liquido"]["total"]
    
    return {
        **balance_sheet,
        "total_passivo_pl": total_passivo_pl
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
