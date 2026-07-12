import {
  borrowApi
} from "./api";


export const borrowService = {
  active: async () => {
    const response =
      await borrowApi.get(
        "/borrow/"
      );

    return response.data;
  },


  history: async () => {
    const response =
      await borrowApi.get(
        "/borrow/history"
      );

    return response.data;
  },


  overdue: async () => {
    const response =
      await borrowApi.get(
        "/borrow/overdue"
      );

    return response.data;
  },


  create: async (payload) => {
    const response =
      await borrowApi.post(
        "/borrow/",
        payload
      );

    return response.data;
  },


  returnBook: async (
    id,
    payload
  ) => {
    const response =
      await borrowApi.put(
        `/borrow/${id}/return`,
        payload
      );

    return response.data;
  }
};