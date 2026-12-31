
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from dotenv import load_dotenv
import os

load_dotenv()
app = Flask(__name__)
def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )
CORS(app)

@app.route('/')
def home():
    return jsonify({
        "message": "Task Management Backend is Running!"
    })
@app.route('/db-test')
def db_test():
    try:
        connection = get_db_connection()
        connection.close()

        return jsonify({
            "message": "MySQL Database Connected Successfully!"
        })

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500
    
@app.route('/add-task', methods=['POST'])
def add_task():
    try:
        data = request.get_json()

        title = data.get('title')
        description = data.get('description')
        due_date = data.get('due_date')
        priority = data.get('priority')
        status = data.get('status', 'Pending')
        category = data.get('category', 'Other')

        if not title:
            return jsonify({
                "error": "Task title is required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO tasks
            (title, description, due_date, priority, status, category)
            VALUES (%s, %s, %s, %s, %s, %s)
        """

        values = (
            title,
            description,
            due_date if due_date else None,
            priority,
            status,
            category
        )

        cursor.execute(query, values)
        connection.commit()

        task_id = cursor.lastrowid

        cursor.close()
        connection.close()

        return jsonify({
            "message": "Task added successfully!",
            "task_id": task_id
        }), 201

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500

# Get All Tasks API
@app.route('/tasks', methods=['GET'])
def get_tasks():
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT * FROM tasks
            ORDER BY id DESC
        """

        cursor.execute(query)
        tasks = cursor.fetchall()

        for task in tasks:
            if task['due_date']:
                task['due_date'] = task['due_date'].isoformat()

            if task['created_at']:
                task['created_at'] = task['created_at'].isoformat()

        cursor.close()
        connection.close()

        return jsonify(tasks), 200

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500

# Update Task API
@app.route('/update-task/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    try:
        data = request.get_json()

        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            UPDATE tasks
            SET title = %s,
                description = %s,
                due_date = %s,
                priority = %s,
                status = %s,
                category = %s
            WHERE id = %s
        """

        values = (
            data.get('title'),
            data.get('description'),
            data.get('due_date') or None,
            data.get('priority'),
            data.get('status', 'Pending'),
            data.get('category', 'Other'),
            task_id
        )

        cursor.execute(query, values)
        connection.commit()

        if cursor.rowcount == 0:
            cursor.close()
            connection.close()
            return jsonify({
                "error": "Task not found"
            }), 404

        cursor.close()
        connection.close()

        return jsonify({
            "message": "Task updated successfully!"
        }), 200

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


@app.route('/delete-task/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM tasks WHERE id = %s",
            (task_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({
                'error': 'Task not found'
            }), 404

        connection.commit()

        return jsonify({
            'message': 'Task deleted successfully!'
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            'error': str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
