import dayjs from 'dayjs';

class ViagemDAO {
  constructor(storageKey = 'viagens_turismo_data') {
    this.storageKey = storageKey;
    console.log(`ViagemDAO inicializado com a chave: ${this.storageKey}`);
  }

  /**
   * Carrega todas as viagens do LocalStorage, convertendo strings de data para dayjs.
   * @returns {Object[]} Lista de viagens formatadas.
   */
  getAll() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        const viagensRaw = JSON.parse(data);
        return viagensRaw.map(v => ({
          ...v,
          dataInicio: dayjs(v.dataInicio),
          dataFim: dayjs(v.dataFim),
        }));
      }
    } catch (error) {
      console.error('Erro ao carregar dados do LocalStorage:', error);
    
    }
    return [];
  }

  /**
   * @param {Object} viagemData - Dados da viagem a ser salva.
   * @returns {Object} A viagem salva/atualizada.
   */
  save(viagemData) {
    let viagens = this.getAll();
    let novaViagem = { ...viagemData };

    
    const viagemParaSalvar = {
      ...novaViagem,
      dataInicio: novaViagem.dataInicio.toISOString(),
      dataFim: novaViagem.dataFim.toISOString(),
    };

    if (viagemParaSalvar.id) {
      
      localStorage.setItem(this.storageKey, JSON.stringify(viagens.map(v => v.id === viagemParaSalvar.id ? viagemParaSalvar : { ...v, dataInicio: v.dataInicio.toISOString(), dataFim: v.dataFim.toISOString() })));
    } else {

      viagemParaSalvar.id = crypto.randomUUID();
      viagens.push(novaViagem);
      localStorage.setItem(this.storageKey, JSON.stringify(viagens.map(v => v.id === viagemParaSalvar.id ? viagemParaSalvar : { ...v, dataInicio: v.dataInicio.toISOString(), dataFim: v.dataFim.toISOString() })));
    }

    
    return { ...novaViagem, id: viagemParaSalvar.id };
  }

  /**
   * @param {string} id - ID da viagem a ser removida.
   */
  delete(id) {
    let viagens = this.getAll();
    const viagensAtualizadas = viagens.filter(v => v.id !== id);
    // Salva no LocalStorage (strings ISO)
    const viagensParaStorage = viagensAtualizadas.map(v => ({
      ...v,
      dataInicio: v.dataInicio.toISOString(),
      dataFim: v.dataFim.toISOString(),
    }));

    localStorage.setItem(this.storageKey, JSON.stringify(viagensParaStorage));
  }
}

export const viagemDAO = new ViagemDAO();