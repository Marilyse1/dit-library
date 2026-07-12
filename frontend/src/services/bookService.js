import { bookApi } from "./api";


export const bookService = {
  listBooks: async () => {
    const response = await bookApi.get("/books/");
    return response.data;
  },

  searchBooks: async (q) => {
    const response = await bookApi.get(
      "/books/search",
      {
        params: { q }
      }
    );

    return response.data;
  },

  createBook: async (payload) => {
    console.log(
      "POST /books/ :",
      JSON.stringify(payload, null, 2)
    );

    const response = await bookApi.post(
      "/books/",
      payload,
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    return response.data;
  },

  updateBook: async (id, payload) => {
    const response = await bookApi.put(
      `/books/${id}`,
      payload,
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    return response.data;
  },

  deleteBook: async (id) => {
    const response = await bookApi.delete(
      `/books/${id}`
    );

    return response.data;
  },

  listCategories: async () => {
    const response = await bookApi.get(
      "/categories/"
    );

    return response.data;
  },

  createCategory: async (payload) => {
    const response = await bookApi.post(
      "/categories/",
      payload
    );

    return response.data;
  },

  updateCategory: async (id, payload) => {
    const response = await bookApi.put(
      `/categories/${id}`,
      payload
    );

    return response.data;
  },

  deleteCategory: async (id) => {
    const response = await bookApi.delete(
      `/categories/${id}`
    );

    return response.data;
  }
};