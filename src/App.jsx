import React, { useState, useEffect } from 'react';
import {
  Layout, Menu, Table, Button, Form, Input, DatePicker, Select, Card, Modal, message, Space, Tag
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EnvironmentOutlined, DollarOutlined, CalendarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';

dayjs.locale('pt-br');

const { Header, Content, Footer } = Layout;
const { Option } = Select;

// ===========================================================
// CONTEÚDO DE: src/models/Viagem.js
// ===========================================================

/**
 * @typedef {Object} Viagem - Interface/Modelo de Dados para Viagens
 * ... (definições de propriedades) ...
 */
const ViagemModel = {
  id: '',
  destino: '',
  tipo: 'Lazer',
  dataInicio: dayjs(),
  dataFim: dayjs().add(7, 'day'),
  precoEstimado: 0,
  observacoes: ''
};

// ===========================================================
// CONTEÚDO DE: src/components/TipoViagemTag.jsx (CORRIGIDO)
// ===========================================================

const TipoViagemTag = ({ tipo }) => {
  // CORREÇÃO: Verifica se 'tipo' é válido antes de chamar toUpperCase()
  if (!tipo || typeof tipo !== 'string') {
    return <Tag>Indefinido</Tag>; 
  }

  let color;
  switch (tipo) {
    case 'Lazer':
      color = 'blue';
      break;
    case 'Trabalho':
      color = 'geekblue';
      break;
    case 'Estudo':
      color = 'volcano';
      break;
    case 'Aventura':
      color = 'green';
      break;
    default:
      color = 'default';
  }
  return <Tag color={color}>{tipo.toUpperCase()}</Tag>;
};

// ===========================================================
// CONTEÚDO DE: src/daos/ViagemDAO.js
// ===========================================================

/**
 * Data Access Object para operações de persistência de Viagens no LocalStorage.
 */
class ViagemDAO {
  constructor(storageKey = 'viagens_turismo_data') {
    this.storageKey = storageKey;
  }

  getAll() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        const viagensRaw = JSON.parse(data);
        return viagensRaw.map(v => ({
          ...v,
          // Garante que as datas sejam objetos dayjs para o estado do React
          dataInicio: dayjs(v.dataInicio),
          dataFim: dayjs(v.dataFim),
        }));
      }
    } catch (error) {
      console.error('Erro ao carregar dados do LocalStorage:', error);
      message.error('Não foi possível carregar os dados salvos.');
    }
    return [];
  }

  save(viagemData) {
    let viagens = this.getAll();
    let novaViagem = { ...viagemData };

    // Converte dayjs para string ISO antes de salvar no LocalStorage
    const viagemParaSalvar = {
      ...novaViagem,
      dataInicio: novaViagem.dataInicio.toISOString(),
      dataFim: novaViagem.dataFim.toISOString(),
    };

    if (viagemParaSalvar.id) {
      // Atualização
      viagens = viagens.map(v => v.id === viagemParaSalvar.id ? novaViagem : v);
      localStorage.setItem(this.storageKey, JSON.stringify(viagens.map(v => v.id === novaViagem.id ? viagemParaSalvar : { ...v, dataInicio: v.dataInicio.toISOString(), dataFim: v.dataFim.toISOString() })));
      message.success(`Viagem para ${novaViagem.destino} atualizada com sucesso!`);
    } else {
      // Criação
      viagemParaSalvar.id = crypto.randomUUID();
      viagens.push(novaViagem);
      localStorage.setItem(this.storageKey, JSON.stringify(viagens.map(v => v.id === novaViagem.id ? viagemParaSalvar : { ...v, dataInicio: v.dataInicio.toISOString(), dataFim: v.dataFim.toISOString() })));
      message.success(`Nova viagem para ${novaViagem.destino} cadastrada!`);
    }

    // Retorna a viagem com o ID gerado e datas dayjs
    return { ...novaViagem, id: viagemParaSalvar.id };
  }

  delete(id) {
    let viagens = this.getAll();
    const viagensAtualizadas = viagens.filter(v => v.id !== id);
    // Atualiza o LocalStorage (usando a lista original para salvar strings ISO)
    const viagensParaStorage = viagensAtualizadas.map(v => ({
      ...v,
      dataInicio: v.dataInicio.toISOString(),
      dataFim: v.dataFim.toISOString(),
    }));

    localStorage.setItem(this.storageKey, JSON.stringify(viagensParaStorage));
    message.success('Viagem removida com sucesso!');
  }
}

