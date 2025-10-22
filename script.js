// ==================== КОНФИГУРАЦИЯ ====================
const CONFIG = {
    quiz: {
        questions: [
            { 
                question: "Как зовут нашего классного руководителя?", 
                answer: "Ольга",
                hint: ""
            },
            { 
                question: "Сколько учеников в нашем классе?", 
                answer: "26",
                hint: ""
            },
            { 
                question: "Какой предмет был самым частым в расписании?", 
                answer: "Алгебра",
                hint: ""
            },
            { 
                question: "В каком месяце началась учеба?", 
                answer: "сентябрь",
                hint: ""
            },
            { 
                question: "Как называется наше учебное заведение?", 
                answer: "МАОУ",
                hint: ""
            },
            { 
                question: "Кто является президентом ШСК?", 
                answer: "Лев",
                hint: "Имя"
            },
            {
                question: "Как зовут учителя химии?", 
                answer: "Наиля",
                hint: "Имя"
            },
            {
                question: "Кто чаще всего опаздывает на уроки?", 
                answer: "Тимофей",
                hint: "Имя"
            },
            {
                question: "Кто во время учебы(этой четверти)отдыхал в Баку", 
                answer: "Алсу",
                hint: "Имя"
            },
            {
                question: "Как вы считаете, наш класс самый лучший?", 
                answer: "да",
                hint: "да/нет"
            },
        ],
        time: 120
    },
    memory: {
       cards: [
           { 
               image: './images/memory1.jpg', 
               month: 'Турслет', 
               description: '' 
           },
           { 
               image: './images/memory2.jpg', 
               month: 'Откачивают Нелю', 
               description: '' 
           },
           { 
               image: './images/memory3.jpg', 
               month: 'ПЕРМЭНЕРГО', 
               description: '' 
           },
           { 
               image: './images/memory4.jpg', 
               month: 'Спутникостроение', 
               description: '' 
           },
           { 
               image: './images/memory5.jpg', 
               month: 'Каб.Химии', 
               description: '' 
           },
           { 
               image: './images/memory6.jpg', 
               month: 'Технология', 
               description: '' 
           }
       ],
       time: 60
    }
};

// ==================== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ====================
let gameState = {
    currentSlide: 1,
    userAnswers: [],
    memoryScore: 0,
    selectedCards: [],
    quizScore: 0,
    movesCount: 0
};

let timers = {
    quiz: null,
    memory: null
};

// Переменные для барабана
let drumGame = {
    totalSpins: 0,
    jackpotCount: 0,
    attemptsToJackpot: 0,
    currentAttempts: 0,
    history: [],
    achievements: {
        firstSpin: false,
        tenSpins: false,
        firstJackpot: false
    },
    symbols: ['🎯', '⭐', '🎁', '🏆', '💰', '🎰', '💎', '👑', '8️⃣']
};

// ==================== ОСНОВНЫЕ ФУНКЦИИ ====================

// Инициализация при загрузке
function initializeGame() {
    console.log('🎮 Игра инициализирована');
    
    // Загружаем сохранения
    loadGame();
    
    // Запускаем анимацию статистики
    initClassStats();
    
    // Инициализируем барабан
    initDrumGame();
    
    // Показываем первый слайд
    showSlide(1);
}

// Анимированная статистика класса
function initClassStats() {
    let days = 0;
    const daysElement = document.getElementById('days-count');
    if (daysElement) {
        const interval = setInterval(() => {
            days++;
            daysElement.textContent = days;
            if (days >= 56) clearInterval(interval);
        }, 50);
    }
}

// Обновление прогресс бара
function updateProgress(slideNumber) {
    const totalSlides = 5;
    const progress = (slideNumber / totalSlides) * 100;
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    
    if (progressFill) progressFill.style.width = progress + '%';
    if (progressText) progressText.textContent = Math.round(progress) + '%';
}

// Переключение слайдов
function showSlide(slideNumber) {
    console.log(`🔄 Переход к слайду ${slideNumber}`);
    
    // Останавливаем все таймеры
    stopAllTimers();
    
    // Скрываем все слайды
    const allSlides = document.querySelectorAll('.slide');
    allSlides.forEach(slide => {
        slide.classList.remove('active');
    });
    
    // Показываем нужный слайд
    const targetSlide = document.getElementById(`slide-${slideNumber}`);
    if (targetSlide) {
        targetSlide.classList.add('active');
        gameState.currentSlide = slideNumber;
        updateProgress(slideNumber);
        
        // Инициализируем игры при переходе
        initializeSlide(slideNumber);
    }
}

