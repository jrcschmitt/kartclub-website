import type { ReactNode } from 'react';
import { LEGAL_LINKS } from '../../lib/site';
import styles from './styles.module.css';

interface Question {
  question: string;
  answer: ReactNode;
}

const QUESTIONS: Question[] = [
  {
    question: 'O KartClub App reserva o horário no kartódromo?',
    answer:
      'Não. O app organiza a corrida e os pilotos, mas a reserva do horário é feita diretamente com o kartódromo.',
  },
  {
    question: 'Quem pode usar o app?',
    answer: (
      <>
        O KartClub App é para maiores de 18 anos. Veja os{' '}
        <a href={LEGAL_LINKS.terms}>Termos de Uso</a> e a{' '}
        <a href={LEGAL_LINKS.privacy}>Política de Privacidade</a>.
      </>
    ),
  },
  {
    question: 'Como entro numa corrida de outra pessoa?',
    answer:
      'Nas corridas públicas, toque em "Quero participar": o pedido vai para o organizador, que aprova ou recusa. Nas corridas de um grupo, quem é membro entra direto.',
  },
  {
    question: 'O kartódromo onde eu corro não aparece. E agora?',
    answer: (
      <>
        Os kartódromos vêm do nosso catálogo, que está crescendo. Fale com a
        gente pela página de <a href="/support">suporte</a> e nós o incluímos.
      </>
    ),
  },
  {
    question: 'E se alguém se comportar mal?',
    answer:
      'Você pode bloquear ou denunciar qualquer usuário pelo perfil dele no app. Quem você bloqueia não vê suas corridas e seus grupos, e vice-versa.',
  },
  {
    question: 'Como excluo a minha conta?',
    answer: (
      <>
        Pelo próprio app, em Perfil, Meus dados. Veja o passo a passo em{' '}
        <a href="/delete-account">Excluir conta</a>.
      </>
    ),
  },
];

/** As perguntas frequentes, com `<details>`: abrem sem JavaScript. */
export default function Faq() {
  return (
    <div className={styles.list}>
      {QUESTIONS.map(item => (
        <details key={item.question} className={styles.item}>
          <summary className={styles.question}>{item.question}</summary>
          <div className={styles.answer}>{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
