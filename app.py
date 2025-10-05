from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import re

app = Flask(__name__)
app.secret_key = "clave_secreta_segura"

def get_db():
    conn = sqlite3.connect("database.db")
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as db:
        db.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
        """)
        db.execute("""
        CREATE TABLE IF NOT EXISTS productos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            cantidad INTEGER NOT NULL,
            precio REAL NOT NULL
        )
        """)
    print("Base de datos inicializada")

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']

        conn = get_db()
        user = conn.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()

        if user:
            flash("El usuario ya existe", "danger")
            conn.close()
            return redirect(url_for('register'))

        hashed_pw = generate_password_hash(password)
        conn.execute("INSERT INTO users (username, password) VALUES (?, ?)", (username, hashed_pw))
        conn.commit()
        conn.close()

        flash("Usuario registrado con éxito, ahora puedes iniciar sesión", "success")
        return redirect(url_for('login'))

    return render_template("register.html")

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']

        conn = get_db()
        user = conn.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()
        conn.close()

        if user and check_password_hash(user['password'], password):
            session['usuario'] = username
            return redirect(url_for('index'))
        else:
            flash("Usuario o contraseña incorrectos", "danger")

    return render_template("login.html")

@app.route('/logout')
def logout():
    session.pop('usuario', None)
    return redirect(url_for('login'))

@app.route('/')
def index():
    if 'usuario' not in session:
        return redirect(url_for('login'))

    conn = get_db()
    productos = conn.execute("SELECT * FROM productos").fetchall()
    conn.close()
    return render_template("index.html", productos=productos)

@app.route('/agregar', methods=['GET', 'POST'])
def agregar_producto():
    if 'usuario' not in session:
        return redirect(url_for('login'))

    if request.method == 'POST':
        nombre = request.form['nombre']
        cantidad = request.form['cantidad']
        precio = request.form['precio']

        if not re.match(r'^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$', nombre):
            flash("El nombre solo debe contener letras", "danger")
            return redirect(url_for('agregar_producto'))

        conn = get_db()
        conn.execute("INSERT INTO productos (nombre, cantidad, precio) VALUES (?, ?, ?)",
                     (nombre, cantidad, precio))
        conn.commit()
        conn.close()

        flash("Producto agregado correctamente", "success")
        return redirect(url_for('index'))

    return render_template("agregar.html")

@app.route('/editar/<int:id>', methods=['GET', 'POST'])
def editar_producto(id):
    if 'usuario' not in session:
        return redirect(url_for('login'))

    conn = get_db()
    
    if request.method == 'POST':
        nombre = request.form['nombre']
        cantidad = request.form['cantidad']
        precio = request.form['precio']

        if not re.match(r'^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$', nombre):
            flash("El nombre solo debe contener letras", "danger")
            return redirect(url_for('editar_producto', id=id))

        conn.execute("UPDATE productos SET nombre=?, cantidad=?, precio=? WHERE id=?",
                     (nombre, cantidad, precio, id))
        conn.commit()
        conn.close()

        flash("Producto actualizado correctamente", "success")
        return redirect(url_for('index'))

    # GET request - mostrar formulario con datos actuales
    producto = conn.execute("SELECT * FROM productos WHERE id=?", (id,)).fetchone()
    conn.close()
    
    if producto is None:
        flash("Producto no encontrado", "danger")
        return redirect(url_for('index'))

    return render_template("editar.html", producto=producto)

@app.route('/eliminar/<int:id>')
def eliminar_producto(id):
    if 'usuario' not in session:
        return redirect(url_for('login'))

    conn = get_db()
    producto = conn.execute("SELECT * FROM productos WHERE id=?", (id,)).fetchone()
    
    if producto is None:
        flash("Producto no encontrado", "danger")
    else:
        conn.execute("DELETE FROM productos WHERE id=?", (id,))
        conn.commit()
        flash("Producto eliminado correctamente", "success")
    
    conn.close()
    return redirect(url_for('index'))

@app.route('/api/producto/<int:id>')
def api_producto(id):
    if 'usuario' not in session:
        return jsonify({'error': 'No autorizado'}), 401

    conn = get_db()
    producto = conn.execute("SELECT * FROM productos WHERE id=?", (id,)).fetchone()
    conn.close()
    
    if producto is None:
        return jsonify({'error': 'Producto no encontrado'}), 404

    return jsonify({
        'id': producto['id'],
        'nombre': producto['nombre'],
        'cantidad': producto['cantidad'],
        'precio': producto['precio']
    })

if __name__ == '__main__':
    init_db()
    app.run(debug=True)