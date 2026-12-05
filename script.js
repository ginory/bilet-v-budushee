// ПЕЧАТЬ ФРАЗЫ «БУКВА ЗА БУКВОЙ» ПРИ ПОЯВЛЕНИИ БЛОКА В ЗОНЕ ВИДИМОСТИ
document.addEventListener("DOMContentLoaded", () => {
  const quoteEl = document.getElementById("eetkTypewriter");
  if (!quoteEl) return;

  const speed = Number(quoteEl.dataset.speed) || 45;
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

  function startTyping() {
    if (isAnimated) return;
    isAnimated = true;
    let index = 0;

    const timer = setInterval(() => {
      if (index < chars.length) {
        chars[index].classList.add("typewriter-char--visible");
        index += 1;
      } else {
        clearInterval(timer);
      }
    }, speed);
  }

  // Запускаем печать только один раз, когда цитата войдёт в область просмотра минимум на 35%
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
  const triggers = document.querySelectorAll(".workshop-group__trigger");

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const group = trigger.closest(".workshop-group");
      if (!group) return;

      const isOpen = group.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(isOpen));
    });
  });
});

// ПЛАВНОЕ ПОЯВЛЕНИЕ СЕКЦИЙ
document.addEventListener("DOMContentLoaded", () => {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;
  // IntersectionObserver отслеживает попадание элементов в область видимости без нагрузки на событие scroll
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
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
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signupForm");
  const status = document.getElementById("signupStatus");
  const contactInput = document.getElementById("parentContact");
  if (!form || !status || !contactInput) return;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex =
    /^(\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/;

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

  // { passive: true } подсказывает браузеру, что обработчик не блокирует прокрутку страницы
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add("is-visible");
      } else {
        scrollTopBtn.classList.remove("is-visible");
      }
    },
    { passive: true },
  );

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
});