// Инициализация конкретного слайда
function initializeSlide(slideNumber) {
    switch(slideNumber) {
        case 2:
            initializeQuiz();
            startQuizTimer();
            break;
        case 3:
            initializeMemoryGame();
            startMemoryTimer();
            break;
        case 4:
            updateDrumDisplay();
            break;
        case 5:
            showFinalResults();
            break;
    }
}

// Остановка всех таймеров
function stopAllTimers() {
    if (timers.quiz) clearInterval(timers.quiz);
    if (timers.memory) clearInterval(timers.memory);
    timers.quiz = null;
    timers.memory = null;
}

// ==================== ВИКТОРИНА ====================

function initializeQuiz() {
    console.log('🎓 Инициализация викторины');
    
    const container = document.getElementById('quiz-container');
    if (!container) return;
    
    // Очищаем контейнер
    container.innerHTML = '';
    
    // Сбрасываем ответы
    gameState.userAnswers = new Array(CONFIG.quiz.questions.length).fill('');
    
    // Создаем вопросы
    CONFIG.quiz.questions.forEach((question, index) => {
        const questionElement = createQuestionElement(question, index);
        container.appendChild(questionElement);
    });
    
    // Сбрасываем состояние кнопки и результатов
    const checkButton = document.getElementById('check-quiz');
    const resultContainer = document.getElementById('quiz-result');
    
    if (checkButton) checkButton.disabled = true;
    if (resultContainer) resultContainer.style.display = 'none';
    
    // Сбрасываем статистику
    updateQuizStats();
}

function createQuestionElement(question, index) {
    const div = document.createElement('div');
    div.className = 'question';
    div.innerHTML = `
        <p>${index + 1}. ${question.question}</p>
        <input type="text" 
               data-index="${index}" 
               oninput="handleAnswerInput(this)" 
               placeholder="Введите ответ..."
               aria-label="Ответ на вопрос ${index + 1}">
        <p style="font-size: 0.9em; color: #FFD700; margin-top: 5px;">
            💡 ${question.hint}
        </p>
    `;
    return div;
}

function handleAnswerInput(input) {
    const index = parseInt(input.dataset.index);
    const value = input.value.trim().toLowerCase();
    
    if (index >= 0 && index < CONFIG.quiz.questions.length) {
        gameState.userAnswers[index] = value;
        updateQuizButton();
        updateQuizStats();
    }
}

function updateQuizButton() {
    const checkButton = document.getElementById('check-quiz');
    if (!checkButton) return;
    
    const allAnswered = gameState.userAnswers.every(answer => answer !== '');
    checkButton.disabled = !allAnswered;
}

function updateQuizStats() {
    const answered = gameState.userAnswers.filter(answer => answer !== '').length;
    const answeredElement = document.getElementById('answered-count');
    const scoreElement = document.getElementById('current-score');
    
    if (answeredElement) answeredElement.textContent = answered;
    if (scoreElement) scoreElement.textContent = answered;
}

// Таймер викторины
function startQuizTimer() {
    let timeLeft = CONFIG.quiz.time;
    const timerElement = document.getElementById('quiz-timer');
    if (!timerElement) return;
    
    // Очищаем предыдущий таймер
    if (timers.quiz) clearInterval(timers.quiz);
    
    timers.quiz = setInterval(() => {
        timeLeft--;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Меняем цвет при малом времени
        if (timeLeft <= 30) {
            timerElement.style.color = '#FF6B6B';
            timerElement.style.animation = 'pulse 0.5s infinite';
        }
        
        // Завершаем игру при окончании времени
        if (timeLeft <= 0) {
            clearInterval(timers.quiz);
            checkQuiz();
        }
    }, 1000);
}

function checkQuiz() {
    console.log('🔍 Проверка ответов викторины');
    
    // Останавливаем таймер
    if (timers.quiz) {
        clearInterval(timers.quiz);
        timers.quiz = null;
    }
    
    let score = 0;
    const results = [];
    
    CONFIG.quiz.questions.forEach((question, index) => {
        const userAnswer = gameState.userAnswers[index] || '';
        const isCorrect = userAnswer === question.answer.toLowerCase();
        
        if (isCorrect) score++;
        
        results.push({
            question: question.question,
            userAnswer: userAnswer,
            correctAnswer: question.answer,
            isCorrect: isCorrect
        });
    });
    
    gameState.quizScore = score;
    showQuizResults(score, results);
}

