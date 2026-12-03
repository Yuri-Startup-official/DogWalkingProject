# DogWalkingProject

Единый репозиторий проекта (frontend/ + backend/). Старые репозитории не используем.

---

## Старт работы (1 раз)

```bash
git clone <ссылка-на-ваш-репозиторий>
cd DogWalkingProject
### Порядок первого запуска проекта (обязательно в этом порядке)

### Порядок первого запуска проекта (обязательно в этом порядке)

**1. Установить необходимое:**
* **.NET SDK (8.0+)** — проверить командой `dotnet --version`; если нет — скачать с [dotnet.microsoft.com](https://microsoft.com) или поставить через `winget install Microsoft.DotNet.SDK.8`
* **PostgreSQL + pgAdmin**

**2. Создать/пересоздать БД в pgAdmin:**
```sql
-- Удалить dog_walking_db, затем создать заново.
-- Это критично: убирает рассинхронизацию миграций.
```

**3. Настроить пароль (опционально):**
В папке `backend` создать `appsettings.Development.json` и прописать туда строку подключения со своим паролем. Не хранить пароли в `appsettings.json` и не коммитить `.Development.json`.

**4. Установить/восстановить пакеты (NuGet):**
```bash
cd backend
dotnet restore
```
*Успех — сообщение `Restore completed` для всех проектов. NuGet встроен в `dotnet`, отдельно его ставить не нужно. Если `restore` падает с ошибкой — удалить папки `bin` и `obj` и повторить.*

**5. Применить миграции:**
```bash
dotnet ef database update
```
*Ожидать `Done.`. Сообщения про `Acquiring an exclusive lock` — норма, если в конце `Done.`.*

**6. Запустить проект:**
```bash
dotnet run
```

**7. Проверить Swagger:**
Открыть в браузере: `https://localhost:7281/swagger` (резервный адрес без SSL: `http://localhost:5080/swagger`). Точный порт смотреть в консоли после запуска — строка `Now listening on: https://localhost:<порт>`.
В Swagger нажать **Try it out** на любом `GET` без замка, затем **Execute**. Успех — ответ `200 OK` (даже если в ответе пустой массив `[]`).

### Быстрая проверка (End-to-End)
В Swagger вызовите `POST /api/auth/register` с тестовыми данными:
```json
{
  "email": "test@example.com",
  "password": "StrongPassword123!",
  "firstName": "Ivan",
  "lastName": "Petrov"
}
```
Убедитесь в ответе `200`/`201`. В pgAdmin проверьте таблицу `Users`: должна появиться строка с `test@example.com`.

---

## Правила для команды
* **Не запускать одновременно** `dotnet ef database update` и `dotnet run` — сначала миграции, потом запуск.
* **При удалении файлов миграций** обязательно удалять БД в pgAdmin, иначе будет конфликт.
* **Коммитить миграции:** после `dotnet ef migrations add <Name>` сразу делать коммит.
* **Синхронизация перед миграцией:** перед созданием новой миграции обязательно подтянуть свежий `main` в свою ветку, чтобы не сломать общий файл `ApplicationDbContextModelSnapshot.cs`.
* **Не коммитить пароли:** использовать `appsettings.Development.json` + `.gitignore`.

---

## Порядок работы каждый день

**1. Обновить `main` перед работой:**
```bash
git checkout main
git pull
```
*(Если в списке обновленных файлов появилась папка `Migrations/`, сразу выполните `dotnet ef database update` в папке `backend`, чтобы обновить локальную БД).*

### Сохранение изменений (выберите ваш сценарий)

