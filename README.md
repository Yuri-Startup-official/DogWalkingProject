# DogWalkingProject

Единый репозиторий проекта (`frontend/` + `backend/`). Старые репозитории не используем.

## Старт работы (1 раз)
```bash
git clone https://github.com
cd DogWalkingProject
```

## Порядок работы каждый день

1. **Обновить `main` перед работой:**
   ```bash
   git checkout main
   git pull
   ```
2. **Создать ветку под свою задачу (в `main` напрямую не пишем):**
   ```bash
   git checkout -b название-задачи
   ```
3. **Сохранить и отправить изменения на GitHub:**
   ```bash
   git add .
   git commit -m "Что сделано"
   git push -u origin название-задачи
   ```
4. **Объединить с `main` на сайте GitHub:**
   Нажать **Compare & pull request** -> **Create pull request** -> **Merge pull request** -> **Delete branch**.

## Основные команды Git

* `git status` — текущая ветка и изменённые файлы
* `git branch` — список всех веток
* `git pull` — скачать обновления с GitHub
* `git checkout main` — перейти в главную ветку
* `git checkout -b имя` — создать новую ветку и перейти в неё
* `git restore файл` — отменить несохранённые изменения в файле
* `git log -n 5 --oneline` — последние 5 коммитов