function showQuizResults(score, results) {
    console.log(`📊 Результат викторины: ${score}/${CONFIG.quiz.questions.length}`);
    
    // Обновляем счет
    const scoreElement = document.getElementById('quiz-score');
    if (scoreElement) {
        scoreElement.textContent = score;
    }
    
    // Показываем детали
    showQuizDetails(results);
    
    // Показываем контейнер результатов
    const resultContainer = document.getElementById('quiz-result');
    if (resultContainer) {
        resultContainer.style.display = 'block';
    }
}

function showQuizDetails(results) {
    const container = document.getElementById('quiz-details');
    if (!container) return;
    
    container.innerHTML = '<h4>Детали результатов:</h4>';
    
    results.forEach((result, index) => {
        const resultDiv = document.createElement('div');
        resultDiv.style.cssText = `
            padding: 10px;
            margin: 5px 0;
            border-radius: 8px;
            background: rgba(255,255,255,0.1);
            border-left: 4px solid ${result.isCorrect ? '#4CAF50' : '#f44336'};
            color: white;
        `;
        
        resultDiv.innerHTML = `
            <strong>${index + 1}. ${result.question}</strong><br>
            Твой ответ: ${result.userAnswer || '(нет ответа)'}<br>
            ${result.isCorrect ? '✅ Верно!' : `❌ Правильно: ${result.correctAnswer}`}
        `;
        
        container.appendChild(resultDiv);
    });
}

// ==================== ИГРА С КАРТОЧКАМИ ====================

function initializeMemoryGame() {
    console.log('🃏 Инициализация игры с карточками');
    
    const container = document.getElementById('memory-game');
    if (!container) return;
    
    // Очищаем контейнер
    container.innerHTML = '';
    
    // Сбрасываем состояние игры
    gameState.memoryScore = 0;
    gameState.selectedCards = [];
    gameState.movesCount = 0;
    
    // Создаем карточки
    const allCards = createCardPairs();
    shuffleArray(allCards);
    
    // Добавляем карточки в контейнер
    allCards.forEach((card, index) => {
        const cardElement = createCardElement(card, index);
        container.appendChild(cardElement);
    });
    
    // Скрываем результаты и обновляем статистику
    const resultContainer = document.getElementById('memory-result');
    if (resultContainer) {
        resultContainer.style.display = 'none';
    }
    updateMemoryStats();
}

function createCardPairs() {
    const allCards = [];
    
    CONFIG.memory.cards.forEach((card, index) => {
        // Карточка с изображением
        allCards.push({
            type: 'image',
            content: card.image,
            id: index,
            description: card.description
        });
        
        // Карточка с месяцем
        allCards.push({
            type: 'month',
            content: card.month,
            id: index,
            description: card.description
        });
    });
    
    return allCards;
}

function createCardElement(card, index) {
    const cardElement = document.createElement('div');
    cardElement.className = 'memory-card';
    cardElement.dataset.index = index;
    cardElement.dataset.id = card.id;
    cardElement.dataset.type = card.type;
    
    let backContent;
    if (card.type === 'image') {
        backContent = `
            <img src="${card.content}" alt="${card.description}" 
                 onerror="this.style.display='none'; this.parentNode.innerHTML='<div style=\\'font-size: 2em;\\'>📸</div><div style=\\'font-size: 0.7em; margin-top: 5px;\\'>${card.description}</div>';">
        `;
    } else {
        backContent = `<span>${card.content}</span>`;
    }
    
    cardElement.innerHTML = `
        <div class="card-inner">
            <div class="card-front">?</div>
            <div class="card-back">
                ${backContent}
                <div style="font-size: 0.7em; margin-top: 5px;">${card.description}</div>
            </div>
        </div>
    `;
    
    cardElement.addEventListener('click', () => handleCardClick(cardElement));
    return cardElement;
}