// Exporta/Inicializa a instância única do DAO
const viagemDAO = new ViagemDAO();

// ===========================================================
// CONTEÚDO DE: src/App.jsx (Lógica Principal)
// ===========================================================

const App = () => {
  const [viagens, setViagens] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viagemEditando, setViagemEditando] = useState(null);
  const [form] = Form.useForm();


  useEffect(() => {
    carregarViagens();
  }, []);

  const carregarViagens = () => {
    const data = viagemDAO.getAll();
    setViagens(data);
  };

  const handleAdicionarViagem = () => {
    setViagemEditando(null);
    form.resetFields();
    form.setFieldsValue({
      tipo: 'Lazer',
      data: [dayjs(), dayjs().add(7, 'day')]
    });
    setIsModalOpen(true);
  };

  const handleEditarViagem = (viagem) => {
    setViagemEditando(viagem);
    form.setFieldsValue({
      ...viagem,
      data: [viagem.dataInicio, viagem.dataFim],
    });
    setIsModalOpen(true);
  };

  const handleRemoverViagem = (id) => {
    viagemDAO.delete(id);
    setViagens(viagens.filter(v => v.id !== id));
  };

  const handleFormSubmit = (values) => {
    const [dataInicio, dataFim] = values.data;

    const novaViagem = {
      ...ViagemModel,
      id: viagemEditando ? viagemEditando.id : undefined,
      destino: values.destino,
      tipo: values.tipo,
      dataInicio: dataInicio,
      dataFim: dataFim,
      precoEstimado: parseFloat(values.precoEstimado),
      observacoes: values.observacoes || '',
    };

    const viagemSalva = viagemDAO.save(novaViagem);

    if (viagemEditando) {
      setViagens(viagens.map(v => (v.id === viagemSalva.id ? viagemSalva : v)));
    } else {
      setViagens([...viagens, viagemSalva]);
    }

    setIsModalOpen(false);
    form.resetFields();
    setViagemEditando(null);
  };

  const columns = [
    {
      title: 'Destino',
      dataIndex: 'destino',
      key: 'destino',
      render: (text) => (
        <Space>
          <EnvironmentOutlined style={{ color: '#1890ff' }} />
          <strong>{text}</strong>
        </Space>
      ),
      responsive: ['sm'],
    },
    {
      title: 'Período',
      key: 'periodo',
      render: (_, record) => (
        <Space>
          <CalendarOutlined style={{ color: '#52c41a' }} />
          {record.dataInicio.format('DD/MM/YYYY')} - {record.dataFim.format('DD/MM/YYYY')}
        </Space>
      ),
      responsive: ['md'],
    },
    {
      title: 'Tipo',
      dataIndex: 'tipo',
      key: 'tipo',
      render: (tipo) => <TipoViagemTag tipo={tipo} />,
      responsive: ['sm'],
    },
    {
      title: 'Preço Estimado',
      dataIndex: 'precoEstimado',
      key: 'precoEstimado',
      render: (preco) => (
        <Space>
          <DollarOutlined style={{ color: '#faad14' }} />
          {preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </Space>
      ),
      responsive: ['md'],
    },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => handleEditarViagem(record)}
            title="Editar Viagem"
          />
          <Button
            type="default"
            danger
            icon={<DeleteOutlined />}
            onClick={() =>
              Modal.confirm({
                title: 'Confirmar Remoção',
                content: `Tem certeza que deseja remover a viagem para ${record.destino}?`,
                okText: 'Sim, Remover',
                cancelText: 'Cancelar',
                onOk: () => handleRemoverViagem(record.id),
              })
            }
            title="Remover Viagem"
          />
        </Space>
      ),
    },
  ];

  const ViagemForm = () => {
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFormSubmit}
        initialValues={{ tipo: ViagemModel.tipo, precoEstimado: 0 }}
      >
        <Form.Item
          name="destino"
          label="Destino"
          rules={[
            { required: true, message: 'Por favor, insira o destino!' },
            { min: 3, message: 'O destino deve ter pelo menos 3 caracteres.' }
          ]}
        >
          <Input prefix={<EnvironmentOutlined />} placeholder="Ex: Paris, França" />
        </Form.Item>

        <Form.Item
          name="tipo"
          label="Tipo de Viagem"
          rules={[{ required: true, message: 'Por favor, selecione o tipo!' }]}
        >
          <Select placeholder="Selecione o tipo">
            <Option value="Lazer">Lazer</Option>
            <Option value="Trabalho">Trabalho</Option>
            <Option value="Estudo">Estudo</Option>
            <Option value="Aventura">Aventura</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="data"
          label="Período da Viagem"
          rules={[{ required: true, message: 'Por favor, selecione as datas de início e fim!' }]}
        >
          <DatePicker.RangePicker
            format="DD/MM/YYYY"
            style={{ width: '100%' }}
            placeholder={['Início', 'Fim']}
          />
        </Form.Item>

        <Form.Item
          name="precoEstimado"
          label="Preço Estimado (R$)"
          rules={[
            { required: true, message: 'Por favor, insira o preço estimado!' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || (parseFloat(value) >= 0 && !isNaN(value))) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Insira um valor numérico positivo ou zero.'));
              },
            }),
          ]}
        >
          <Input
            prefix={<DollarOutlined />}
            placeholder="Ex: 5000.50"
            onChange={(e) => {
              const cleanedValue = e.target.value.replace(/[^0-9.]/g, '');
              form.setFieldsValue({ precoEstimado: cleanedValue });
            }}
          />
        </Form.Item>

        <Form.Item
          name="observacoes"
          label="Observações"
        >
          <Input.TextArea rows={2} placeholder="Detalhes importantes sobre a viagem..." />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            {viagemEditando ? 'Salvar Alterações' : 'Cadastrar Viagem'}
          </Button>
        </Form.Item>
      </Form>
    );
  };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      <Header style={{ background: '#001529', padding: '0 20px' }}>
        <div style={{ float: 'left', color: 'white', fontSize: '24px', fontWeight: 'bold' }}>
          Travel Planner Pro
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          defaultSelectedKeys={['1']}
          style={{ lineHeight: '64px', float: 'right' }}
        >
          <Menu.Item key="1">Minhas Viagens</Menu.Item>
        </Menu>
      </Header>

      <Content style={{ margin: '24px 16px 0', overflow: 'initial' }}>
        <Card
          title="Minhas Viagens Cadastradas"
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdicionarViagem}>
              Adicionar Nova Viagem
            </Button>
          }
          style={{ maxWidth: 1200, margin: '0 auto', borderRadius: 8, boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)' }}
        >
          <Table
            columns={columns}
            dataSource={viagens.map(v => ({ ...v, key: v.id }))}
            locale={{ emptyText: 'Nenhuma viagem cadastrada. Comece adicionando uma!' }}
            pagination={{ pageSize: 5 }}
            scroll={{ x: 'max-content' }}
            bordered
          />
        </Card>
      </Content>

      <Footer style={{ textAlign: 'center', backgroundColor: '#fff', borderTop: '1px solid #e8e8e8' }}>
        Travel Planner Pro ©{new Date().getFullYear()} Desenvolvido com ReactJS e Ant Design.
      </Footer>

      <Modal
        title={viagemEditando ? 'Editar Viagem' : 'Cadastrar Nova Viagem'}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setViagemEditando(null);
          form.resetFields();
        }}
        footer={null}
        centered
      >
        <ViagemForm />
      </Modal>
    </Layout>
  );
};

export default App;