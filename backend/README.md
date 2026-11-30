# Finora backend

1. `npm install`
2. `cp .env.example .env` y completar `AWS_REGION`
3. `npm run claves` y pegar los tres valores en `.env`
4. Configurar credenciales de AWS con un usuario o rol IAM de permisos mínimos (`aws configure` o `aws sso login`)
5. `npm run tablas`
6. `npm test`
7. `npm run dev`

## API

| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/auth/registro | nombre, correo, password |
| POST | /api/auth/login | correo, password |
| POST | /api/auth/logout | cierra sesión |
| GET | /api/auth/yo | usuario autenticado |
| POST | /api/transacciones | tipo, categoria, monto (centavos), descripcion, fecha, metodo_pago |
| GET | /api/transacciones?desde&hasta&limite&cursor | lista paginada |
| PUT | /api/transacciones/:id | reemplaza el movimiento (id con `#` codificado) |
| DELETE | /api/transacciones/:id | elimina |
| GET | /api/estadisticas?desde&hasta | balance, por categoría, por mes |

## Política IAM mínima

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Query"
      ],
      "Resource": [
        "arn:aws:dynamodb:REGION:CUENTA:table/Usuarios",
        "arn:aws:dynamodb:REGION:CUENTA:table/Transacciones"
      ]
    }
  ]
}
```

`npm run tablas` necesita además `dynamodb:CreateTable` y `dynamodb:DescribeTable`; úsalo con un perfil de administración puntual y no con el rol de la aplicación.
