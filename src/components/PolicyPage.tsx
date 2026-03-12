export default function PolicyPage() {
  return (
    <div className="glass-strong rounded-2xl p-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-6 text-gradient">Политика конфиденциальности</h1>
      
      <div className="space-y-6 text-white/70">
        <section>
          <h2 className="text-xl font-semibold text-white mb-3">1. Сбор информации</h2>
          <p>
            При использовании форума LostRP мы собираем следующую информацию:
          </p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Steam ID (для авторизации)</li>
            <li>Публичные данные Steam профиля (имя, аватар)</li>
            <li>Контент, который вы публикуете на форуме</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">2. Использование информации</h2>
          <p>Собранная информация используется для:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Идентификации пользователей на форуме</li>
            <li>Обеспечения работы функций форума</li>
            <li>Модерации контента</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">3. Защита данных</h2>
          <p>
            Мы принимаем разумные меры для защиты ваших данных. Однако, передача данных
            через интернет не может быть гарантированно безопасной.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">4. Контент пользователей</h2>
          <p>
            Весь контент, загружаемый на форум, автоматически маркируется водяным знаком "LostRP".
            Мы оставляем за собой право удалять контент, нарушающий правила форума.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">5. Cookies</h2>
          <p>
            Форум использует localStorage для хранения сессии пользователя и настроек.
          </p>
        </section>

        <p className="text-sm text-white/40 pt-4 border-t border-white/10">
          Последнее обновление: 2025-2026. При изменении политики пользователи будут уведомлены.
        </p>
      </div>
    </div>
  );
}
