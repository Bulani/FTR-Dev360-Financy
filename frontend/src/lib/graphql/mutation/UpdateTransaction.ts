import { gql } from "@apollo/client";

export const UPDATE_TRANSACTION = gql`
  mutation UpdateTransaction($data: CreateTransactionInput!, $id: String!) {
    updateTransaction(data: $data, id: $id) {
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
