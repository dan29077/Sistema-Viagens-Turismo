import React from 'react';
import { Tag } from 'antd';

const TipoViagemTag = ({ tipo }) => {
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

export default TipoViagemTag;