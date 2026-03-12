import { NavigationState } from '../types/forum';

interface TermsPageProps {
  setNavigation: (nav: NavigationState) => void;
}

export default function TermsPage({ setNavigation }: TermsPageProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass-strong rounded-2xl p-8 gradient-border">
        <div className="flex items-center gap-2 text-sm mb-4">
          <button
            onClick={() => setNavigation({ page: 'home' })}
            className="text-neutral-500 hover:text-white transition-colors font-medium"
          >
            Главная
          </button>
          <img src="https://api.iconify.design/ph:caret-right-bold.svg?color=%23404040" alt="" className="w-4 h-4" />
          <span className="text-white font-medium">Правила форума</span>
        </div>
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl icon-box-glow flex items-center justify-center">
            <img src="https://api.iconify.design/ph:scroll-bold.svg?color=%23ffffff" alt="" className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gradient">Правила форума</h1>
            <p className="text-neutral-400 mt-1">Обязательны к соблюдению всеми пользователями</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="glass-strong rounded-2xl p-8 gradient-border">
        <div className="prose prose-invert max-w-none">
          <Section title="1. Общие правила" color="blue">
            <ul>
              <li>Уважайте других пользователей форума</li>
              <li>Не используйте нецензурную лексику</li>
              <li>Публикуйте сообщения только в соответствующих разделах</li>
              <li>Не создавайте дублирующие темы</li>
              <li>Используйте поиск перед созданием новой темы</li>
            </ul>
          </Section>

          <Section title="2. Запрещённый контент" color="red">
            <ul>
              <li>Оскорбления и угрозы в адрес других пользователей</li>
              <li>Разжигание ненависти и дискриминация</li>
              <li>Спам и реклама сторонних ресурсов</li>
              <li>Порнографический и шокирующий контент</li>
              <li>Личная информация других пользователей</li>
              <li>Обсуждение обхода правил сервера</li>
            </ul>
          </Section>

          <Section title="3. Правила подачи жалоб" color="amber">
            <ul>
              <li>Указывайте ник нарушителя и время нарушения</li>
              <li>Прикрепляйте доказательства (скриншоты, видео)</li>
              <li>Описывайте ситуацию подробно и объективно</li>
              <li>Не подавайте ложные жалобы</li>
              <li>Одна жалоба — одна тема</li>
            </ul>
          </Section>

          <Section title="4. Правила предложений" color="green">
            <ul>
              <li>Чётко формулируйте суть предложения</li>
              <li>Аргументируйте пользу для сервера</li>
              <li>Не дублируйте существующие предложения</li>
              <li>Будьте готовы к конструктивной критике</li>
            </ul>
          </Section>

          <Section title="5. Наказания" color="purple">
            <p className="mb-4">За нарушение правил предусмотрены следующие санкции:</p>
            <ul>
              <li><span className="text-yellow-400">Предупреждение</span> — за незначительные нарушения</li>
              <li><span className="text-orange-400">Мут на форуме</span> — за повторные нарушения</li>
              <li><span className="text-red-400">Бан на форуме</span> — за грубые нарушения</li>
              <li><span className="text-red-500">Бан на сервере</span> — за серьёзные нарушения</li>
            </ul>
          </Section>

          <Section title="6. Права администрации" color="neutral">
            <ul>
              <li>Администрация имеет право изменять правила без предупреждения</li>
              <li>Решения администрации являются окончательными</li>
              <li>Администрация может удалять любой контент без объяснения причин</li>
            </ul>
          </Section>
        </div>
      </div>

      {/* Agreement */}
      <div className="glass-strong rounded-2xl p-6 gradient-border">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center shrink-0">
            <img src="https://api.iconify.design/ph:check-circle-bold.svg?color=%2322c55e" alt="" className="w-6 h-6" />
          </div>
          <p className="text-neutral-400 text-sm">
            Используя форум LostRP, вы подтверждаете, что ознакомились с правилами 
            и обязуетесь их соблюдать. Незнание правил не освобождает от ответственности.
          </p>
        </div>
      </div>
    </div>
  );
}

function Section({ 
  title, 
  children, 
  color 
}: { 
  title: string; 
  children: React.ReactNode;
  color: 'blue' | 'red' | 'amber' | 'green' | 'purple' | 'neutral';
}) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    red: 'from-red-500 to-red-600',
    amber: 'from-amber-500 to-amber-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    neutral: 'from-neutral-500 to-neutral-600',
  };

  return (
    <div className="mb-8 last:mb-0">
      <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shadow-lg`}>
          <img src="https://api.iconify.design/ph:list-bold.svg?color=%23ffffff" alt="" className="w-4 h-4" />
        </div>
        {title}
      </h2>
      <div className="text-neutral-400 leading-relaxed pl-11 space-y-2">
        {children}
      </div>
    </div>
  );
}
