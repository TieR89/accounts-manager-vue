# Accounts Manager Vue

Приложение на Vue 3 для управления учетными записями: добавление/удаление, валидация, парсинг меток в чипсы, persist в localStorage.

## Функции
- **Поля**: Метка (строка с ';', preview чипсы), Тип (LDAP/Локальная — пароль hide/show), Логин/Пароль (toggle глаз).
- **Валидация**: Обязательные поля (blur/change), красная обводка + ошибки под полем, баннер.
- **Хранение**: Pinia с persistedstate (localStorage, survive reload).
- **UI**: Tailwind 4.1, Heroicons.

## Установка & Запуск
1. `git clone https://github.com/TieR89/accounts-manager-vue.git`
2. `cd accounts-manager-vue`
3. `npm install`
4. `npm run dev` (localhost:5173)
5. `npm run lint && npm run format` — для чистоты кода.
6. `npm run type-check` — TS check.

## Деплой на GitHub Pages
- `npm run deploy` (build + push dist/ в gh-pages branch).
- Сайт: https://tier89.github.io/accounts-manager-vue.

## Стек
- **Frontend**: Vue 3.5+ (Composition API), TypeScript 5.8+.
- **State**: Pinia 3+ с persistedstate 4+.
- **UI**: Tailwind CSS 4.1+ (@tailwindcss/vite), Heroicons 2+.
- **Build**: Vite 7+, vue-tsc.
- **Tools**: ESLint 9+, Prettier 3+.

## Структура
- `src/stores/accounts.ts`: State, actions, валидация, seed.
- `src/components/AccountsForm.vue`: Форма с v-model, debounce, чипсы.
- `src/App.vue`: Layout с + кнопкой.

## Тестирование
- Запусти dev — seed добавит тестовую запись (логин: user@example.com, метка: test;demo → чипсы).
- Добавь новую (+), проверь парсинг/ошибки/удаление.
- Reload — данные сохранены.

Лицензия: MIT. Автор: [TieR89].