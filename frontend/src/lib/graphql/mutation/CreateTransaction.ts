import { gql } from "@apollo/client";

export const CREATE_TRANSACTION = gql`
  mutation CreateTransaction($data: CreateTransactionInput!) {
    createTransaction(data: $data) {
      id
      type
      description
      date
      amount
      categoryId
      category {
        id
        title
        description
        icon
        color
      }
    }
  }
`;
