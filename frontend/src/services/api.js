import axios from "axios";


export const bookApi = axios.create({
  baseURL:
    import.meta.env.VITE_BOOK_API_URL ||
    "http://127.0.0.1:8001"
});


export const userApi = axios.create({
  baseURL:
    import.meta.env.VITE_USER_API_URL ||
    "http://127.0.0.1:8002"
});


export const borrowApi = axios.create({
  baseURL:
    import.meta.env.VITE_BORROW_API_URL ||
    "http://127.0.0.1:8003"
});


const apiClients = [
  bookApi,
  userApi,
  borrowApi
];


apiClients.forEach((apiClient) => {
  apiClient.interceptors.request.use(
    (config) => {
      const token =
        localStorage.getItem(
          "dit_library_token"
        );

      if (token) {
        config.headers.Authorization =
          `Bearer ${token}`;
      }

      return config;
    }
  );


  apiClient.interceptors.response.use(
    (response) => response,

    (error) => {
      if (
        error?.response?.status === 401
      ) {
        localStorage.removeItem(
          "dit_library_token"
        );

        localStorage.removeItem(
          "dit_library_user"
        );

        if (
          window.location.pathname
          !== "/login"
        ) {
          window.location.href =
            "/login";
        }
      }

      return Promise.reject(error);
    }
  );
});


export function apiMessage(error) {
  const detail =
    error?.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field =
          item?.loc?.[
            item.loc.length - 1
          ] || "champ";

        return `${field} : ${item.msg}`;
      })
      .join(" | ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return (
    error?.message ||
    "Une erreur est survenue."
  );
}