// Таймер игры с карточками
function startMemoryTimer() {
    let timeLeft = CONFIG.memory.time;
    const timerElement = document.getElementById('memory-timer');
    if (!timerElement) return;
    
    // Очищаем предыдущий таймер
    if (timers.memory) clearInterval(timers.memory);
    
    timers.memory = setInterval(() => {
        timeLeft--;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Меняем цвет при малом времени
        if (timeLeft <= 20) {
            timerElement.style.color = '#FF6B6B';
            timerElement.style.animation = 'pulse 0.5s infinite';
        }
        
        // Завершаем игру при окончании времени
        if (timeLeft <= 0) {
            clearInterval(timers.memory);
            endMemoryGame();
        }
    }, 1000);
}

function handleCardClick(card) {
    // Проверяем можно ли перевернуть карточку
    if (gameState.selectedCards.length >= 2 || card.classList.contains('flipped')) {
        return;
    }
    
    // Переворачиваем карточку
    card.classList.add('flipped');
    gameState.selectedCards.push(card);
    
    // Проверяем пару
    if (gameState.selectedCards.length === 2) {
        gameState.movesCount++;
        updateMemoryStats();
        setTimeout(checkCardMatch, 500);
    }
}

function checkCardMatch() {
    if (gameState.selectedCards.length !== 2) return;
    
    const [card1, card2] = gameState.selectedCards;
    const isMatch = card1.dataset.id === card2.dataset.id && 
                   card1.dataset.type !== card2.dataset.type;
    
    if (isMatch) {
        // Найдена пара
        gameState.memoryScore++;
        card1.style.visibility = 'hidden';
        card2.style.visibility = 'hidden';
        gameState.selectedCards = [];
        updateMemoryStats();
        
        // Проверяем завершение игры
        if (gameState.memoryScore === CONFIG.memory.cards.length) {
            endMemoryGame();
        }
    } else {
        // Не совпало - переворачиваем обратно
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            gameState.selectedCards = [];
        }, 1000);
    }
}

function updateMemoryStats() {
    const pairsElement = document.getElementById('pairs-found');
    const movesElement = document.getElementById('moves-count');
    
    if (pairsElement) pairsElement.textContent = gameState.memoryScore;
    if (movesElement) movesElement.textContent = gameState.movesCount;
}

function endMemoryGame() {
    console.log(`🎉 Игра завершена! Угадано пар: ${gameState.memoryScore}`);
    
    // Останавливаем таймер
    if (timers.memory) {
        clearInterval(timers.memory);
        timers.memory = null;
    }
    
    const scoreElement = document.getElementById('memory-score');
    const resultContainer = document.getElementById('memory-result');
    
    if (scoreElement) scoreElement.textContent = gameState.memoryScore;
    if (resultContainer) resultContainer.style.display = 'block';
}

// ==================== БАРАБАН УДАЧИ ====================

function initDrumGame() {
    // Загружаем сохраненную игру
    loadDrumGame();
    
    // Привязываем события
    document.getElementById('spin-btn').addEventListener('click', spinDrum);
    document.getElementById('clear-btn').addEventListener('click', clearDrumHistory);
    
    // Обновляем отображение
    updateDrumDisplay();
    updateDrumHistory();
}

function spinDrum() {
    const spinBtn = document.getElementById('spin-btn');
    spinBtn.disabled = true;

    // Анимация вращения
    animateDrumSpin();

    // Результат через 1.5 секунды
    setTimeout(() => {
        const result = generateDrumResult();
        processDrumResult(result);
        spinBtn.disabled = false;
    }, 1500);
}

function animateDrumSpin() {
    const slots = document.querySelectorAll('.slot');
    slots.forEach(slot => {
        slot.classList.add('spinning');
        slot.textContent = '🎰';
    });
}

function generateDrumResult() {
    drumGame.totalSpins++;
    drumGame.currentAttempts++;

    // Шанс джекпота 2%
    const isJackpot = Math.random() < 0.02;
    
    if (isJackpot) {
        return ['8️⃣', '8️⃣', '8️⃣', '8️⃣'];
    }

    // Обычный результат
    const result = [];
    for (let i = 0; i < 4; i++) {
        const symbol = drumGame.symbols[Math.floor(Math.random() * drumGame.symbols.length)];
        result.push(symbol);
    }
    return result;
}

