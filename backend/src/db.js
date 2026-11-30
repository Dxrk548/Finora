import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { config } from './config.js';

const cliente = new DynamoDBClient({ region: config.region });

export const db = DynamoDBDocumentClient.from(cliente, {
  marshallOptions: { removeUndefinedValues: true }
});
