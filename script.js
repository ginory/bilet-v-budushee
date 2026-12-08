// ПЕЧАТЬ ФРАЗЫ «БУКВА ЗА БУКВОЙ» ПРИ ПОЯВЛЕНИИ БЛОКА В ЗОНЕ ВИДИМОСТИ
document.addEventListener("DOMContentLoaded", () => {
  const quoteEl = document.getElementById("eetkTypewriter");
  if (!quoteEl) return;

  const speed = Number(quoteEl.dataset.speed) || 45; 
	// Считываем скорость печати из HTML-атрибута data-speed="30". Number(...) превращает текст "30" в число 30 (миллисекунд). Если бы атрибута не было, взялось бы запасное число 45.

  let isAnimated = false;

  // Разбиваем текст и вложенные элементы (например, зелёные акценты) на отдельные span-символы, сохраняя их классы
  function prepareCharacters(container) {
    const chars = [];
    const nodes = Array.from(container.childNodes);
    container.innerHTML = "";

    nodes.forEach((node) => {
      // Обрабатываем как обычный текст, так и вложенные теги (<span class="section-eetk__accent">)
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || "";
        for (const symbol of text) {
          const span = document.createElement("span");
          span.className = "typewriter-char";
          span.textContent = symbol;
          container.appendChild(span);
          chars.push(span);
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const text = node.textContent || "";
        for (const symbol of text) {
          const span = document.createElement("span");
          span.className = `${node.className} typewriter-char`.trim();
          span.textContent = symbol;
          container.appendChild(span);
          chars.push(span);
        }
      }
    });

    return chars;
  }

  const chars = prepareCharacters(quoteEl);

   function startTyping() { //Ставит флажок isAnimated = true, чтобы печать не запустилась второй раз
    if (isAnimated) return;
    isAnimated = true;
    let index = 0;
 
	// Запускает таймер setInterval(..., speed), который срабатывает каждые 30 миллисекунд: берет следующую букву из списка chars[index], добавляет ей класс typewriter-char--visible (буква проявляется на экране) и увеличивает счетчик index += 1. Когда буквы заканчиваются, таймер выключается командой clearInterval(timer).
    const timer = setInterval(() => {
      if (index < chars.length) {
        chars[index].classList.add("typewriter-char--visible");
        index += 1;
      } else {
        clearInterval(timer);
      }
    }, speed);
  }

  // Запускаем печать только один раз, когда цитата войдёт в область просмотра минимум на 35%, вызовет startTyping() и сразу отключит датчик (observer.disconnect()), чтобы он больше не тратил память».
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startTyping();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.35 },
    );
    observer.observe(quoteEl);
  } else {
    startTyping();
  }
});


// ПЕРЕКЛЮЧЕНИЕ РАСКРЫВАЮЩИХСЯ СПИСКОВ МАСТЕРСКИХ ПО НАПРАВЛЕНИЯМ
document.addEventListener("DOMContentLoaded", () => {
   const triggers = document.querySelectorAll(".workshop-group__trigger");// Находим на странице сразу все 3 кнопки заголовков групп («Сервис...», «IT...», «Управление...»).

   // Проходим циклом по каждой из трех кнопок и вешаем на неё прослушку клика: trigger.addEventListener("click", () => { ... }).
  triggers.forEach((trigger) => { 
    trigger.addEventListener("click", () => { 
	// Когда пользователь нажал на кнопку, метод .closest(...) ищет её ближайшего «родителя» — всю коробку этого направления (.workshop-group).
      const group = trigger.closest(".workshop-group");
      if (!group) return;

      // Метод .toggle("is-open") работает как выключатель света: если у блока не было класса is-open, он его добавляет (список плавно открывается) и записывает в переменную isOpen значение true. Если класс уже был — удаляет его (список закрывается) и возвращает false.
      const isOpen = group.classList.toggle("is-open"); 

	// Обновляем атрибут доступности для программ чтения с экрана, чтобы они знали, открыт список или закрыт.
      trigger.setAttribute("aria-expanded", String(isOpen));
    });
  });
});

