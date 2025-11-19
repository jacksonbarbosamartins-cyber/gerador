from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

DB_PATH = "database.db"


# ===============================
# Função de conexão
# ===============================
def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ===============================
# Criar tabelas
# ===============================
def create_tables():
    conn = get_connection()
    cur = conn.cursor()

    # Employees
    cur.execute("""
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            salary REAL DEFAULT 0,
            benefits REAL DEFAULT 0,
            extraHours REAL DEFAULT 0,
            thirteenth REAL DEFAULT 0,
            dsr REAL DEFAULT 0,
            totalSalary REAL DEFAULT 0
        )
    """)

    # Products
    cur.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price REAL NOT NULL
        )
    """)

    # Sales
    cur.execute("""
        CREATE TABLE IF NOT EXISTS sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product TEXT NOT NULL,
            value REAL NOT NULL,
            date TEXT NOT NULL
        )
    """)

    # Services
    cur.execute("""
        CREATE TABLE IF NOT EXISTS services (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price REAL NOT NULL
        )
    """)

    # Costs
    cur.execute("""
        CREATE TABLE IF NOT EXISTS costs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            description TEXT NOT NULL,
            value REAL NOT NULL
        )
    """)

    # Config
    cur.execute("""
        CREATE TABLE IF NOT EXISTS config (
            id INTEGER PRIMARY KEY,
            iva REAL DEFAULT 0,
            markup REAL DEFAULT 0
        )
    """)

    conn.commit()
    conn.close()
    print("✔ Todas as tabelas foram criadas/verificadas.")


create_tables()


# ============================================================
# Criador Automático de Rotas CRUD (Products, Sales, Services, Costs)
# ============================================================
def create_crud_routes(table, fields):
    # GET ALL
    @app.get(f"/api/{table}")
    def get_items(table_name=table):
        conn = get_connection()
        cur = conn.cursor()
        data = cur.execute(f"SELECT * FROM {table_name}").fetchall()
        conn.close()
        return jsonify([dict(row) for row in data])

    # POST
    @app.post(f"/api/{table}")
    def create_item(table_name=table, fields=fields):
        data = request.json
        conn = get_connection()
        cur = conn.cursor()
        cur.execute(
            f"INSERT INTO {table_name} ({','.join(fields)}) VALUES ({','.join(['?'] * len(fields))})",
            tuple(data.get(f, 0) for f in fields)
        )
        conn.commit()
        conn.close()
        return jsonify({"message": f"{table_name} created"}), 201

    # DELETE
    @app.delete(f"/api/{table}/<int:id>")
    def delete_item(id, table_name=table):
        conn = get_connection()
        cur = conn.cursor()
        cur.execute(f"DELETE FROM {table_name} WHERE id = ?", (id,))
        conn.commit()
        conn.close()
        return jsonify({"message": f"{table_name} deleted"})


# Criar rotas automáticas
create_crud_routes("products", ["name", "price"])
create_crud_routes("sales", ["product", "value", "date"])
create_crud_routes("services", ["name", "price"])
create_crud_routes("costs", ["description", "value"])


# ============================================================
# Employees CRUD
# ============================================================
@app.get("/api/employees")
def get_employees():
    conn = get_connection()
    cur = conn.cursor()
    data = cur.execute("SELECT * FROM employees").fetchall()
    conn.close()
    return jsonify([dict(row) for row in data])


@app.post("/api/employees")
def create_employee():
    data = request.json
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO employees (name, role, salary, benefits, extraHours, thirteenth, dsr, totalSalary)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.get("name"),
        data.get("role"),
        data.get("salary", 0),
        data.get("benefits", 0),
        data.get("extraHours", 0),
        data.get("thirteenth", 0),
        data.get("dsr", 0),
        data.get("totalSalary", 0)
    ))

    conn.commit()
    conn.close()
    return jsonify({"message": "Employee created"}), 201


@app.delete("/api/employees/<int:id>")
def delete_employee(id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM employees WHERE id = ?", (id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Employee deleted"})


# ============================================================
# CONFIG (IVA / MARKUP)
# ============================================================
@app.get("/api/config")
def get_config():
    conn = get_connection()
    cur = conn.cursor()
    data = cur.execute("SELECT * FROM config WHERE id = 1").fetchone()
    conn.close()

    if data:
        return jsonify(dict(data))

    return jsonify({"iva": 0, "markup": 0})


@app.post("/api/config")
def update_config():
    data = request.json
    iva = data.get("iva", 0)
    markup = data.get("markup", 0)

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO config (id, iva, markup)
        VALUES (1, ?, ?)
        ON CONFLICT(id) DO UPDATE SET iva=?, markup=?
    """, (iva, markup, iva, markup))

    conn.commit()
    conn.close()
    return jsonify({"message": "Config updated"})


# ============================================================
# DRE
# ============================================================
@app.get("/api/dre")
def get_dre():
    conn = get_connection()
    cur = conn.cursor()

    revenue = cur.execute("SELECT SUM(value) AS total FROM sales").fetchone()["total"] or 0
    costs = cur.execute("SELECT SUM(value) AS total FROM costs").fetchone()["total"] or 0
    payroll = cur.execute("SELECT SUM(totalSalary) AS total FROM employees").fetchone()["total"] or 0

    conn.close()

    return jsonify({
        "revenue": revenue,
        "costs": costs,
        "payroll": payroll,
        "profit": revenue - costs - payroll
    })


# ============================================================
# RUN SERVER
# ============================================================
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
