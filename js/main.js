// ===== Theme Toggle =====
const themeToggle = document.getElementById('themeToggle');

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', newTheme);
    
    const icon = themeToggle.querySelector('.theme-toggle__icon');
    icon.textContent = newTheme === 'dark' ? '🌙' : '☀️';
    
    localStorage.setItem('theme', newTheme);
}

const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    document.body.setAttribute('data-theme', savedTheme);
    const icon = themeToggle.querySelector('.theme-toggle__icon');
    icon.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
}

if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
}

// ===== Burger Menu =====
const burgerBtn = document.getElementById('burgerBtn');
const navList = document.querySelector('.nav__list');

if (burgerBtn && navList) {
    function setMenuOpen(open) {
        navList.classList.toggle('active', open);
        burgerBtn.classList.toggle('active', open);
        burgerBtn.setAttribute('aria-expanded', String(open));
    }

    burgerBtn.addEventListener('click', () => {
        setMenuOpen(!navList.classList.contains('active'));
    });

    navList.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', () => setMenuOpen(false));
    });
}

// ===== Slider =====
const track = document.getElementById('sliderTrack');
const slides = document.querySelectorAll('.slider__slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dotsContainer = document.getElementById('sliderDots');

// Преобразуем NodeList в массив (ВАЖНО!)
const slidesArray = Array.from(slides);

let currentIndex = 0;

// ===== Filter Functionality =====
const filterBtns = document.querySelectorAll('.filter__btn');

// Функция фильтрации (категория берётся из data-category слайда)
function filterCocktails(filter) {
    slidesArray.forEach(slide => {
        const category = slide.dataset.category;

        if (filter === 'all' || category === filter) {
            slide.style.display = '';      // показываем
        } else {
            slide.style.display = 'none';   // скрываем
        }
    });
    
    // Находим ПЕРВЫЙ видимый слайд
    const firstVisibleIndex = slidesArray.findIndex(slide => slide.style.display !== 'none');
    
    // Устанавливаем currentIndex на первый видимый слайд
    currentIndex = firstVisibleIndex >= 0 ? firstVisibleIndex : 0;
    
    // Сбрасываем transform на 0%
    if (track) {
        track.style.transform = 'translateX(0%)';
    }
    
    // Обновляем точки
    updateDotsAfterFilter();
}

// Обновление точек после фильтрации
function updateDotsAfterFilter() {
    if (!dotsContainer) return;
    
    const visibleSlides = slidesArray.filter(slide => slide.style.display !== 'none');
    const visibleCount = visibleSlides.length;
    
    dotsContainer.innerHTML = '';
    for (let i = 0; i < visibleCount; i++) {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
            const realIndex = slidesArray.findIndex(slide => slide === visibleSlides[i]);
            goToSlide(realIndex);
        });
        dotsContainer.appendChild(dot);
    }
}

// Вешаем обработчики на кнопки фильтра
if (filterBtns.length) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            filterCocktails(btn.dataset.filter);
        });
    });
}

// Функция создания точек
function createDots() {
    if (!dotsContainer) return;
    
    const visibleSlides = slidesArray.filter(slide => slide.style.display !== 'none');
    const visibleCount = visibleSlides.length;
    
    dotsContainer.innerHTML = '';
    for (let i = 0; i < visibleCount; i++) {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (i === currentIndex) dot.classList.add('active');
        dot.addEventListener('click', () => {
            const realIndex = slidesArray.findIndex(slide => slide === visibleSlides[i]);
            goToSlide(realIndex);
        });
        dotsContainer.appendChild(dot);
    }
}

// Обновление активной точки
function updateDots() {
    const visibleSlides = slidesArray.filter(slide => slide.style.display !== 'none');
    const visibleIndex = visibleSlides.findIndex(slide => slide === slidesArray[currentIndex]);
    
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === visibleIndex);
    });
}
// Переход к слайду
function goToSlide(index) {
    // Защита от некорректного индекса
    if (index < 0) index = 0;
    if (index >= slidesArray.length) index = slidesArray.length - 1;
    
    // Дополнительная проверка: если слайд скрыт, ищем ближайший видимый
    if (slidesArray[index].style.display === 'none') {
        // Ищем следующий видимый
        for (let i = 0; i < slidesArray.length; i++) {
            if (slidesArray[i].style.display !== 'none') {
                index = i;
                break;
            }
        }
    }
    
    currentIndex = index;
    
    // Вычисляем процент сдвига (только для видимых слайдов?)
    // ВАЖНО: transform всегда считается от полной ширины, но нам нужен сдвиг по порядку
    const visibleIndices = [];
    slidesArray.forEach((slide, i) => {
        if (slide.style.display !== 'none') {
            visibleIndices.push(i);
        }
    });
    
    // Находим позицию текущего слайда среди видимых
    const positionInVisible = visibleIndices.findIndex(i => i === currentIndex);
    
    // Сдвигаем на процент относительно видимых слайдов
    if (track && visibleIndices.length > 0) {
        const percent = -(positionInVisible * 100);
        track.style.transform = `translateX(${percent}%)`;
    }
    
    updateDots();
}
// Следующий слайд
function nextSlide() {
    // Находим следующий видимый слайд
    let nextIndex = currentIndex + 1;
    while (nextIndex < slidesArray.length && slidesArray[nextIndex].style.display === 'none') {
        nextIndex++;
    }
    
    // Если дошли до конца, идем в начало
    if (nextIndex >= slidesArray.length) {
        for (let i = 0; i < slidesArray.length; i++) {
            if (slidesArray[i].style.display !== 'none') {
                nextIndex = i;
                break;
            }
        }
    }
    
    // Если нашли валидный индекс, переходим
    if (nextIndex !== currentIndex) {
        goToSlide(nextIndex);
    }
}

