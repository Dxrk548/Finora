import 'dotenv/config';
import {
  DynamoDBClient,
  CreateTableCommand,
  waitUntilTableExists
} from '@aws-sdk/client-dynamodb';

const cliente = new DynamoDBClient({ region: process.env.AWS_REGION });

const tablas = [
  {
    TableName: process.env.TABLA_USUARIOS || 'Usuarios',
    AttributeDefinitions: [{ AttributeName: 'correo', AttributeType: 'S' }],
    KeySchema: [{ AttributeName: 'correo', KeyType: 'HASH' }],
    BillingMode: 'PAY_PER_REQUEST'
  },
  {
    TableName: process.env.TABLA_TRANSACCIONES || 'Transacciones',
    AttributeDefinitions: [
      { AttributeName: 'id_usuario', AttributeType: 'S' },
      { AttributeName: 'id_transaccion', AttributeType: 'S' }
    ],
    KeySchema: [
      { AttributeName: 'id_usuario', KeyType: 'HASH' },
      { AttributeName: 'id_transaccion', KeyType: 'RANGE' }
    ],
    BillingMode: 'PAY_PER_REQUEST'
  }
];

for (const tabla of tablas) {
  try {
    await cliente.send(new CreateTableCommand(tabla));
    await waitUntilTableExists({ client: cliente, maxWaitTime: 90 }, { TableName: tabla.TableName });
    console.log(`Tabla ${tabla.TableName} lista`);
  } catch (error) {
    if (error.name === 'ResourceInUseException') {
      console.log(`Tabla ${tabla.TableName} ya existe`);
    } else {
      throw error;
    }
  }
}
