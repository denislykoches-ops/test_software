document.addEventListener('DOMContentLoaded', function() {
    const submitBtn = document.getElementById('submitTest');
    const modal = document.getElementById('resultModal');
    const closeBtn = document.getElementsByClassName('close')[0];

    // Сбор ответов
    function collectAnswers() {
        const answers = [];
        const questions = document.querySelectorAll('.question-card');

        questions.forEach((question, index) => {
            const selectedOption = question.querySelector('input[type="radio"]:checked');
            answers.push(selectedOption ? parseInt(selectedOption.value) : -1);
        });

        return answers;
    }

    // Проверка заполнения формы
    function validateForm() {
        const name = document.getElementById('name').value.trim();
        const surname = document.getElementById('surname').value.trim();
        const className = document.getElementById('class').value.trim();
        const teacherEmail = document.getElementById('teacherEmail').value.trim();

        if (!name || !surname || !className || !teacherEmail) {
            alert('Пожалуйста, заполните все поля информации об ученике');
            return false;
        }

        return true;
    }

    // Проверка ответов на все вопросы
    function checkAllQuestionsAnswered(answers) {
        const unanswered = answers.filter(a => a === -1).length;
        if (unanswered > 0) {
            alert(`Вы ответили не на все вопросы. Осталось: ${unanswered}`);
            return false;
        }
        return true;
    }

    // Отправка результатов
    submitBtn.addEventListener('click', async function() {
        if (!validateForm()) return;

        const answers = collectAnswers();
        if (!checkAllQuestionsAnswered(answers)) return;

        const data = {
            name: document.getElementById('name').value,
            surname: document.getElementById('surname').value,
            class_name: document.getElementById('class').value,
            teacher_email: document.getElementById('teacherEmail').value,
            answers: answers
        };

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка...';

            const response = await fetch('/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                showResults(result);
            } else {
                alert('Ошибка при отправке: ' + result.error);
            }
        } catch (error) {
            alert('Ошибка соединения: ' + error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Отправить результаты';
        }
    });

    // Показ результатов
    function showResults(result) {
        const resultDetails = document.getElementById('resultDetails');

        let gradeClass = '';
        if (result.grade.includes('5')) gradeClass = 'excellent';
        else if (result.grade.includes('4')) gradeClass = 'good';
        else if (result.grade.includes('3')) gradeClass = 'satisfactory';
        else gradeClass = 'poor';

        resultDetails.innerHTML = `
            <div class="result-item result-score">
                ${result.correct} из ${result.total}
            </div>
            <div class="result-item">
                <strong>Процент:</strong> ${result.score.toFixed(1)}%
            </div>
            <div class="result-item result-grade ${gradeClass}">
                <strong>Оценка:</strong> ${result.grade}
            </div>
            <div class="result-item">
                <p>Результаты отправлены учителю на email</p>
            </div>
        `;

        modal.style.display = 'block';
    }

    // Закрытие модального окна
    closeBtn.onclick = function() {
        modal.style.display = 'none';
    }

    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }

    // Подсветка выбранных ответов
    document.querySelectorAll('.option').forEach(option => {
        option.addEventListener('click', function() {
            const radio = this.querySelector('input[type="radio"]');
            radio.checked = true;

            // Убираем подсветку у других опций в этом вопросе
            const parentQuestion = this.closest('.question-card');
            parentQuestion.querySelectorAll('.option').forEach(opt => {
                opt.style.background = 'white';
            });

            // Подсвечиваем выбранную опцию
            this.style.background = '#e3f2fd';
        });
    });
});