import iconServices1 from '../assets/iconServices 1.webp';
import iconServices2 from '../assets/iconServices 2.webp';
import iconServices3 from '../assets/iconServices 3.webp';
import iconServices4 from '../assets/iconServices 4.webp';
import solution1 from '../assets/Solutions 1.webp';
import solution3 from '../assets/Solutions 3.webp';
import solution4 from '../assets/Solutions 4.webp';
import solution5 from '../assets/Solutions 5.webp';
import solution6 from '../assets/Solutions 6.webp';
import solution7 from '../assets/Solutions 7.webp';
import solution8 from '../assets/Solutions 8.webp';
import solution9 from '../assets/Solutions 9.webp';

(() => {
    'use strict';

    const serviceIcons = [iconServices1, iconServices2, iconServices1, iconServices3, iconServices4];
    const sharedGoals = [
        'Автоматизировать рабочие процессы',
        'Повысить прозрачность и контроль',
        'Увеличить производительность',
        'Упростить взаимодействие между отделами'
    ];

    const services = [
        ['Продажа лицензий<br>ELMA365', 'Автоматизируйте процессы бизнеса и улучшайте эффективность с ELMA365', 'Вы сможете:', sharedGoals, '10 000'],
        ['Проектирование<br>бизнес-процессов', 'Оптимизируйте работу компании с налаженными бизнес-процессами', 'Это поможет:', ['Увеличить эффективность работы', 'Снизить издержки', sharedGoals[1], 'Улучшить взаимодействие между отделами'], '3 000'],
        ['Внедрение<br>и развёртывание ELMA365', 'Превратите вашу компанию в центр цифрового управления легко', 'Вы получите:', ['Профессиональную установку и настройку платформы', 'Анализ потребностей и целей', 'Настройка платформы под ваши потребности', 'Обучение пользователей', 'Техническая поддержка'], '3 000'],
        ['Автоматизация<br>бизнес-процессов', 'Освободите ресурсы для действительно важных задач и целей', 'Вы сможете:', sharedGoals, '3 000'],
        ['Интеграции', 'Объедините ваши системы и получите единый поток данных', 'Интеграция ELMA365 c:', ['CRM', 'Телефония', '1С', 'Электронная почта'], '3 000']
    ];

    document.getElementById('s1').innerHTML = services.map(([title, description, listHeading, items, price], index) => `
        <article>
            <img class="service-icon" src="${serviceIcons[index]}" alt="" width="140" height="140" loading="lazy" decoding="async">
            <h3>${title}</h3>
            <p>${description}</p>
            <div class="in">
                <b>${listHeading}</b>
                <ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>
                <p class="price">от ${price} <span class="currency">₽</span></p>
                <button class="btn service-cta" data-request="Service: ${title}">Начать работать</button>
            </div>
        </article>
    `).join('');

    const solutions = [
        ['Единый центр управления сделками', 'Полный контроль над сделкой — от первого контакта, до отгрузки и документооборота', solution1],
        ['Аттестации', 'Комплексный инструмент для автоматизации проверки знаний и развития персонала', solution9],
        ['Монитор процессов', 'Полная видимость процессов: Единый интерфейс для просмотра всех системных процессов с детальной информацией по каждому', solution3],
        ['Управление тендерами', 'Система управления тендерами автоматизирует процессы, повышая прозрачность и исключая ошибки, связанные с просрочкой, неформальным согласованием и отсутствием оповещения', solution4],
        ['Решение по управлению отгрузками', 'Единый центр управления всеми отгрузками товаров клиенту со статусами этапов', solution5],
        ['CRM', 'Расширяет стандартное решение «CRM», предоставляет упрощённый интерфейс', solution6],
        ['Управление заявками', 'Система централизованной обработки заявок обеспечивает единый доступ к информации и оптимизирует процесс обработки, снижая затраты времени и ресурсов', solution7],
        ['Кадровый CRM', 'Решение по кадровому CRM включает в себя весь жизненный цикл сотрудника компании от заявки на подбор до увольнения', solution8],
        ['Реестр задач', 'Полный обзор задач: просмотр всех задач в системе, независимо от прав доступа', solution9]
    ];

    document.getElementById('s2').innerHTML = solutions.map(([title, description, image], index) => `
        <article>
            <div class="ph"><img src="${image}" alt="${title}" width="502" height="352" loading="lazy" decoding="async"></div>
            <h3>${title}</h3>
            <p>${description}</p>
            <button class="btn" type="button" data-solution="${index}" aria-haspopup="dialog">Подробнее</button>
        </article>
    `).join('');
})();
