from flask import Flask, render_template, request, jsonify
from flask_mail import Mail, Message
from questions import questions
import os

app = Flask(__name__)

# Настройки почты (замените на свои)
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'your_email@gmail.com'  # Ваш email
app.config['MAIL_PASSWORD'] = 'your_password'  # Пароль приложения
app.config['MAIL_DEFAULT_SENDER'] = 'your_email@gmail.com'

mail = Mail(app)


@app.route('/')
def index():
    return render_template('index.html', questions=questions)


@app.route('/submit', methods=['POST'])
def submit():
    try:
        data = request.json
        name = data.get('name')
        surname = data.get('surname')
        class_name = data.get('class_name')
        answers = data.get('answers')
        teacher_email = data.get('teacher_email', 'teacher@school.com')  # Email учителя

        # Подсчет правильных ответов
        correct_count = 0
        for i, answer in enumerate(answers):
            if i < len(questions) and answer == questions[i]['correct']:
                correct_count += 1

        total_questions = len(questions)
        score = (correct_count / total_questions) * 100
        grade = get_grade(score)

        # Формирование результатов для email
        result_text = f"""
        Результаты теста "Безопасность в кабинете"

        Ученик: {name} {surname}
        Класс: {class_name}

        Результат: {correct_count} из {total_questions} правильных ответов
        Процент: {score:.1f}%
        Оценка: {grade}

        Детальные результаты:
        """

        for i, q in enumerate(questions):
            user_answer = answers[i] if i < len(answers) else -1
            is_correct = user_answer == q['correct']
            result_text += f"\n{i + 1}. {q['question']}\n"
            result_text += f"   Ответ: {q['options'][user_answer] if user_answer != -1 else 'Нет ответа'}\n"
            result_text += f"   Правильно: {'✓' if is_correct else '✗'}\n"

        # Отправка email
        msg = Message(
            subject=f'Результаты теста - {name} {surname}',
            recipients=[teacher_email],
            body=result_text
        )
        mail.send(msg)

        return jsonify({
            'success': True,
            'score': score,
            'correct': correct_count,
            'total': total_questions,
            'grade': grade
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


def get_grade(score):
    if score >= 90:
        return '5 (Отлично)'
    elif score >= 75:
        return '4 (Хорошо)'
    elif score >= 60:
        return '3 (Удовлетворительно)'
    else:
        return '2 (Неудовлетворительно)'


if __name__ == '__main__':
    app.run(debug=True)