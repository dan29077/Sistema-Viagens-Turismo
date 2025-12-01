import dayjs from 'dayjs';


export const ViagemModel = {
  id: '',
  destino: '',
  tipo: 'Lazer',
  dataInicio: dayjs(),
  dataFim: dayjs().add(7, 'day'),
  precoEstimado: 0,
  observacoes: ''
};