// Предыдущий слайд
function prevSlide() {
    // Находим предыдущий видимый слайд
    let prevIndex = currentIndex - 1;
    while (prevIndex >= 0 && slidesArray[prevIndex].style.display === 'none') {
        prevIndex--;
    }
    
    // Если дошли до начала, идем в конец
    if (prevIndex < 0) {
        for (let i = slidesArray.length - 1; i >= 0; i--) {
            if (slidesArray[i].style.display !== 'none') {
                prevIndex = i;
                break;
            }
        }
    }
    
    // Если нашли валидный индекс, переходим
    if (prevIndex !== currentIndex) {
        goToSlide(prevIndex);
    }
}

// ===== Touch Swipe для мобильных устройств =====
let touchStartX = 0;
let touchEndX = 0;
let touchStartY = 0;
let touchEndY = 0;

function handleTouchStart(e) {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
}

function handleTouchEnd(e) {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
}

function handleSwipe() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
        if (deltaX > 0) {
            prevSlide();
        } else {
            nextSlide();
        }
    }
}

// Слайдер есть только на странице «Заказать»
if (slidesArray.length) {
    // Автопрокрутка
    let autoInterval = setInterval(nextSlide, 8000);

    // Останавливаем автопрокрутку при наведении
    const sliderContainer = document.querySelector('.slider');
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', () => {
            clearInterval(autoInterval);
        });
        sliderContainer.addEventListener('mouseleave', () => {
            autoInterval = setInterval(nextSlide, 8000);
        });

        // Добавляем свайп для мобилок
        sliderContainer.addEventListener('touchstart', handleTouchStart, false);
        sliderContainer.addEventListener('touchend', handleTouchEnd, false);
    }

    // Кнопки
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', prevSlide);
        nextBtn.addEventListener('click', nextSlide);
    }

    // Запускаем создание точек
    createDots();
}

// ===== Order Form =====
const orderForm = document.getElementById('orderForm');
const formSuccess = document.getElementById('formSuccess');
const userNameInput = document.getElementById('userName');
const userPhoneInput = document.getElementById('userPhone');

// Удаляем запрещённые символы, сохраняя позицию курсора
function filterInput(input, forbidden) {
    if (!input) return;

    input.addEventListener('input', () => {
        const caret = input.selectionStart ?? input.value.length;
        const beforeCaret = input.value.slice(0, caret).replace(forbidden, '');
        input.value = input.value.replace(forbidden, '');
        input.setSelectionRange(beforeCaret.length, beforeCaret.length);
    });
}

// Имя: без цифр; телефон: только цифры
filterInput(userNameInput, /\d/g);
filterInput(userPhoneInput, /\D/g);

let messageTimeout;

function showFormMessage(text, isError = false) {
    if (!formSuccess) return;

    clearTimeout(messageTimeout);
    formSuccess.textContent = text;
    formSuccess.classList.toggle('order-form__success--error', isError);
    formSuccess.style.display = 'block';
}

if (orderForm) {
    orderForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const userName = userNameInput?.value.trim();
        const userPhone = userPhoneInput?.value.trim();

        if (!userName) {
            showFormMessage('Введите имя', true);
            return;
        }
        if (/\d/.test(userName)) {
            showFormMessage('Имя не должно содержать цифры', true);
            return;
        }
        if (!userPhone || !/^\d{10,}$/.test(userPhone)) {
            showFormMessage('Введите корректный номер телефона (только цифры)', true);
            return;
        }

        showFormMessage('✅ Спасибо! Мы свяжемся с тобой.');
        orderForm.reset();
        messageTimeout = setTimeout(() => {
            formSuccess.style.display = 'none';
        }, 3000);
        
        console.log('Заявка:', { name: userName, phone: userPhone });
    });
}

// ===== Задержка анимации для карточек статистики =====
document.querySelectorAll('.stats__item').forEach((item, i) => {
    item.style.setProperty('--i', i);
});