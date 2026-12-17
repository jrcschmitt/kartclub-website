import styles from './styles.module.css';

const STEPS = [
  {
    title: 'Crie ou encontre uma corrida',
    text: 'Marque a sua ou procure uma vaga aberta perto de você.',
  },
  {
    title: 'Reúna os pilotos',
    text: 'Convide a turma, aprove os pedidos e combine tudo no mural.',
  },
  {
    title: 'Corra e compartilhe',
    text: 'Envie o resultado, avalie os pilotos e mostre o pódio.',
  },
];

export default function Steps() {
  return (
    <ol className={styles.list}>
      {STEPS.map((step, index) => (
        <li key={step.title} className={styles.step}>
          <span className={styles.number} aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className={styles.title}>{step.title}</h3>
          <p className={styles.text}>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