function processDrumResult(result) {
    const isJackpot = result.every(symbol => symbol === '8️⃣');
    const slots = document.querySelectorAll('.slot');

    // Показываем результат
    slots.forEach((slot, index) => {
        slot.classList.remove('spinning');
        slot.textContent = result[index];
        
        if (isJackpot) {
            slot.classList.add('jackpot');
        }
    });

    // Обработка джекпота
    if (isJackpot) {
        drumGame.jackpotCount++;
        drumGame.attemptsToJackpot = drumGame.currentAttempts;
        drumGame.currentAttempts = 0;
        showJackpotAnimation();
    }

    // Сохраняем в историю
    saveToDrumHistory(result, isJackpot);

    // Проверяем ачивки
    checkDrumAchievements();

    // Обновляем отображение
    updateDrumDisplay();
    showDrumResultMessage(result, isJackpot);
    
    // Сохраняем игру
    saveDrumGame();
}

function showJackpotAnimation() {
    createConfetti();
    
    // Вибрация (если поддерживается)
    if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
    }
}

function createConfetti() {
    const container = document.getElementById('confetti-container');
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = (Math.random() * 10 + 5) + 'px';
        confetti.style.height = (Math.random() * 10 + 5) + 'px';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        container.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 5000);
    }
}

function showDrumResultMessage(result, isJackpot) {
    const prizeMessage = document.getElementById('prize-message');
    const resultCombination = document.getElementById('result-combination');
    
    if (isJackpot) {
        prizeMessage.textContent = '🎉 ДЖЕКПОТ! СУПЕРПРИЗ! 🎉';
        prizeMessage.style.color = '#FFD700';
        resultCombination.textContent = `Комбинация: ${result.join(' ')}`;
    } else {
        const symbolCounts = countDrumSymbols(result);
        const maxCount = Math.max(...Object.values(symbolCounts));
        
        if (maxCount === 4) {
            prizeMessage.textContent = '✨ БОЛЬШОЙ ВЫИГРЫШ!';
            prizeMessage.style.color = '#4CAF50';
        } else if (maxCount === 3) {
            prizeMessage.textContent = '👍 ОТЛИЧНЫЙ РЕЗУЛЬТАТ!';
            prizeMessage.style.color = '#2196F3';
        } else if (maxCount === 2) {
            prizeMessage.textContent = '😊 НЕПЛОХО!';
            prizeMessage.style.color = '#FF9800';
        } else {
            prizeMessage.textContent = '🎯 ПОПРОБУЙ ЕЩЁ РАЗ!';
            prizeMessage.style.color = '#9E9E9E';
        }
        
        resultCombination.textContent = `Комбинация: ${result.join(' ')}`;
    }
}

function countDrumSymbols(result) {
    const counts = {};
    result.forEach(symbol => {
        counts[symbol] = (counts[symbol] || 0) + 1;
    });
    return counts;
}

function saveToDrumHistory(result, isJackpot) {
    const historyItem = {
        result: [...result],
        isJackpot: isJackpot,
        timestamp: new Date().toLocaleTimeString(),
        spinNumber: drumGame.totalSpins
    };
    
    drumGame.history.unshift(historyItem);
    
    // Ограничиваем историю 50 записями
    if (drumGame.history.length > 50) {
        drumGame.history.pop();
    }
    
    updateDrumHistory();
}