| Шаг | Обычная работа над задачей (все файлы, `.gitignore` настроен) | Обновление только `README.md` (без лишних файлов) |
| :--- | :--- | :--- |
| **1. Перейти в корень проекта** | *(Выполняется из корня `...\DogWalkingProject>`)* | Если открыта папка `backend/` или `frontend/`, поднимитесь выше:<br>`cd ..` |
| **2. Создать ветку**<br>*(в `main` напрямую не пишем)* | `git checkout -b название-задачи` | `git checkout -b update-readme` |
| **3. Добавить файлы и сделать коммит** | `git add .`<br>`git commit -m "Что сделано"` | *(Не используйте `git add .`)*<br>`git add README.md`<br>`git commit -m "Обновление README"` |

**4. Подтянуть свежий `main` перед отправкой (чтобы не затереть правки коллег):**
```bash
git checkout main
git pull
git checkout название-задачи
git merge main
```
*(Если возникнут конфликты — разрешить их в IDE, проверить сборку и сделать коммит).*

**5. Отправить ветку на GitHub:**
```bash
git push -u origin название-задачи
```

**6. Объединить с `main` на сайте GitHub:**
Нажать **Compare & pull request** -> **Create pull request** -> **Merge pull request** -> **Delete branch**.

---

## Основные команды Git

| Команда | Описание |
| :--- | :--- |
| `git status` | Текущая ветка и изменённые файлы |
| `git branch` | Список всех локальных веток |
| `git pull` | Скачать обновления с GitHub |
| `git checkout main` | Перейти в главную ветку |
| `git checkout -b имя` | Создать новую ветку и перейти в неё |
| `git merge main` | Влить изменения из `main` в текущую ветку |
| `git restore файл` | Отменить несохранённые изменения в файле |
| `git log -n 5 --oneline` | Посмотреть последние 5 коммитов |

## Основные команды dotnet

| Действие | Команда |
| :--- | :--- |
| Восстановить пакеты | `dotnet restore` |
| Собрать проект | `dotnet build` |
| Создать миграцию | `dotnet ef migrations add <Name>` |
| Применить миграции | `dotnet ef database update` |
| Удалить последнюю миграцию | `dotnet ef migrations remove` |
| Список миграций | `dotnet ef migrations list` |

### Запуск фронтенда (из папки `frontend/`)

**1. Установить Node.js (если ещё не установлен):**
* Скачать LTS-версию с [nodejs.org](https://nodejs.org) или установить через терминал: `winget install OpenJS.NodeJS.LTS`
* Проверить установку: `node -v` и `npm -v`

**2. Перейти в папку фронтенда и установить базовые зависимости:**
```bash
cd frontend
npm install
```
*(Выполняется один раз при старте или после того, как коллеги обновили `package.json`).*

**3. Установить дополнительные пакеты (для чата и карты):**
Выполнить в терминале внутри папки `frontend/` (если эти пакеты ещё не подтянулись через общий `npm install`):

* **Для работы чата в реальном времени:**
  ```bash
  npm install @microsoft/signalr
  ```
* **Для интерактивной карты и кеширования запросов:**
  ```bash
  npm install @tanstack/react-query leaflet react-leaflet
  ```
*(Примечание для команды: если кто-то устанавливает новые npm-пакеты, обязательно коммитьте обновлённые `package.json` и `package-lock.json`, чтобы у остальных всё ставилось одной командой `npm install`).*

**4. Настроить адрес бэкенда (если используется `.env`):**
Убедитесь, что в файле `.env` (или `.env.local`) указан актуальный порт запущенного бэкенда (например, `VITE_API_URL=https://localhost:7281` или `REACT_APP_API_URL=https://localhost:7281`). Не коммитьте локальные `.env.local` файлы.

**5. Запустить сервер для разработки:**
```bash
npm run dev
```
*(Если в `package.json` используется стандартный скрипт запуска React/Angular, команда может быть `npm start`).*

**6. Открыть в браузере:**
Перейти по адресу из терминала (обычно `http://localhost:5173` для Vite или `http://localhost:3000` для Create React App / Next.js).

> **Важно:** Для полноценной работы приложения **бэкенд и фронтенд должны быть запущены одновременно** в двух разных окнах терминала.

