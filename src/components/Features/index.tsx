import calendar from '../../assets/icons/calendar-large.svg?raw';
import cup from '../../assets/icons/cup.svg?raw';
import flag from '../../assets/icons/flag.svg?raw';
import pin from '../../assets/icons/location-pin.svg?raw';
import message from '../../assets/icons/message.svg?raw';
import people from '../../assets/icons/people.svg?raw';
import star from '../../assets/icons/star-rounded.svg?raw';
import styles from './styles.module.css';

interface Feature {
  /** O SVG do app, com `currentColor` (arquivo do próprio projeto). */
  icon: string;
  title: string;
  text: string;
}

export const FEATURES: Feature[] = [
  {
    icon: flag,
    title: 'Crie corridas',
    text: 'Escolha o kartódromo, o dia, o horário e quantos pilotos cabem. Pública para qualquer um pedir uma vaga, ou privada só para quem você convidar.',
  },
  {
    icon: pin,
    title: 'Vagas perto de você',
    text: 'Explore as corridas abertas na sua região, filtrando por distância, nível e data. Peça para participar e o organizador aprova.',
  },
  {
    icon: people,
    title: 'Grupos da sua turma',
    text: 'Reúna quem corre com você num grupo, com chat próprio e as corridas marcadas ali. Quem é do grupo entra direto, sem pedido.',
  },
  {
    icon: message,
    title: 'Mural e chat',
    text: 'Combine os detalhes em tempo real, com fotos, no mural de cada corrida e no chat de cada grupo.',
  },
  {
    icon: cup,
    title: 'Resultado da corrida',
    text: 'Envie a foto do relatório do kartódromo e o app monta a classificação, com pódio e tempos, pronta para compartilhar nos stories.',
  },
  {
    icon: star,
    title: 'Avalie os pilotos',
    text: 'Depois da corrida, dê sua nota a quem correu com você. A média aparece no perfil de cada piloto.',
  },
  {
    icon: calendar,
    title: 'Na sua agenda',
    text: 'Adicione a corrida à agenda do celular com um toque e exporte a lista de pilotos em PDF para levar ao kartódromo.',
  },
];

export default function Features() {
  return (
    <ul className={styles.grid}>
      {FEATURES.map(feature => (
        <li key={feature.title} className={styles.card}>
          <span
            className={styles.icon}
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: feature.icon }}
          />
          <h3 className={styles.title}>{feature.title}</h3>
          <p className={styles.text}>{feature.text}</p>
        </li>
      ))}
    </ul>
  );
}