function updateDrumHistory() {
    const historyList = document.getElementById('history-list');
    
    if (drumGame.history.length === 0) {
        historyList.innerHTML = '<div class="history-empty">Здесь появится история ваших вращений</div>';
        return;
    }
    
    historyList.innerHTML = drumGame.history.map(item => `
        <div class="history-item ${item.isJackpot ? 'jackpot' : ''}">
            <div class="history-combination">${item.result.join(' ')}</div>
            <div class="history-result">
                ${item.isJackpot ? '🏆 ДЖЕКПОТ' : `Крутка #${item.spinNumber}`}
                <div style="font-size: 0.8em; opacity: 0.6;">${item.timestamp}</div>
            </div>
        </div>
    `).join('');
}

function checkDrumAchievements() {
    // Первая крутка
    if (!drumGame.achievements.firstSpin && drumGame.totalSpins >= 1) {
        drumGame.achievements.firstSpin = true;
        document.getElementById('ach-first-spin').classList.add('unlocked');
    }
    
    // 10 круток
    if (!drumGame.achievements.tenSpins && drumGame.totalSpins >= 10) {
        drumGame.achievements.tenSpins = true;
        document.getElementById('ach-10-spins').classList.add('unlocked');
    }
    
    // Первый джекпот
    if (!drumGame.achievements.firstJackpot && drumGame.jackpotCount >= 1) {
        drumGame.achievements.firstJackpot = true;
        document.getElementById('ach-first-jackpot').classList.add('unlocked');
    }
}

function updateDrumDisplay() {
    document.getElementById('total-spins').textContent = drumGame.totalSpins;
    document.getElementById('jackpot-count').textContent = drumGame.jackpotCount;
    document.getElementById('attempts-to-jackpot').textContent = drumGame.attemptsToJackpot || '-';
}

function clearDrumHistory() {
    if (confirm('Очистить историю игры?')) {
        drumGame.history = [];
        updateDrumHistory();
        saveDrumGame();
    }
}

// ==================== ФИНАЛЬНЫЙ СЛАЙД ====================

function showFinalResults() {
    console.log('🏆 Показ финальных результатов');
    
    // Обновляем статистику
    updateFinalStats();
    
    // Показываем общий счет
    showTotalScore();
}

function updateFinalStats() {
    const quizElement = document.getElementById('final-quiz');
    const memoryElement = document.getElementById('final-memory');
    const jackpotElement = document.getElementById('final-jackpot');
    
    if (quizElement) quizElement.textContent = gameState.quizScore;
    if (memoryElement) memoryElement.textContent = gameState.memoryScore;
    if (jackpotElement) jackpotElement.textContent = drumGame.jackpotCount;
}

function showTotalScore() {
    const totalScore = gameState.quizScore + gameState.memoryScore + (drumGame.jackpotCount * 10);
    const totalElement = document.getElementById('total-score');
    
    if (totalElement) {
        totalElement.textContent = totalScore;
    }
    
    console.log(`📈 Общий счет: ${totalScore}`);
}

function shareResults() {
    const totalScore = gameState.quizScore + gameState.memoryScore + (drumGame.jackpotCount * 10);
    const text = `🎉 Я набрал ${totalScore} баллов в игре "Окончание 1 четверти 8А 2025"! 🏆\n\n` +
                `Викторина: ${gameState.quizScore}/5\n` +
                `Карточки: ${gameState.memoryScore}/4\n` +
                `Джекпоты: ${drumGame.jackpotCount}\n\n` +
                `Попробуй и ты!`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Мой результат',
            text: text
        });
    } else {
        alert(text + '\n\nСкопируй и поделись с друзьями!');
    }
}

// ==================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ====================

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function restartGame() {
    console.log('🔄 Перезапуск игры');
    
    // Останавливаем все таймеры
    stopAllTimers();
    
    // Сбрасываем состояние
    gameState = {
        currentSlide: 1,
        userAnswers: [],
        memoryScore: 0,
        selectedCards: [],
        quizScore: 0,
        movesCount: 0
    };
    
    // Возвращаемся к первому слайду
    showSlide(1);
}

// ==================== СОХРАНЕНИЕ ИГРЫ ====================

function saveGame() {
    const gameData = {
        gameState: gameState,
        drumGame: drumGame
    };
    localStorage.setItem('classGame', JSON.stringify(gameData));
}

function loadGame() {
    const saved = localStorage.getItem('classGame');
    if (saved) {
        const gameData = JSON.parse(saved);
        Object.assign(gameState, gameData.gameState);
        Object.assign(drumGame, gameData.drumGame);
        
        // Разблокируем ачивки барабана
        if (drumGame.achievements.firstSpin) {
            document.getElementById('ach-first-spin').classList.add('unlocked');
        }
        if (drumGame.achievements.tenSpins) {
            document.getElementById('ach-10-spins').classList.add('unlocked');
        }
        if (drumGame.achievements.firstJackpot) {
            document.getElementById('ach-first-jackpot').classList.add('unlocked');
        }
    }
}

function saveDrumGame() {
    saveGame(); // Используем общую функцию сохранения
}

function loadDrumGame() {
    loadGame(); // Используем общую функцию загрузки
}

// Автосохранение
setInterval(saveGame, 10000);

// ==================== ИНИЦИАЛИЗАЦИЯ ====================

// Делаем функции глобальными для HTML
window.showSlide = showSlide;
window.handleAnswerInput = handleAnswerInput;
window.checkQuiz = checkQuiz;
window.handleCardClick = handleCardClick;
window.restartGame = restartGame;
window.shareResults = shareResults;
window.spinDrum = spinDrum;

// Запускаем игру когда страница загружена
document.addEventListener('DOMContentLoaded', initializeGame);

console.log('🎮 Скрипт игры загружен и готов к работе!');