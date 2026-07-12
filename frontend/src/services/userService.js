import { userApi } from "./api";

export const userService = {
  list: async () => (await userApi.get("/users/")).data,
  create: async (payload) => (await userApi.post("/users/", payload)).data,
  update: async (id, payload) => (await userApi.put(`/users/${id}`, payload)).data,
  delete: async (id) => (await userApi.delete(`/users/${id}`)).data
};
