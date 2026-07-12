import { userApi } from "./api";


export const userService = {
  list: async () => {
    const response = await userApi.get(
      "/users/"
    );

    return response.data;
  },


  create: async (payload) => {
    const response = await userApi.post(
      "/users/",
      payload
    );

    return response.data;
  },


  update: async (id, payload) => {
    const response = await userApi.put(
      `/users/${id}`,
      payload
    );

    return response.data;
  },


  resetPassword: async (
    id,
    newPassword
  ) => {
    const response = await userApi.put(
      `/users/${id}/reset-password`,
      {
        new_password: newPassword
      }
    );

    return response.data;
  },


  delete: async (id) => {
    const response = await userApi.delete(
      `/users/${id}`
    );

    return response.data;
  }
};