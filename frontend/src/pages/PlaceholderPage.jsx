import { useLocation } from 'react-router-dom';
import { Icon } from '../components/Icon';

export default function PlaceholderPage() {
  const { pathname } = useLocation();
  
  const content = {
    '/messages': { title: 'Сообщения', icon: 'chat', desc: 'Переписка будет привязана к заказу — важные детали останутся в истории.' },
    '/availability': { title: 'Доступность', icon: 'clock', desc: 'Отметьте дни и время, когда готовы брать заказы.' },
    '/services': { title: 'Услуги и районы', icon: 'sliders', desc: 'Выберите выгул и/или передержку, задайте районы и рабочее время.' },
  }[pathname] || { title: 'Раздел', icon: 'user', desc: 'Этот экран подготовлен для следующего этапа.' };

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">СКОРО</p>
          <h1>{content.title}</h1>
          <p className="page-subtitle">{content.desc}</p>
        </div>
      </div>
      <div className="placeholder-card">
        <div className="placeholder-icon"><Icon name={content.icon} size={25} /></div>
        <h2>В разработке</h2>
        <p>Базовая структура готова. Подключим данные и действия на следующем этапе.</p>
      </div>
    </div>
  );
}