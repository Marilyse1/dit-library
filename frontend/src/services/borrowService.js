import { borrowApi } from "./api";

export const borrowService = {
  active: async () => (await borrowApi.get("/borrow/")).data,
  history: async () => (await borrowApi.get("/borrow/history")).data,
  overdue: async () => (await borrowApi.get("/borrow/overdue")).data,
  create: async (payload) => (await borrowApi.post("/borrow/", payload)).data,
  returnBook: async (id, payload) => (await borrowApi.put(`/borrow/${id}/return`, payload)).data
};
