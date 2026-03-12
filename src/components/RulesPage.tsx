export default function RulesPage() {
  return (
    <div className="glass-strong rounded-2xl p-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-6 text-gradient">Правила форума</h1>
      
      <div className="space-y-6 text-white/70">
        <section>
          <h2 className="text-xl font-semibold text-white mb-3">1. Общие правила</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Уважайте других участников форума</li>
            <li>Запрещены оскорбления, угрозы и дискриминация</li>
            <li>Запрещён спам и флуд</li>
            <li>Запрещена реклама сторонних проектов</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">2. Контент</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Запрещён NSFW контент</li>
            <li>Запрещено размещение личной информации других людей</li>
            <li>Запрещены читы, эксплойты и вредоносное ПО</li>
            <li>Все материалы должны соответствовать законодательству РФ</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">3. Жалобы и заявки</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Используйте установленные шаблоны для жалоб</li>
            <li>Прикрепляйте доказательства (скриншоты, видео)</li>
            <li>Запрещены ложные жалобы</li>
            <li>Не создавайте дубликаты заявок</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">4. Наказания</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Предупреждение - за незначительные нарушения</li>
            <li>Временная блокировка - за повторные нарушения</li>
            <li>Перманентная блокировка - за грубые нарушения</li>
          </ul>
        </section>

        <p className="text-sm text-white/40 pt-4 border-t border-white/10">
          Администрация оставляет за собой право изменять правила без предварительного уведомления.
          Последнее обновление: 2025-2026
        </p>
      </div>
    </div>
  );
}