// ПЛАВНОЕ ПОЯВЛЕНИЕ СЕКЦИЙ
document.addEventListener("DOMContentLoaded", () => { 
	// Собираем все секции, которым мы в HTML дали класс reveal.
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  // Создаем еще один «датчик видимости» с двумя настройками: threshold: 0.12 — срабатывает, когда секция появилась на экране хотя бы на 12%. rootMargin: "0px 0px -40px 0px" — сдвигает невидимую границу срабатывания на 40px выше нижнего края экрана (чтобы анимация начиналась не у самой кромки, а чуть ближе к центру и была хорошо видна).
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        // Когда секция попадает в экран (entry.isIntersecting), ей добавляется класс is-visible (entry.target.classList.add("is-visible")), и в CSS срабатывает плавный выезд снизу вверх.
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          // // Отключаем слежение после первого показа, чтобы анимация не срабатывала повторно
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12, //Срабатывает, когда видно минимум 12% высоты секции
      rootMargin: "0px 0px -40px 0px", // Смещает нижнюю границу срабатывания на 40px вверх
    },
  );

  revealElements.forEach((el) => revealObserver.observe(el));
});


// ВАЛИДАЦИЯ И ОТПРАВКА ФОРМЫ ЗАПИСИ
// Находим элементы: саму форму (signupForm), пустой абзац для сообщения (signupStatus) и поле контакта родителя (parentContact).
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signupForm");
  const status = document.getElementById("signupStatus");
  const contactInput = document.getElementById("parentContact");
  if (!form || !status || !contactInput) return;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex =
    /^(\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/;

  // Функция validateContactField():
	// Запускается каждый раз, когда пользователь печатает что-то в поле контакта (contactInput.addEventListener("input", validateContactField)).
	// Если поле пустое (if (!value)), очищаем нашу кастомную ошибку (setCustomValidity("")), чтобы сработала стандартная проверка HTML на пустое поле (required).
	// Проверяем: const isValid = emailRegex.test(value) || phoneRegex.test(value); (подходит ИЛИ под email, ИЛИ под телефон).
	// Если не подходит (!isValid), вызываем встроенный метод браузера contactInput.setCustomValidity("Введите корректный email..."). Как только в setCustomValidity передан любой текст, браузер начинает считать поле ошибочным. Если всё верно — передаем пустую строку "", и поле снова считается правильным.
  function validateContactField() {
    const value = contactInput.value.trim();
    if (!value) {
      contactInput.setCustomValidity(""); // Сбрасываем ошибку для пустого поля (сработает стандартный required)
      contactInput.classList.remove("is-invalid");
      return;
    }

    const isValid = emailRegex.test(value) || phoneRegex.test(value);
    if (!isValid) {
      // Передача непустой строки в setCustomValidity переводит поле в состояние :invalid с нашим текстом ошибки
      contactInput.setCustomValidity(
        "Введите корректный email (name@mail.ru) или телефон (+7 999 123-45-67)",
      );
      contactInput.classList.add("is-invalid");
    } else {
      contactInput.setCustomValidity("");
      contactInput.classList.remove("is-invalid");
    }
  }

  contactInput.addEventListener("input", validateContactField);

  // Обработка нажатия на кнопку «Записаться» (form.addEventListener("submit", ...)):
	// event.preventDefault(); — очень важная строчка! По умолчанию при отправке формы браузер перезагружает всю страницу. Эта команда отменяет перезагрузку, чтобы мы обработали заявку красиво на месте.
	// if (!form.checkValidity()) { form.reportValidity(); return; } — проверяем всю форму целиком (все поля, галочку согласия и наш контакт). Если где-то ошибка, reportValidity() показывает пользователю всплывающую подсказку, а return останавливает отправку.
	// Если ошибок нет: записываем в зеленый абзац status.textContent = "Заявка отправлена!..." и очищаем все поля формы командой form.reset().
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    validateContactField();

    // checkValidity проверяет все HTML-ограничения и кастомные сообщения setCustomValidity
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    status.textContent =
      "Заявка отправлена! Мы свяжемся с вами для подтверждения записи.";
    form.reset();
    contactInput.classList.remove("is-invalid");
  });
});


// КНОПКА «НАВЕРХ»
document.addEventListener("DOMContentLoaded", () => {
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  if (!scrollTopBtn) return;

  // Слушаем прокрутку окна браузера. Настройка { passive: true } говорит браузеру: «Этот скрипт ничего не тормозит и не отменяет скролл, крути страницу максимально плавно» (это важно для телефонов).
  window.addEventListener(
    "scroll",
    () => {

	// if (window.scrollY > 400) — проверяем, сколько пикселей пользователь пролистал вниз. Если больше 400px — добавляем кнопке класс is-visible (она плавно выезжает и становится видимой). Если меньше 400px (вернулись наверх) — убираем класс, и кнопка прячется.
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add("is-visible");
      } else {
        scrollTopBtn.classList.remove("is-visible");
      }
    },
    { passive: true },
  );

  // При клике по кнопке вызываем window.scrollTo({ top: 0, behavior: "smooth" }) — даем браузеру команду плавно (smooth) прокрутить страницу в самый верх (top: 0).
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
});
